// ADR-071 and 0919: the ways in that need no sign-in, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here. A suspended company answers a live link, key or address exactly as a
// dead one, and a read-only one only reads; the restore lock stops all four; a company's automation waits
// while it is not in good standing; a webhook's secret is kept sealed; and a restore closes what it brings back.
import { createHash, randomUUID } from 'node:crypto';
import { AppError, createClient, createWorkUnit } from '@ensemus/application';
import {
  commentOnWorkWithKey,
  createApiKey,
  createWebhookSubscription,
  createWorkWithKey,
  listWebhookSubscriptions,
  readWorkWithKey,
  setWebhookSubscriptionActive,
} from '@ensemus/application/api-keys-and-webhooks';
import { AUTOMATION_JOBS, runAutomationPass } from '@ensemus/application/automation-pass';
import { createRule, recordRuleHookCall } from '@ensemus/application/automation-rules';
import { commentAsClient, createPortalLink, readPortal } from '@ensemus/application/client-portal';
import type { RestoreLock } from '@ensemus/application/public-doors';
import { setTenantStandingInTx } from '@ensemus/application/saas/standing';
import { createSharedInbox, receiveSharedInboxMessage } from '@ensemus/application/shared-inboxes';
import { openAppDatabase, type TenantContext } from '@ensemus/database';
import { withAccountTx } from '@ensemus/database/account';
import { createServiceContext } from '@ensemus/database/service';
import { sealSecret } from '@ensemus/secrets/seal';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createSaasPorts } from '../../workers/workflow/src/saas-ports';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { makeTwoTenants } from '../helpers/product';
import { secret, unlocked, urls } from '../helpers/stack';

const CONTROL = '68766d8e-9f7d-4b87-b881-bb4c3ff1654b';
type Standing = 'active' | 'read_only' | 'suspended';

