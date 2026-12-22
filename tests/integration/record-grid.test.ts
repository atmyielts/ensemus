// Tables of custom records (ADR-083): several filters, groups and totals through the real tenant roles, and never a
// number that gives away a record somebody may not read. With it, who is told when a colleague answers.
import { randomUUID } from 'node:crypto';
import {
  addWorkComment,
  createWorkUnit,
  listMyNotifications,
  listWorkUnits,
} from '@ensemus/application';
import {
  createObjectRecord,
  createObjectType,
  listObjectRecords,
  summarizeObjectRecords,
} from '@ensemus/application/custom-objects';
import type { openAppDatabase } from '@ensemus/database';
import type { RecordCondition } from '@ensemus/domain/record-grid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { openTieredAppDatabase } from '../helpers/tiered-database';

describe('a table of records', () => {
  let database: ReturnType<typeof openAppDatabase>;
  let tenants: Awaited<ReturnType<typeof makeTwoTenants>>;
  let typeId: string;
  beforeAll(async () => {
    database = openTieredAppDatabase({ max: 2 });
    tenants = await makeTwoTenants(database.db);
    const field = { required: false, indexed: false } as const;
    const type = await createObjectType(database.db, tenants.a.owner.context, {
      slug: `grid_${randomUUID().replaceAll('-', '')}`,
      displayName: 'Orders',
      classification: 'internal',
      fields: [
        { ...field, key: 'amount', label: 'Amount', kind: 'number' },
        { ...field, key: 'due', label: 'Due', kind: 'date' },
        { ...field, key: 'stage', label: 'Stage', kind: 'enum', options: ['New', 'Done'] },
        { ...field, key: 'paid', label: 'Paid', kind: 'boolean' },
        { ...field, key: 'city', label: 'City', kind: 'text' },
      ],
      relations: [],
    });
    typeId = type.id;
    const add = (
      displayName: string,
      attributes: Record<string, unknown>,
      classification: 'internal' | 'restricted' = 'internal',
    ) =>
      createObjectRecord(database.db, tenants.a.owner.context, {
        typeId,
        displayName,
        attributes,
        classification,
      });
    await add('First', { amount: 10, due: '2026-12-01', stage: 'New', paid: true, city: 'Buxoro' });
    await add('Second', { amount: 2.5, due: '2026-12-31', stage: 'Done', city: 'BUXORO 2' });
    await add('Third', { stage: 'New', city: 'Xiva' });
    await add('Hidden', { amount: 1000, stage: 'Done' }, 'restricted');
  });
  afterAll(async () => {
    await database?.close();
  });
  const as = (who: 'owner' | 'member') => tenants.a[who].context;
  const names = async (...where: RecordCondition[]) =>
    (
      await listObjectRecords(database.db, as('member'), {
        typeId,
        where,
        sort: { by: 'name', descending: false },
      })
    ).items.map(({ displayName }) => displayName);
  const when = (fieldKey: string, test: RecordCondition['test'], value = '') => ({
    fieldKey,
    test,
    value,
  });

  it('answers each kind of question on a column that is not indexed', async () => {
    expect(await names(when('amount', 'over', '2.5'))).toEqual(['First']);
    expect(await names(when('amount', 'under', '10'))).toEqual(['Second']);
    expect(await names(when('amount', 'empty'))).toEqual(['Third']);
    expect(await names(when('due', 'over', '2026-12-01'))).toEqual(['Second']);
    expect(await names(when('due', 'is', '2026-12-01'))).toEqual(['First']);
    expect(await names(when('city', 'has', 'buxoro'))).toEqual(['First', 'Second']);
    expect(await names(when('city', 'not', 'xiva'))).toEqual(['First', 'Second']);
    expect(await names(when('paid', 'is', 'true'))).toEqual(['First']);
    expect(await names(when('@name', 'has', '%'))).toEqual([]);
    expect(await names(when('stage', 'is', 'New'), when('city', 'has', 'x'))).toEqual([
      'First',
      'Third',
    ]);
  });

  it('adds up and groups only what the reader may read', async () => {
    const member = await summarizeObjectRecords(database.db, as('member'), {
      typeId,
      groupBy: 'stage',
    });
    expect(member).toMatchObject({ count: 3, sums: { amount: 12.5 } });
    expect(member.groups.find(({ value }) => value === 'Done')).toMatchObject({
      count: 1,
      sums: { amount: 2.5 },
    });
    const owner = await summarizeObjectRecords(database.db, as('owner'), { typeId });
    expect(owner).toMatchObject({ count: 4, sums: { amount: 1012.5 }, groups: [] });
  });

  it('refuses a question that means nothing, too many of them, and another company', async () => {
    const list = (where: RecordCondition[]) =>
      listObjectRecords(database.db, as('member'), { typeId, where });
    for (const where of [
      [when('amount', 'has', '1')],
      [when('gone', 'is', 'x')],
      [when('due', 'is', "2026-12-01' or true")],
      Array.from({ length: 7 }, () => when('amount', 'empty')),
    ])
      await expect(list(where)).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    await expect(
      summarizeObjectRecords(database.db, as('member'), { typeId, groupBy: 'city' }),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    await expect(
      summarizeObjectRecords(database.db, tenants.b.owner.context, { typeId }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('lists what somebody asked of others, and tells them when the colleague answers', async () => {
    const asked = await createWorkUnit(database.db, as('owner'), {
      title: 'What is our notice period?',
      ownerMembershipId: as('member').membershipId,
      classification: 'internal',
    });
    const own = await createWorkUnit(database.db, as('owner'), { title: 'My own' });
    const given = await listWorkUnits(database.db, as('owner'), {
      givenBy: as('owner').membershipId,
      open: true,
    });
    const ids = given.items.map(({ id }) => id);
    expect(ids).toContain(asked.id);
    expect(ids).not.toContain(own.id);

    const told = async () =>
      (await listMyNotifications(database.db, as('owner'))).filter(
        ({ kind, targetRef }) => kind === 'work.answered' && targetRef === `work_unit:${asked.id}`,
      ).length;
    await addWorkComment(database.db, as('owner'), { workUnitId: asked.id, body: 'For Monday.' });
    expect(await told()).toBe(0);
    await addWorkComment(database.db, as('member'), { workUnitId: asked.id, body: 'Thirty days.' });
    expect(await told()).toBe(1);
  });
});
