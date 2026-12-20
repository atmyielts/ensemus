// ADR-072: bringing back a disabled member, and renaming the company, as the real roles. Generated data only.
// Written for CI's database run; it has not been run here. The refusals matter most: rank, the plan's limit
// and another company, and that nothing the person could act through before comes back with them. A person
// their directory turned off is in sso.test.ts, where a real directory connection exists.
import { randomUUID } from 'node:crypto';
import {
  AppError,
  createWorkSchedule,
  disableMember,
  getWorkSchedule,
  listDirectory,
  renameOrganization,
  restoreMember,
} from '@ensemus/application';
import { createApiKey, listApiKeys } from '@ensemus/application/api-keys-and-webhooks';
import { createRule, listRules } from '@ensemus/application/automation-rules';
import { createSharedInbox } from '@ensemus/application/shared-inboxes';
import { startSubscription } from '@ensemus/application/saas/subscriptions';
import {
  getOrganization,
  openAppDatabase,
  resolveTenantContext,
  sharedInboxes,
  TenantAccessDenied,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { endSessions, openAuthDatabase } from '@ensemus/database/auth';
import { eq } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { makeTwoTenants, type TestPerson } from '../helpers/product';
import { seedPlan } from '../helpers/saas';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('people who come back, and a company that changes its name', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let auth: ReturnType<typeof openAuthDatabase>;
  let driver: pg.Client;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let admin: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    auth = openAuthDatabase(urls.auth());
    driver = new pg.Client({ connectionString: urls.superuser() });
    await driver.connect();
  });
  afterAll(async () => {
    await driver?.end();
    await auth?.close();
    await web?.close();
  });
  // A company of its own each time, because these change who is in it and what it is called.
  beforeEach(async () => {
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    admin = people.a.admin.context;
  });

  const deps = { endSessions: (userId: string) => endSessions(auth.db, userId) };
  const restore = (by: TenantContext, person: TestPerson) =>
    restoreMember(web.db, by, { membershipId: person.context.membershipId }, deps);
  const disable = (by: TenantContext, person: TestPerson) =>
    disableMember(web.db, by, { membershipId: person.context.membershipId });
  const statusOf = async (person: TestPerson) =>
    (await listDirectory(web.db, owner)).find(
      (one) => one.membershipId === person.context.membershipId,
    );
  const sessionsOf = async (person: TestPerson) =>
    (await driver.query('select 1 from identity.sessions where user_id = $1', [person.userId]))
      .rowCount;
  const auditOf = async (action: string) =>
    (
      await driver.query<{ target_ref: string; actor_id: string; safe_reason: string | null }>(
        `select target_ref, actor_id, safe_reason from governance.audit_events
          where organization_id = $1 and action = $2 and decision = 'allow'`,
        [people.a.organizationId, action],
      )
    ).rows;

  describe('bringing back a disabled member', () => {
    it('gives them back their place, signs them out first, and writes it down', async () => {
      const { member } = people.a;
      await disable(admin, member);
      await expect(
        resolveTenantContext(web.db, member.userId, people.a.organizationId),
      ).rejects.toBeInstanceOf(TenantAccessDenied);
      expect(await sessionsOf(member)).toBe(1);

      await restore(admin, member);

      expect(await statusOf(member)).toMatchObject({ status: 'active', role: 'member' });
      expect(await sessionsOf(member)).toBe(0);
      expect(
        (await resolveTenantContext(web.db, member.userId, people.a.organizationId)).membershipId,
      ).toBe(member.context.membershipId);
      expect(await auditOf('member.restored')).toEqual([
        {
          target_ref: `membership:${member.context.membershipId}`,
          actor_id: admin.membershipId,
          safe_reason: null,
        },
      ]);
    });

    it('leaves what they could act through off', async () => {
      const { admin: person } = people.a;
      const { membershipId } = person.context;
      const key = await createApiKey(web.db, owner, { name: 'Generated key', membershipId });
      const rule = await createRule(web.db, person.context, {
        name: 'Generated rule',
        definition: {
          trigger: { kind: 'overdue', days: 1 },
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      });
      const inbox = await createSharedInbox(web.db, owner, {
        name: 'Generated inbox',
        addressLabel: 'generated@example.invalid',
        ownerMembershipId: membershipId,
      });
      const schedule = await createWorkSchedule(web.db, person.context, {
        title: 'Generated repeating work',
        rule: {
          frequency: 'daily',
          every: 1,
          startsOn: '2026-01-05',
          at: '09:00',
          timeZone: 'UTC',
        },
      });

      await disable(owner, person);
      await restore(owner, person);

      const keys = await listApiKeys(web.db, owner);
      expect(keys.find((one) => one.id === key.id)?.revokedAt).toBeInstanceOf(Date);
      expect((await listRules(web.db, owner)).find((one) => one.id === rule.id)).toMatchObject({
        status: 'paused',
        stopCode: 'PERSON_LEFT',
      });
      const [paused] = await withTenantTx(web.db, owner, (tx) =>
        tx.select().from(sharedInboxes).where(eq(sharedInboxes.id, inbox.id)),
      );
      expect(paused).toMatchObject({ status: 'paused', stopCode: 'PERSON_LEFT' });
      expect((await getWorkSchedule(web.db, owner, schedule.id)).schedule.status).toBe('paused');
      expect(await auditOf('api_key.revoked')).toMatchObject([
        { target_ref: `api_key:${key.id}`, safe_reason: 'PERSON_LEFT' },
      ]);
    });

    it('keeps the ranks of disabling: an admin cannot bring back an owner', async () => {
      const { member } = people.a;
      await inFixtureTenant(driver, people.a.organizationId, () =>
        driver.query(`update org.memberships set role = 'owner' where id = $1`, [
          member.context.membershipId,
        ]),
      );
      await disable(owner, member);
      await refusedWith('FORBIDDEN', restore(admin, member));
      expect(await sessionsOf(member)).toBe(1);
      await restore(owner, member);
      expect(await statusOf(member)).toMatchObject({ status: 'active', role: 'owner' });
    });

    it('is for owners and admins of that company only', async () => {
      const { member } = people.a;
      const before = people.a.admin;
      await disable(owner, before);
      await refusedWith('FORBIDDEN', restore(member.context, before));
      await refusedWith('NOT_FOUND', restore(people.b.owner.context, before));
      expect(await statusOf(before)).toMatchObject({ status: 'disabled' });
      expect(await sessionsOf(before)).toBe(1);
    });

    it('refuses someone who is still active, and signs nobody out', async () => {
      await refusedWith('INVALID_STATE', restore(owner, people.a.member));
      expect(await sessionsOf(people.a.member)).toBe(1);
    });

    it('does not bring them back when they could not be signed out', async () => {
      const { member } = people.a;
      await disable(owner, member);
      await expect(
        restoreMember(
          web.db,
          owner,
          { membershipId: member.context.membershipId },
          { endSessions: () => Promise.reject(new Error('generated')) },
        ),
      ).rejects.toThrow('generated');
      expect(await statusOf(member)).toMatchObject({ status: 'disabled' });
    });

    it('stops at the number of active people the plan has room for', async () => {
      const { member } = people.a;
      const plan = await seedPlan({ mode: 'byom', maxActiveMembers: 2 });
      await disable(owner, member);
      const buyer = await resolveTenantContext(
        web.db,
        people.a.owner.userId,
        people.a.organizationId,
      );
      await startSubscription(web.db, buyer, plan);
      await refusedWith('PLAN_MEMBER_LIMIT', restore(owner, member));
      expect(await statusOf(member)).toMatchObject({ status: 'disabled' });
      // Room is made, and the same request goes through.
      await disable(owner, people.a.admin);
      await restore(owner, member);
      expect(await statusOf(member)).toMatchObject({ status: 'active' });
    });
  });

  describe('renaming the company', () => {
    const nameOf = async (context: TenantContext) => (await getOrganization(web.db, context))?.name;

    it('is done by an owner, under the rules it was named by, and written down', async () => {
      const name = `Generated ${randomUUID()}`;
      await renameOrganization(web.db, owner, {
        name: `  ${name} `,
        expectedName: 'Same Name Ltd',
      });
      expect(await nameOf(owner)).toBe(name);
      // The other company of the same name is untouched.
      expect(await nameOf(people.b.owner.context)).toBe('Same Name Ltd');
      expect(await auditOf('organization.renamed')).toMatchObject([
        {
          target_ref: `organization:${people.a.organizationId}`,
          actor_id: owner.membershipId,
        },
      ]);
      for (const bad of ['', '   ', 'x'.repeat(121)])
        await refusedWith(
          'INVALID_INPUT',
          renameOrganization(web.db, owner, { name: bad, expectedName: name }),
        );
    });

    it('is refused to an admin and a member', async () => {
      for (const context of [admin, people.a.member.context])
        await refusedWith(
          'FORBIDDEN',
          renameOrganization(web.db, context, { name: 'Other', expectedName: 'Same Name Ltd' }),
        );
      expect(await nameOf(owner)).toBe('Same Name Ltd');
      expect(await auditOf('organization.renamed')).toEqual([]);
    });

    it('does not overwrite a name someone else saved first', async () => {
      await renameOrganization(web.db, owner, { name: 'First', expectedName: 'Same Name Ltd' });
      await refusedWith(
        'VERSION_CONFLICT',
        renameOrganization(web.db, owner, { name: 'Second', expectedName: 'Same Name Ltd' }),
      );
      expect(await nameOf(owner)).toBe('First');
    });
  });
});