describe('links, keys and addresses that need no sign-in', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let org: string;
  let keys: { link: string; key: string; hook: string; inbox: string; work: string };
  const su = new pg.Client({ connectionString: urls.superuser() });
  const migrator = new pg.Client({ connectionString: urls.migrator() });

  const move = (to: Standing) => {
    const service = createServiceContext(org);
    return withAccountTx(web.db, service, (tx) =>
      setTenantStandingInTx(
        tx,
        service,
        { to, reasonCode: 'TEST_DOORS', actor: { type: 'operator', ref: 'test@example.invalid' } },
        createSaasPorts({}).agents,
      ),
    );
  };
  const seal = (input: Parameters<Parameters<typeof createWebhookSubscription>[3]>[0]) =>
    sealSecret({ ...input, publicKeyPem: secret('sealing_public_key.pem') });
  const mail = () => ({ from: 'a@example.test', subject: 'x', text: randomUUID() });

  /** What each way in answers now. */
  const doors = async (lock: Parameters<typeof readPortal>[2] = unlocked) => ({
    portal: (await readPortal(web.db, keys.link, lock)) !== null,
    key: (await readWorkWithKey(web.db, keys.key, org, keys.work, lock)) !== null,
    hook: await recordRuleHookCall(web.db, keys.hook, { title: 'x' }, lock),
    inbox: await receiveSharedInboxMessage(web.db, keys.inbox, mail(), lock),
  });

  beforeAll(async () => {
    await su.connect();
    await migrator.connect();
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    org = people.a.organizationId;
    const client = await createClient(web.db, owner, { displayName: `Client ${randomUUID()}` });
    const rule = await createRule(web.db, owner, {
      name: 'Orders',
      definition: {
        trigger: { kind: 'webhook' },
        actions: [{ kind: 'create_work', title: 'Order: {title}' }],
      },
    });
    keys = {
      link: (await createPortalLink(web.db, owner, { clientId: client!.id, contactName: 'Ali' }))
        .token,
      key: (await createApiKey(web.db, owner, { name: 'K', membershipId: owner.membershipId })).key,
      hook: rule.hookToken!,
      inbox: (
        await createSharedInbox(web.db, owner, {
          name: 'Support',
          addressLabel: 'support@example.test',
          ownerMembershipId: owner.membershipId,
        })
      ).intakeToken,
      work: (await createWorkUnit(web.db, owner, { title: 'Read me' })).id,
    };
  });
  afterAll(async () => {
    await su.end();
    await migrator.end();
    await web?.close();
  });

  it('all work for a company in good standing', async () => {
    expect(await doors()).toEqual({ portal: true, key: true, hook: true, inbox: true });
  });

  it('only read for a read-only company, and answer nothing for a suspended one', async () => {
    try {
      await move('read_only');
      expect(await doors()).toEqual({ portal: true, key: true, hook: false, inbox: false });
      expect(
        await commentAsClient(web.db, keys.link, { workUnitId: keys.work, body: 'hi' }, unlocked),
      ).toBe(false);
      await move('suspended');
      expect(await doors()).toEqual({ portal: false, key: false, hook: false, inbox: false });
    } finally {
      await move('active');
    }
    expect(await doors()).toEqual({ portal: true, key: true, hook: true, inbox: true });
  });

  it('let a key write only for a company in good standing, and never past the restore lock', async () => {
    const { key } = await createApiKey(web.db, owner, {
      name: 'Writer',
      membershipId: owner.membershipId,
      canWrite: true,
    });
    const asked = (lock: RestoreLock) => ({ rawKey: key, organizationId: org, lock });
    const make = (lock: RestoreLock = unlocked) =>
      createWorkWithKey(web.db, asked(lock), async () => ({
        idempotencyKey: randomUUID(),
        work: { title: 'Made with a key', objective: 'Generated', completionCriteria: [] },
      }));
    const comment = (lock: RestoreLock = unlocked) =>
      commentOnWorkWithKey(web.db, asked(lock), keys.work, async () => ({
        idempotencyKey: randomUUID(),
        body: 'Made with a key',
      }));
    const locked = async () => {
      throw new AppError('RESTORE_PENDING');
    };
    try {
      for (const standing of ['read_only', 'suspended'] as const) {
        await move(standing);
        expect(await make()).toBeNull();
        expect(await comment()).toBeNull();
        // It is turned away before the lock is asked, like a key that does not exist.
        expect(await make(locked)).toBeNull();
      }
    } finally {
      await move('active');
    }
    for (const work of [make(locked), comment(locked)])
      await expect(work).rejects.toMatchObject({ code: 'RESTORE_PENDING' });
    expect(await make()).toMatchObject({ kind: 'fresh' });
    expect(await comment()).toMatchObject({ kind: 'fresh' });
  });

  it('stop at the restore lock, which hears about a live one only', async () => {
    const asked: string[] = [];
    const lock = async (context: TenantContext) => {
      asked.push(context.organizationId);
      throw new AppError('RESTORE_PENDING');
    };
    const pending = (work: Promise<unknown>) =>
      expect(work).rejects.toSatisfy(
        (error: unknown) => error instanceof AppError && error.code === 'RESTORE_PENDING',
      );
    await pending(readPortal(web.db, keys.link, lock));
    await pending(readWorkWithKey(web.db, keys.key, org, keys.work, lock));
    await pending(recordRuleHookCall(web.db, keys.hook, {}, lock));
    await pending(receiveSharedInboxMessage(web.db, keys.inbox, mail(), lock));
    expect(asked).toEqual([org, org, org, org]);
    const dead = 'z'.repeat(43);
    expect(await readPortal(web.db, dead, lock)).toBeNull();
    expect(await recordRuleHookCall(web.db, dead, {}, lock)).toBe(false);
    expect(await receiveSharedInboxMessage(web.db, dead, mail(), lock)).toBe(false);
    expect(
      await readWorkWithKey(web.db, keys.key, people.b.organizationId, keys.work, lock),
    ).toBeNull();
    expect(asked).toHaveLength(4);
  });

  it('a company’s automation waits while it is suspended', async () => {
    const worker = openAppDatabase(urls.worker());
    let ran = 0;
    const jobs = [{ name: 'count', run: async () => ((ran += 1), 1) }] as typeof AUTOMATION_JOBS;
    const pass = (lock: RestoreLock = unlocked) =>
      runAutomationPass(worker.db, createServiceContext(org), new Date(), lock, jobs);
    const locked = async () => {
      throw new AppError('RESTORE_PENDING');
    };
    try {
      // Locked after a restore (ADR-073 D1): in good standing, and its jobs wait all the same.
      expect(await pass(locked)).toEqual({ done: 0, failures: [] });
      expect(ran).toBe(0);
      await move('suspended');
      expect(await pass()).toEqual({ done: 0, failures: [] });
      expect(ran).toBe(0);
      await move('active');
      expect((await pass()).done).toBe(1);
    } finally {
      await move('active').catch(() => undefined);
      await worker.close();
    }
  });

  it('keeps a webhook’s secret sealed, and never starts one that has none', async () => {
    const { id, signingSecret } = await createWebhookSubscription(
      web.db,
      owner,
      { name: 'Orders', url: 'https://hooks.example.com/x', eventTypes: ['work.created'] },
      seal,
    );
    const stored = await su.query('select * from work.webhook_subscriptions where id=$1', [id]);
    expect(Buffer.from(JSON.stringify(stored.rows[0])).includes(signingSecret)).toBe(false);
    expect((stored.rows[0].signing_ciphertext as Buffer).includes(Buffer.from(signingSecret))).toBe(
      false,
    );
    expect(stored.rows[0].signing_key_id).toMatch(/^[0-9a-f]{32}$/);

    // As a subscription made before 0919 is left: paused, with no secret.
    const old = randomUUID();
    await inFixtureTenant(su, org, () =>
      su.query(
        `insert into work.webhook_subscriptions(organization_id,id,name,url,event_types,status,stop_code,created_by_membership_id)
         values($1,$2,'Old','https://hooks.example.com/old','{work.created}','paused','NEW_SECRET_NEEDED',$3)`,
        [org, old, owner.membershipId],
      ),
    );
    const view = (await listWebhookSubscriptions(web.db, owner)).find((s) => s.id === old);
    expect(view).toMatchObject({ needsNewSecret: true, status: 'paused' });
    await expect(
      setWebhookSubscriptionActive(web.db, owner, { id: old, version: 1, active: true }),
    ).rejects.toBeInstanceOf(AppError);
    await expect(
      su.query("update work.webhook_subscriptions set status='active' where id=$1", [old]),
    ).rejects.toMatchObject({ code: '23514' });
  });

  // identity.begin_auth_restore refuses while any runtime role is connected, as one always is here, so this
  // makes begin's own control change and rolls everything back (as auth-restore-sso-revocation.test.ts does).
  it('a restore closes every link, key and address it brings back, and only then', async () => {
    const { rows } = await migrator.query<{ generation: string }>(
      "select value::jsonb->>'generation' as generation from identity.verifications where id=$1",
      [CONTROL],
    );
    // Admitted: nobody can use it to close a running install's links.
    await expect(
      migrator.query('select work.close_restored_doors($1)', [rows[0]!.generation]),
    ).rejects.toMatchObject({ code: 'EN422', message: 'AUTH_RESTORE_GENERATION_CHANGED' });
    await migrator.query('begin');
    try {
      const generation = randomUUID();
      await migrator.query("select set_config('identity.auth_restore_operation','begin',true)");
      await migrator.query(
        `update identity.verifications set value=jsonb_build_object('version',1,'generation',$1::uuid,
          'phase','pending','backupId',$2::uuid,'manifestSha256',$3::text,'cutoff',clock_timestamp(),
          'notBefore',clock_timestamp()+interval '15 minutes','invalidation',NULL,'securitySha256',NULL,
          'externalReviewSha256',NULL,'externalReviewBytes',NULL,'admittedAt',NULL)::text where id=$4`,
        [generation, randomUUID(), createHash('sha256').update(generation).digest('hex'), CONTROL],
      );
      await migrator.query('select work.close_restored_doors($1)', [generation]);
      await migrator.query("select set_config('identity.auth_restore_operation','reconcile',true)");
      const open = await migrator.query<{ open: string; restored: string }>(
        `select (select count(*) from work.portal_access where revoked_at is null)
            +(select count(*) from work.api_keys where revoked_at is null)
            +(select count(*) from work.shared_inboxes where status='active')
            +(select count(*) from work.webhook_subscriptions where status='active')
            +(select count(*) from work.automation_rules where status='active' and hook_token_sha256 is not null) as open,
          (select count(*) from work.automation_rules where organization_id=$1 and stop_code='RESTORED')
            +(select count(*) from work.shared_inboxes where organization_id=$1 and stop_code='RESTORED')
            +(select count(*) from work.webhook_subscriptions where organization_id=$1 and stop_code='RESTORED') as restored`,
        [org],
      );
      expect(open.rows).toEqual([{ open: '0', restored: '3' }]);
    } finally {
      await migrator.query('rollback');
    }
    expect((await doors()).portal).toBe(true);
  });

  it('gives no one but the offline migrator the closing function', async () => {
    const { rows } = await su.query<{ role: string }>(
      `select rolname as role from pg_roles where rolname like 'ensemus\\_%'
        and has_function_privilege(rolname,'work.close_restored_doors(uuid)','EXECUTE')`,
    );
    expect(rows.map((r) => r.role)).toEqual(['ensemus_migrator']);
  });
});
