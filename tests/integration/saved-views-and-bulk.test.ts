// ADR-045 and 0864: saved work filters and one change to several pieces of work, as the real roles.
// Generated data only. Written for CI's database run; it has not been run here.
import { randomUUID } from 'node:crypto';
import { AppError, createWorkUnit, getWorkUnit } from '@ensemus/application';
import {
  listMySavedViews,
  MAX_SAVED_VIEWS,
  removeSavedView,
  saveWorkView,
} from '@ensemus/application/saved-views';
import { changeWorkInBulk, MAX_BULK_WORK } from '@ensemus/application/work-bulk';
import {
  openAppDatabase,
  savedWorkViews,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('saved work filters and bulk changes', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await web?.close();
  });

  it('saves a filter under a name, replaces it under the same name, and removes it', async () => {
    const first = await saveWorkView(web.db, member, {
      name: 'Mine, overdue',
      query: 'owner=me&due=overdue',
    });
    const again = await saveWorkView(web.db, member, {
      name: 'Mine, overdue',
      query: 'owner=me&due=week',
    });
    const mine = await listMySavedViews(web.db, member);
    expect(mine.filter((view) => view.name === 'Mine, overdue')).toEqual([
      expect.objectContaining({ id: again.id, query: 'owner=me&due=week' }),
    ]);
    expect(mine.some((view) => view.id === first.id)).toBe(false);
    await removeSavedView(web.db, member, again.id);
    expect((await listMySavedViews(web.db, member)).some((view) => view.id === again.id)).toBe(
      false,
    );
  });

  it('keeps each filter to its own person: nobody else sees or removes it', async () => {
    const saved = await saveWorkView(web.db, member, {
      name: `Private ${randomUUID()}`,
      query: 'due=week',
    });
    expect((await listMySavedViews(web.db, owner)).some((view) => view.id === saved.id)).toBe(
      false,
    );
    expect((await listMySavedViews(web.db, stranger)).some((view) => view.id === saved.id)).toBe(
      false,
    );
    await refusedWith('NOT_FOUND', removeSavedView(web.db, owner, saved.id));
    await refusedWith('NOT_FOUND', removeSavedView(web.db, stranger, saved.id));
    expect((await listMySavedViews(web.db, member)).some((view) => view.id === saved.id)).toBe(
      true,
    );
  });

  it('refuses a query the list would not read, and more than one person may keep', async () => {
    await refusedWith(
      'INVALID_INPUT',
      saveWorkView(web.db, owner, { name: 'Bad', query: 'https://x.example/' }),
    );
    await refusedWith(
      'INVALID_INPUT',
      saveWorkView(web.db, owner, { name: 'Bad', query: 'due=week&cursor=a' }),
    );
    await refusedWith(
      'INVALID_INPUT',
      saveWorkView(web.db, owner, { name: '', query: 'due=week' }),
    );
    const existing = (await listMySavedViews(web.db, owner)).length;
    for (let index = existing; index < MAX_SAVED_VIEWS; index += 1)
      await saveWorkView(web.db, owner, { name: `Filter ${index}`, query: `q=${index}` });
    await refusedWith(
      'TOO_MANY_SAVED_VIEWS',
      saveWorkView(web.db, owner, { name: 'One too many', query: 'q=more' }),
    );
    // The same name again is a replacement, not one more.
    await saveWorkView(web.db, owner, { name: 'Filter 0', query: 'q=zero' });
  });

  it('holds the same rules in the database: no filter for someone else, and none changed in place', async () => {
    await expect(
      withTenantTx(web.db, owner, (tx) =>
        tx.insert(savedWorkViews).values({
          organizationId: owner.organizationId,
          membershipId: member.membershipId,
          name: 'Planted',
          query: 'due=week',
        }),
      ),
    ).rejects.toThrow();
    const saved = await saveWorkView(web.db, member, {
      name: `Fixed ${randomUUID()}`,
      query: 'due=week',
    });
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx
          .update(savedWorkViews)
          .set({ query: 'due=overdue' })
          .where(eq(savedWorkViews.id, saved.id)),
      ),
    ).rejects.toThrow();
  });

  it('changes each ticked piece on its own, and a stale one is left as it was', async () => {
    const made = await Promise.all(
      [1, 2, 3].map((n) =>
        createWorkUnit(web.db, owner, { title: `Generated bulk ${n} ${randomUUID()}` }),
      ),
    );
    const due = new Date('2027-03-01T00:00:00.000Z');
    const result = await changeWorkInBulk(web.db, owner, {
      items: [
        { id: made[0]!.id, expectedVersion: made[0]!.version },
        { id: made[1]!.id, expectedVersion: made[1]!.version + 5 },
        { id: made[2]!.id, expectedVersion: made[2]!.version },
      ],
      change: { kind: 'due', dueAt: due },
    });
    expect(result.changed).toEqual([made[0]!.id, made[2]!.id]);
    expect(result.refused).toEqual([{ id: made[1]!.id, code: 'VERSION_CONFLICT' }]);
    expect((await getWorkUnit(web.db, owner, made[0]!.id)).dueAt).toEqual(due);
    expect((await getWorkUnit(web.db, owner, made[1]!.id)).dueAt).toBeNull();

    const handed = await changeWorkInBulk(web.db, owner, {
      items: [{ id: made[0]!.id, expectedVersion: made[0]!.version + 1 }],
      change: { kind: 'owner', ownerMembershipId: member.membershipId },
    });
    expect(handed.changed).toEqual([made[0]!.id]);
    expect((await getWorkUnit(web.db, owner, made[0]!.id)).ownerMembershipId).toBe(
      member.membershipId,
    );
  });

  it('gives no one more than changing each alone would', async () => {
    const work = await createWorkUnit(web.db, owner, {
      title: `Generated restricted ${randomUUID()}`,
      classification: 'restricted',
    });
    const fromStranger = await changeWorkInBulk(web.db, stranger, {
      items: [{ id: work.id, expectedVersion: work.version }],
      change: { kind: 'due', dueAt: null },
    });
    expect(fromStranger.changed).toEqual([]);
    expect(fromStranger.refused).toEqual([{ id: work.id, code: 'NOT_FOUND' }]);
    const fromMember = await changeWorkInBulk(web.db, member, {
      items: [{ id: work.id, expectedVersion: work.version }],
      change: { kind: 'owner', ownerMembershipId: member.membershipId },
    });
    expect(fromMember.changed).toEqual([]);
    expect((await getWorkUnit(web.db, owner, work.id)).ownerMembershipId).toBe(owner.membershipId);
  });

  it('refuses a batch that is too big, repeats a piece, or names no real change', async () => {
    const work = await createWorkUnit(web.db, owner, { title: `Generated ${randomUUID()}` });
    const one = { id: work.id, expectedVersion: work.version };
    await refusedWith(
      'INVALID_INPUT',
      changeWorkInBulk(web.db, owner, {
        items: Array.from({ length: MAX_BULK_WORK + 1 }, () => ({
          id: randomUUID(),
          expectedVersion: 1,
        })),
        change: { kind: 'due', dueAt: null },
      }),
    );
    await refusedWith(
      'INVALID_INPUT',
      changeWorkInBulk(web.db, owner, { items: [one, one], change: { kind: 'due', dueAt: null } }),
    );
    await refusedWith(
      'INVALID_INPUT',
      changeWorkInBulk(web.db, owner, {
        items: [one],
        change: { kind: 'status', to: 'cancelled' },
      }),
    );
  });
});
