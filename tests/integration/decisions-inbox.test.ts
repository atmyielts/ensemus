// The approvals inbox: everything waiting on one person, whatever kind it is. The refusals come first: the
// list, its count and the notices show only what that person could open and decide.
import { randomUUID } from 'node:crypto';
import {
  assignContributor,
  countUnread,
  createWorkUnit,
  decideApproval,
  listMyNotifications,
  requestWorkReview,
  unassign,
} from '@ensemus/application';
import { countWaitingOnMe, listDecided, listWaitingOnMe } from '@ensemus/application/decisions';
import { decidePackCapability, requestPackInstall } from '@ensemus/application/packs';
import { decideBreakGlass } from '@ensemus/application/saas/break-glass';
import { openTicket } from '@ensemus/application/saas/support';
import { requestBreakGlass } from '@ensemus/application/saas/support-desk';
import {
  approvals,
  notifications,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { and, eq, isNull } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('everything waiting on one person', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let admin: TenantContext;
  let member: TenantContext;
  const support = new pg.Client({ connectionString: urls.superuser() });

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    admin = people.a.admin.context;
    member = people.a.member.context;
    await support.connect();
    await support.query('set role ensemus_support');
  });
  afterAll(async () => {
    await support.end();
    await web?.close();
  });

  const waiting = async (person: TenantContext) => {
    const { items } = await listWaitingOnMe(web.db, person);
    // One rule behind both, so the number in the navigation is always the length of the list.
    expect(await countWaitingOnMe(web.db, person)).toBe(items.length);
    return items;
  };
  const openNotices = (person: TenantContext, targetRef: string) =>
    withTenantTx(web.db, person, (tx) =>
      tx
        .select({ kind: notifications.kind, to: notifications.recipientMembershipId })
        .from(notifications)
        .where(and(eq(notifications.targetRef, targetRef), isNull(notifications.readAt))),
    );

  it('drops a review with the access it needs, from the list, the count and the notices', async () => {
    const work = await createWorkUnit(web.db, owner, {
      title: `Generated ${randomUUID()}`,
      classification: 'restricted',
    });
    await assignContributor(web.db, owner, { id: work.id, membershipId: member.membershipId });
    const { id } = await requestWorkReview(web.db, owner, {
      workUnitId: work.id,
      expectedVersion: 1,
      approverMembershipId: member.membershipId,
    });
    expect((await waiting(member)).map((item) => item.id)).toContain(id);
    expect((await waiting(admin)).map((item) => item.id)).not.toContain(id);
    const unread = await countUnread(web.db, member);
    await unassign(web.db, owner, { id: work.id, membershipId: member.membershipId });
    expect((await waiting(member)).map((item) => item.id)).not.toContain(id);
    expect(await countUnread(web.db, member)).toBeLessThan(unread);
    expect(
      (await listMyNotifications(web.db, member)).filter((notice) =>
        [`approval:${id}`, `work_unit:${work.id}`].includes(notice.targetRef),
      ),
    ).toEqual([]);
    // The person who can no longer read it does not get it back as history either.
    expect((await listDecided(web.db, member)).items.map((item) => item.id)).not.toContain(id);
  });

  it('keeps who decided, when and why, for both the one who asked and the one who decided', async () => {
    const work = await createWorkUnit(web.db, owner, { title: `Generated ${randomUUID()}` });
    const { id } = await requestWorkReview(web.db, owner, {
      workUnitId: work.id,
      expectedVersion: 1,
      approverMembershipId: admin.membershipId,
    });
    const [row] = await withTenantTx(web.db, owner, (tx) =>
      tx.select({ hash: approvals.actionHash }).from(approvals).where(eq(approvals.id, id)),
    );
    await decideApproval(web.db, admin, {
      approvalId: id,
      decision: 'deny',
      shownHash: row!.hash,
      reason: 'The figures are missing',
    });
    for (const person of [owner, admin]) {
      const item = (await listDecided(web.db, person)).items.find((decided) => decided.id === id);
      expect(item).toMatchObject({
        kind: 'work_approval',
        outcome: 'denied',
        decidedByMembershipId: admin.membershipId,
        reason: 'The figures are missing',
      });
      expect(item?.decidedAt).toBeInstanceOf(Date);
    }
    expect((await listDecided(web.db, member)).items.map((item) => item.id)).not.toContain(id);
  });

  it('asks everyone who can settle a pack, and stops asking once one of them has', async () => {
    const pack = await requestPackInstall(web.db, owner, {
      packKey: 'hr_operations',
      version: '1.0.0',
    });
    const target = `pack_installation:${pack.id}`;
    expect(await waiting(member)).toEqual([]);
    expect((await waiting(people.b.owner.context)).map((item) => item.id)).not.toContain(pack.id);
    for (const person of [owner, admin])
      expect((await waiting(person)).map((item) => item.id)).toContain(pack.id);
    // The person who asked is not told that they asked.
    expect(await openNotices(owner, target)).toEqual([
      { kind: 'pack.review_requested', to: admin.membershipId },
    ]);
    for (const capability of pack.capabilities)
      await decidePackCapability(web.db, owner, {
        installationId: pack.id,
        capabilityKey: capability.key,
        decision: 'accepted',
      });
    expect((await waiting(admin)).map((item) => item.id)).not.toContain(pack.id);
    expect(await openNotices(owner, target)).toEqual([]);
    expect(
      (await listDecided(web.db, owner)).items.find((item) => item.id === pack.id),
    ).toMatchObject({ outcome: 'approved', decidedByMembershipId: owner.membershipId });
  });

  it('tells owners, and only owners, that support is asking for access', async () => {
    const work = await createWorkUnit(web.db, owner, { title: `Generated ${randomUUID()}` });
    const { ticketId } = await openTicket(web.db, owner, {
      subject: 'Generated ticket',
      category: 'other',
      body: 'Generated context',
    });
    const desk = drizzle(support, { casing: 'snake_case' }) as unknown as Parameters<
      typeof requestBreakGlass
    >[0];
    const config = { enabled: true as const, maxMinutes: 5 };
    const { requestId } = await requestBreakGlass(
      desk,
      {
        organizationId: owner.organizationId,
        ticketId,
        requestedBy: 'generated-agent@example.invalid',
        reasonCode: 'GENERATED_DIAGNOSIS',
        scopeType: 'work_unit',
        scopeId: work.id,
        requestedMinutes: 5,
      },
      config,
    );
    const target = `break_glass:${requestId}`;
    expect(await openNotices(owner, target)).toEqual([
      { kind: 'break_glass.requested', to: owner.membershipId },
    ]);
    expect((await waiting(owner)).map((item) => item.id)).toContain(requestId);
    expect((await waiting(admin)).map((item) => item.id)).not.toContain(requestId);
    await decideBreakGlass(
      web.db,
      owner,
      { requestId, decision: 'deny', expectedVersion: 1 },
      config,
    );
    expect(await openNotices(owner, target)).toEqual([]);
    expect((await waiting(owner)).map((item) => item.id)).not.toContain(requestId);
    expect(
      (await listDecided(web.db, owner)).items.find((item) => item.id === requestId),
    ).toMatchObject({ outcome: 'denied', decidedByMembershipId: owner.membershipId });
  });
});
