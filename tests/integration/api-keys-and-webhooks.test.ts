// ADR-057 and 0905: API keys and outgoing webhooks, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here. A key reaches only its own company's work, only as its person, writes
// only where that was chosen as it was made (ADR-076), and stops at once when revoked; the web tier never reads a signing secret; another company sees nothing.
import { randomUUID } from 'node:crypto';
import { AppError, createWorkUnit } from '@ensemus/application';
import {
  commentOnWorkWithKey,
  createApiKey,
  createWebhookSubscription,
  createWorkWithKey,
  listApiKeys,
  listWebhookSubscriptions,
  listWorkWithKey,
  readWorkWithKey,
  removeWebhookSubscription,
  revokeApiKey,
  type KeyWorkView,
} from '@ensemus/application/api-keys-and-webhooks';
import { runOutgoingWebhooks } from '@ensemus/application/outgoing-webhook-pass';
import {
  apiKeys,
  auditEvents,
  openAppDatabase,
  webhookSubscriptions,
  workComments,
  workUnits,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import type { WorkState } from '@ensemus/domain/work-unit';
import { verifyDelivery } from '@ensemus/domain/outgoing-webhooks';
import { FileKeyProvider, openSealed } from '@ensemus/secrets/broker';
import { sealSecret } from '@ensemus/secrets/seal';
import { eq } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { pgCode } from '../../packages/application/src/errors';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { makeTwoTenants } from '../helpers/product';
import { secret, unlocked, urls } from '../helpers/stack';

const seal = (input: Parameters<Parameters<typeof createWebhookSubscription>[3]>[0]) =>
  sealSecret({ ...input, publicKeyPem: secret('sealing_public_key.pem') });

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('API keys and webhooks', () => {
  const su = new pg.Client({ connectionString: urls.superuser() });
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let admin: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    await su.connect();
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    admin = people.a.admin.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await su.end();
    await worker?.close();
    await web?.close();
  });

  // A company may have ten live keys, so no test leaves its own behind.
  afterEach(async () => {
    for (const key of await listApiKeys(web.db, owner))
      if (!key.revokedAt) await revokeApiKey(web.db, owner, key.id);
  });

  it('a key reads its own company’s work as its person, and nothing once revoked', async () => {
    await refusedWith(
      'FORBIDDEN',
      createApiKey(web.db, member, { name: 'x', membershipId: member.membershipId }),
    );
    const { id, key } = await createApiKey(web.db, owner, {
      name: 'Orders',
      membershipId: owner.membershipId,
    });
    const work = await createWorkUnit(web.db, owner, { title: `Key ${randomUUID().slice(0, 6)}` });
    expect(
      (await readWorkWithKey(web.db, key, people.a.organizationId, work.id, unlocked))?.title,
    ).toBe(work.title);
    expect(
      await readWorkWithKey(web.db, key, people.b.organizationId, work.id, unlocked),
    ).toBeNull();
    expect(
      await readWorkWithKey(
        web.db,
        `${key.slice(0, -1)}x`,
        people.a.organizationId,
        work.id,
        unlocked,
      ),
    ).toBeNull();
    await refusedWith('NOT_FOUND', revokeApiKey(web.db, stranger, id));
    await revokeApiKey(web.db, owner, id);
    expect(
      await readWorkWithKey(web.db, key, people.a.organizationId, work.id, unlocked),
    ).toBeNull();
  });

  const asked = (rawKey: string, organizationId = people.a.organizationId) => ({
    rawKey,
    organizationId,
    lock: unlocked,
  });
  const newWork = (title: string, idempotencyKey: string = randomUUID()) => ({
    idempotencyKey,
    work: { title, objective: 'Generated', completionCriteria: [] },
  });
  const workOf = (outcome: Awaited<ReturnType<typeof createWorkWithKey>>) => {
    if (!outcome || outcome.kind === 'conflict') throw new Error('TEST_EXPECTED_WORK');
    return outcome.body as KeyWorkView;
  };

  it('a key made to write makes work and comments as its person, once, and the audit log names it', async () => {
    const made = await createApiKey(web.db, admin, {
      name: 'Orders in',
      membershipId: admin.membershipId,
      canWrite: true,
    });
    const ask = newWork(`Order ${randomUUID().slice(0, 6)}`);
    const first = await createWorkWithKey(web.db, asked(made.key), async () => ask);
    expect(first).toMatchObject({ kind: 'fresh', status: 201 });
    const work = workOf(first);
    // Sent again, it is the same work. Sent again with other content, it is refused.
    expect(await createWorkWithKey(web.db, asked(made.key), async () => ask)).toMatchObject({
      kind: 'replayed',
      body: { id: work.id },
    });
    expect(
      await createWorkWithKey(web.db, asked(made.key), async () => ({
        ...newWork('Something else'),
        idempotencyKey: ask.idempotencyKey,
      })),
    ).toEqual({ kind: 'conflict' });
    const said = await commentOnWorkWithKey(web.db, asked(made.key), work.id, async () => ({
      idempotencyKey: randomUUID(),
      body: 'It has shipped',
    }));
    expect(said).toMatchObject({ kind: 'fresh', status: 201 });

    const { row, comments } = await withTenantTx(web.db, admin, async (tx) => ({
      row: (await tx.select().from(workUnits).where(eq(workUnits.id, work.id)))[0],
      comments: await tx.select().from(workComments).where(eq(workComments.workUnitId, work.id)),
    }));
    expect(row).toMatchObject({
      ownerMembershipId: admin.membershipId,
      classification: 'internal',
    });
    expect(comments).toHaveLength(1);
    expect(comments[0]).toMatchObject({ authorMembershipId: admin.membershipId });
    const audit = await withTenantTx(web.db, owner, (tx) =>
      tx
        .select()
        .from(auditEvents)
        .where(eq(auditEvents.targetRef, `work_unit:${work.id}`)),
    );
    expect(audit.length).toBeGreaterThan(0);
    for (const event of audit)
      expect(event).toMatchObject({ apiKeyId: made.id, actorId: admin.membershipId });
    // What the person does themselves names no key.
    const own = await createWorkUnit(web.db, admin, { title: 'By hand' });
    const [plain] = await withTenantTx(web.db, owner, (tx) =>
      tx
        .select()
        .from(auditEvents)
        .where(eq(auditEvents.targetRef, `work_unit:${own.id}`)),
    );
    expect(plain).toMatchObject({ apiKeyId: null });
  });

  it('a key that writes is only ever its maker’s own', async () => {
    const ask = (context: TenantContext, person: TenantContext, canWrite: boolean) =>
      createApiKey(web.db, context, {
        name: 'Whose',
        membershipId: person.membershipId,
        canWrite,
      });
    for (const [maker, person] of [
      [admin, owner],
      [admin, member],
      [owner, admin],
    ] as const)
      await refusedWith('FORBIDDEN', ask(maker, person, true));
    await refusedWith('FORBIDDEN', ask(member, member, true));
    await refusedWith('INVALID_INPUT', ask(admin, stranger, false));

    // The database says the same of a row that did not come through the service.
    const insert = (maker: TenantContext, person: TenantContext, scopes: string[]) =>
      withTenantTx(web.db, maker, (tx) =>
        tx.insert(apiKeys).values({
          organizationId: maker.organizationId,
          name: 'Straight in',
          membershipId: person.membershipId,
          scopes,
          secretSha256: 'a'.repeat(64),
          createdByMembershipId: maker.membershipId,
        }),
      );
    const refusedByPolicy = (work: Promise<unknown>) =>
      expect(work).rejects.toSatisfy((error: unknown) => pgCode(error) === '42501');
    const both = ['work.read', 'work.write'];
    await refusedByPolicy(insert(admin, owner, both));
    await refusedByPolicy(insert(admin, member, both));
    await refusedByPolicy(insert(owner, admin, both));
    await insert(admin, admin, both);
    await insert(admin, member, ['work.read']);
    await insert(admin, owner, ['work.read']);
  });

  /** A key for someone else shows what both can open, as each of them can at that moment. */
  describe('a key made for someone else', () => {
    const work = (
      context: TenantContext,
      classification: 'internal' | 'confidential' | 'restricted',
    ) =>
      createWorkUnit(web.db, context, {
        title: `Both ${randomUUID().slice(0, 6)}`,
        classification,
      });
    const keyOf = async (maker: TenantContext, person: TenantContext) =>
      (
        await createApiKey(web.db, maker, {
          name: 'For another',
          membershipId: person.membershipId,
        })
      ).key;
    /** Whether the key reads it and lists it. The two always agree, and neither says why not. */
    const shows = async (key: string, item: { id: string }) => {
      const read = await readWorkWithKey(web.db, key, people.a.organizationId, item.id, unlocked);
      const page = await listWorkWithKey(web.db, asked(key), () => ({}));
      const listed = page?.items.some((row) => row.id === item.id) ?? false;
      expect(read !== null).toBe(listed);
      return listed;
    };
    const change = (context: TenantContext, column: 'role' | 'status', value: string) =>
      inFixtureTenant(su, people.a.organizationId, () =>
        su.query(`update org.memberships set ${column} = $2 where id = $1`, [
          context.membershipId,
          value,
        ]),
      );

    it('never shows what only its person can open, whatever their role is', async () => {
      const open = await work(owner, 'internal');
      const ofOwner = await work(owner, 'restricted');
      const ofMember = await work(member, 'restricted');
      const ofAdmin = await work(admin, 'restricted');
      // An owner above the maker, an admin below one, and a member.
      for (const [maker, person, theirs] of [
        [admin, owner, ofOwner],
        [owner, admin, ofAdmin],
        [admin, member, ofMember],
      ] as const) {
        const key = await keyOf(maker, person);
        expect(await shows(key, open)).toBe(true);
        expect(await shows(key, theirs)).toBe(false);
        // Nor what only its maker can.
        expect(await shows(key, maker === admin ? ofAdmin : ofOwner)).toBe(false);
      }
      // A person's own key shows what they can open, as before.
      expect(await shows(await keyOf(admin, admin), ofAdmin)).toBe(true);
      expect(await shows(await keyOf(owner, owner), ofOwner)).toBe(true);
    });

    it('never shows an equal’s closed work', async () => {
      const ofMember = await work(member, 'restricted');
      await change(member, 'role', 'admin');
      try {
        expect(await shows(await keyOf(admin, member), ofMember)).toBe(false);
      } finally {
        await change(member, 'role', 'member');
      }
    });

    it('follows both people’s roles as they change', async () => {
      const confidential = await work(owner, 'confidential');
      const ofOwner = await work(owner, 'restricted');
      const key = await keyOf(admin, member);
      expect(await shows(key, confidential)).toBe(false);
      try {
        // Promoted, its person opens what its maker already could, and still nothing more.
        await change(member, 'role', 'owner');
        expect(await shows(key, confidential)).toBe(true);
        expect(await shows(key, ofOwner)).toBe(false);
        // Its maker, made a member, loses it, and the key with them.
        await change(admin, 'role', 'member');
        expect(await shows(key, confidential)).toBe(false);
        expect(await shows(key, await work(owner, 'internal'))).toBe(true);
      } finally {
        await change(admin, 'role', 'admin');
        await change(member, 'role', 'member');
      }
    });

    it('is worth nothing once its maker has left', async () => {
      const open = await work(owner, 'internal');
      const key = await keyOf(admin, member);
      const own = await keyOf(owner, owner);
      expect(await shows(key, open)).toBe(true);
      await change(admin, 'status', 'disabled');
      try {
        // Null, as for a revoked key, and not an empty list.
        expect(await listWorkWithKey(web.db, asked(key), () => ({}))).toBeNull();
        expect(await shows(key, open)).toBe(false);
        expect(await shows(own, open)).toBe(true);
      } finally {
        await change(admin, 'status', 'active');
      }
    });
  });

  it('a key that only reads writes nothing, and its sender’s bytes are never read', async () => {
    const { id, key } = await createApiKey(web.db, owner, {
      name: 'Reader',
      membershipId: owner.membershipId,
    });
    const { key: foreign } = await createApiKey(web.db, stranger, {
      name: 'Theirs',
      membershipId: stranger.membershipId,
      canWrite: true,
    });
    const work = await createWorkUnit(web.db, owner, { title: 'Not for this key' });
    let opened = 0;
    const body = async () => ((opened += 1), { idempotencyKey: randomUUID(), body: 'x' });
    const order = async () => ((opened += 1), newWork('x'));
    expect(await createWorkWithKey(web.db, asked(key), order)).toBeNull();
    expect(await commentOnWorkWithKey(web.db, asked(key), work.id, body)).toBeNull();
    expect(await createWorkWithKey(web.db, asked(foreign), order)).toBeNull();
    expect(await commentOnWorkWithKey(web.db, asked(foreign), work.id, body)).toBeNull();
    expect(opened).toBe(0);
    // Only true chooses writing, and nothing adds it later.
    expect((await listApiKeys(web.db, owner)).find((row) => row.id === id)).toMatchObject({
      canWrite: false,
    });
    await refusedWith(
      'INVALID_INPUT',
      createApiKey(web.db, owner, {
        name: 'x',
        membershipId: owner.membershipId,
        canWrite: 'yes',
      }),
    );
    await expect(
      withTenantTx(web.db, owner, (tx) =>
        tx
          .update(apiKeys)
          .set({ scopes: ['work.read', 'work.write'] })
          .where(eq(apiKeys.id, id)),
      ),
    ).rejects.toThrow();
  });

  it('a key lists and comments on only what its person may reach now', async () => {
    const hidden = await createWorkUnit(web.db, owner, {
      title: `Closed ${randomUUID().slice(0, 6)}`,
      classification: 'restricted',
    });
    const open = await createWorkUnit(web.db, member, {
      title: `Open ${randomUUID().slice(0, 6)}`,
    });
    const { id, key } = await createApiKey(web.db, admin, {
      name: 'Lister',
      membershipId: admin.membershipId,
      canWrite: true,
    });
    const page = await listWorkWithKey(web.db, asked(key), () => ({
      status: open.status as WorkState,
    }));
    const ids = page!.items.map((item) => item.id);
    expect(ids).toContain(open.id);
    expect(ids).not.toContain(hidden.id);
    expect(Object.keys(page!.items[0]!).toSorted()).toEqual([
      'dueAt',
      'id',
      'status',
      'title',
      'updatedAt',
    ]);
    // Work that is hidden and work that does not exist answer alike.
    const comment = (id: string) =>
      commentOnWorkWithKey(web.db, asked(key), id, async () => ({
        idempotencyKey: randomUUID(),
        body: 'x',
      }));
    await refusedWith('NOT_FOUND', comment(hidden.id));
    await refusedWith('NOT_FOUND', comment(randomUUID()));

    // The day they leave, the key is worth nothing.
    const person = (status: 'active' | 'disabled') =>
      inFixtureTenant(su, people.a.organizationId, () =>
        su.query('update org.memberships set status = $2 where id = $1', [
          admin.membershipId,
          status,
        ]),
      );
    const listed = async () =>
      (await listApiKeys(web.db, owner)).find((row) => row.id === id)?.personLeft;
    expect(await listed()).toBe(false);
    await person('disabled');
    try {
      expect(await listed()).toBe(true);
      expect(await listWorkWithKey(web.db, asked(key), () => ({}))).toBeNull();
      expect(await createWorkWithKey(web.db, asked(key), async () => newWork('x'))).toBeNull();
    } finally {
      await person('active');
    }
  });

  it('a webhook is signed with a secret the web tier never reads back', async () => {
    await refusedWith(
      'INVALID_INPUT',
      createWebhookSubscription(
        web.db,
        owner,
        { name: 'x', url: 'https://10.0.0.1/', eventTypes: ['work.created'] },
        seal,
      ),
    );
    const { signingSecret } = await createWebhookSubscription(
      web.db,
      owner,
      {
        name: 'Orders',
        url: 'https://hooks.example.com/ensemus',
        eventTypes: ['work.created'],
      },
      seal,
    );
    await expect(
      withTenantTx(web.db, owner, (tx) => tx.select().from(webhookSubscriptions)),
    ).rejects.toThrow();
    expect(await listWebhookSubscriptions(web.db, stranger)).toEqual([]);
    await createWorkUnit(web.db, owner, { title: 'Hook me' });
    const sent: Array<{ body: string; signature: string }> = [];
    await runOutgoingWebhooks(
      worker.db,
      createServiceContext(people.a.organizationId),
      new Date(Date.now() + 1000),
      {
        send: async (r) => {
          sent.push(r);
          return { status: 'sent', httpStatus: 200 };
        },
        open: (sealed, binding) =>
          openSealed(new FileKeyProvider([secret('sealing_private_key.pem')]), sealed, binding),
      },
    );
    expect(sent.length).toBeGreaterThan(0);
    expect(verifyDelivery(signingSecret, sent[0]!.body, sent[0]!.signature, new Date())).toBe(true);
    expect(sent[0]!.body).not.toContain('Hook me');
  });

  it('a webhook misses nothing when more than a page of events has one time', async () => {
    const { id } = await createWebhookSubscription(
      web.db,
      owner,
      {
        name: 'Busy',
        url: 'https://hooks.example.com/busy',
        eventTypes: ['work.comment_added'],
      },
      seal,
    );
    const work = await createWorkUnit(web.db, owner, { title: 'Much said' });
    // One statement has one time, to the microsecond, as one transaction's events do. A time in whole
    // milliseconds used to lose the rest of them, and any other used to bring the same page back for ever.
    for (const precision of ['microseconds', 'milliseconds']) {
      const { rows: events } = await inFixtureTenant(su, people.a.organizationId, () =>
        su.query(
          `insert into platform.domain_events
             (organization_id, event_type, aggregate_type, aggregate_id, aggregate_version, actor_type,
              classification, payload, occurred_at)
           select $1, 'work.comment_added', 'work_unit', $3, 1, 'user', 'internal', '{}',
             date_trunc($2, now()) + interval '1 second'
           from generate_series(1, 450) returning id`,
          [people.a.organizationId, precision, work.id],
        ),
      );
      // Two full pages and the rest, then a pass that finds nothing new.
      for (let pass = 0; pass < 4; pass += 1)
        await runOutgoingWebhooks(
          worker.db,
          createServiceContext(people.a.organizationId),
          new Date(Date.now() + 5_000),
          null,
        );
      const { rows: made } = await su.query(
        'select event_id from work.outgoing_webhook_deliveries where subscription_id = $1 and event_id = any($2)',
        [id, events.map((event) => event.id)],
      );
      expect(events).toHaveLength(450);
      expect(made).toHaveLength(450);
    }
    await removeWebhookSubscription(web.db, owner, id);
  });
});
