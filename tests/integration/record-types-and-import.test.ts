// Renaming, archiving and restoring a record type, the order of its records, and records from a file (ADR-078),
// through the real tenant roles.
import { randomUUID } from 'node:crypto';
import {
  createObjectRecord,
  createObjectType,
  getObjectRecord,
  getObjectType,
  importObjectRecords,
  listObjectRecords,
  listObjectTypes,
  renameObjectType,
  setObjectTypeArchived,
  updateObjectRecord,
  type ObjectRecordSort,
} from '@ensemus/application/custom-objects';
import { openAppDatabase, withTenantTx } from '@ensemus/database';
import { objectRecords, objectTypes } from '@ensemus/database/product';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { openTieredAppDatabase } from '../helpers/tiered-database';

describe('record types, their order and records from a file', () => {
  let database: ReturnType<typeof openAppDatabase>;
  let tenants: Awaited<ReturnType<typeof makeTwoTenants>>;
  beforeAll(async () => {
    database = openTieredAppDatabase({ max: 2 });
    tenants = await makeTwoTenants(database.db);
  });
  afterAll(async () => {
    await database?.close();
  });

  const fields = [
    { key: 'city', label: 'City', kind: 'text', required: false, indexed: true },
    { key: 'size', label: 'Size', kind: 'number', required: false, indexed: true },
    { key: 'note', label: 'Note', kind: 'text', required: false, indexed: false },
  ] as const;
  const makeType = (classification: 'internal' | 'restricted' = 'internal') =>
    createObjectType(database.db, tenants.a.owner.context, {
      slug: `kind_${randomUUID().replaceAll('-', '')}`,
      displayName: 'Suppliers',
      classification,
      fields,
      relations: [],
    });
  const add = (typeId: string, displayName: string, attributes: Record<string, unknown> = {}) =>
    createObjectRecord(database.db, tenants.a.member.context, {
      typeId,
      displayName,
      attributes,
      classification: 'internal',
    });
  const auditsOf = (action: string, target: string) =>
    withTenantTx(database.db, tenants.a.owner.context, async (tx) => {
      const { rows } = await tx.execute<{ n: number }>(
        sql`select count(*)::int as n from governance.audit_events where action=${action} and target_ref=${target}`,
      );
      return rows[0]?.n;
    });

  it('renames a type for an owner only, against the version they read', async () => {
    const type = await makeType();
    const change = { typeId: type.id, expectedVersion: type.version, displayName: ' Partners ' };
    await expect(
      renameObjectType(database.db, tenants.a.member.context, change),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(
      renameObjectType(database.db, tenants.b.owner.context, change),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    const renamed = await renameObjectType(database.db, tenants.a.owner.context, change);
    expect(renamed).toMatchObject({
      displayName: 'Partners',
      slug: type.slug,
      version: type.version + 1,
    });
    await expect(
      renameObjectType(database.db, tenants.a.owner.context, { ...change, displayName: 'Late' }),
    ).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    expect(await auditsOf('object_type.renamed', `object_type:${type.id}`)).toBe(1);
  });

  it('keeps an archived type readable, refuses changes to it, and restores it whole', async () => {
    const type = await makeType();
    const record = await add(type.id, 'Kept', { city: 'Bukhara' });
    const toArchive = { typeId: type.id, expectedVersion: type.version, archived: true };
    await expect(
      setObjectTypeArchived(database.db, tenants.a.member.context, toArchive),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    const archived = await setObjectTypeArchived(database.db, tenants.a.owner.context, toArchive);
    expect(archived).toMatchObject({ state: 'archived', version: type.version + 1 });

    expect(await getObjectRecord(database.db, tenants.a.member.context, record.id)).toMatchObject({
      displayName: 'Kept',
      attributes: { city: 'Bukhara' },
    });
    expect(
      (await listObjectTypes(database.db, tenants.a.member.context)).find(
        ({ id }) => id === type.id,
      )?.state,
    ).toBe('archived');
    const refused = { code: 'OBJECT_TYPE_ARCHIVED' };
    await expect(add(type.id, 'New')).rejects.toMatchObject(refused);
    await expect(
      updateObjectRecord(database.db, tenants.a.member.context, {
        recordId: record.id,
        expectedVersion: record.version,
        displayName: 'Changed',
      }),
    ).rejects.toMatchObject(refused);
    await expect(
      importObjectRecords(database.db, tenants.a.member.context, {
        typeId: type.id,
        typeVersionNumber: 1,
        classification: 'internal',
        records: [{ displayName: 'Filed', attributes: {} }],
      }),
    ).rejects.toMatchObject(refused);
    // The database holds the same line when the service is not asked.
    await expect(
      withTenantTx(database.db, tenants.a.member.context, (tx) =>
        tx.insert(objectRecords).values({
          organizationId: tenants.a.organizationId,
          typeId: type.id,
          typeVersionNumber: 1,
          displayName: 'Direct',
          attributes: {},
          classification: 'internal',
          ownerMembershipId: tenants.a.member.context.membershipId,
          createdByMembershipId: tenants.a.member.context.membershipId,
        }),
      ),
    ).rejects.toThrow();
    await expect(
      withTenantTx(database.db, tenants.a.member.context, async (tx) => {
        const changed = await tx
          .update(objectTypes)
          .set({ state: 'active', version: archived.version + 1, updatedAt: new Date() })
          .where(eq(objectTypes.id, type.id))
          .returning();
        if (changed.length === 0) throw new Error('nothing changed');
      }),
    ).rejects.toThrow();

    const restored = await setObjectTypeArchived(database.db, tenants.a.owner.context, {
      typeId: type.id,
      expectedVersion: archived.version,
      archived: false,
    });
    expect(restored).toMatchObject({ state: 'active', displayName: 'Suppliers', fields });
    await add(type.id, 'After');
    expect(await auditsOf('object_type.archived', `object_type:${type.id}`)).toBe(1);
    expect(await auditsOf('object_type.restored', `object_type:${type.id}`)).toBe(1);
  });

  it('sorts across pages by name, date and field, with empty values last both ways', async () => {
    const type = await makeType();
    const made = [];
    for (const [name, attributes] of [
      ['beta', { city: 'Samarkand', size: 10 }],
      ['Alpha', { city: 'Bukhara', size: 9 }],
      ['delta', { size: 10 }],
      ['Gamma', { city: 'Nukus' }],
    ] as const)
      made.push(await add(type.id, name, attributes));
    /** Two at a time, so every order also crosses a page. */
    const all = async (sort: ObjectRecordSort) => {
      const names: string[] = [];
      let after: string | null = null;
      do {
        const page: Awaited<ReturnType<typeof listObjectRecords>> = await listObjectRecords(
          database.db,
          tenants.a.member.context,
          { typeId: type.id, sort, limit: 2, ...(after ? { after } : {}) },
        );
        names.push(...page.items.map(({ displayName }) => displayName));
        after = page.next;
      } while (after);
      return names;
    };
    expect(await all({ by: 'name', descending: false })).toEqual([
      'Alpha',
      'beta',
      'delta',
      'Gamma',
    ]);
    expect(await all({ by: 'name', descending: true })).toEqual([
      'Gamma',
      'delta',
      'beta',
      'Alpha',
    ]);
    expect(await all({ by: 'created', descending: false })).toEqual(
      made.map(({ displayName }) => displayName),
    );
    const byCity = { fieldKey: 'city' };
    expect(await all({ by: byCity, descending: false })).toEqual([
      'Alpha',
      'Gamma',
      'beta',
      'delta',
    ]);
    expect(await all({ by: byCity, descending: true })).toEqual([
      'beta',
      'Gamma',
      'Alpha',
      'delta',
    ]);
    // As numbers, so 9 comes before 10, and the two tens both appear once.
    const bySize = await all({ by: { fieldKey: 'size' }, descending: false });
    expect([bySize[0], bySize[3]]).toEqual(['Alpha', 'Gamma']);
    expect(bySize.slice(1, 3).sort()).toEqual(['beta', 'delta']);

    const [first] = made;
    if (!first) throw new Error('No record');
    await updateObjectRecord(database.db, tenants.a.member.context, {
      recordId: first.id,
      expectedVersion: first.version,
      attributes: { city: 'Samarkand' },
    });
    expect((await all({ by: 'updated', descending: true }))[0]).toBe('beta');
  });

  it('refuses an order the type does not have, and a place this person cannot read', async () => {
    const type = await makeType();
    const hidden = await createObjectRecord(database.db, tenants.a.member.context, {
      typeId: type.id,
      displayName: 'Private',
      attributes: {},
      classification: 'restricted',
    });
    const list = (input: { sort: ObjectRecordSort; after?: string }) =>
      listObjectRecords(database.db, tenants.a.admin.context, { typeId: type.id, ...input });
    const byName: ObjectRecordSort = { by: 'name', descending: false };
    for (const fieldKey of ['note', 'missing'])
      await expect(list({ sort: { by: { fieldKey }, descending: false } })).rejects.toMatchObject({
        code: 'INVALID_INPUT',
      });
    for (const after of [hidden.id, randomUUID()])
      await expect(list({ sort: byName, after })).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    expect((await list({ sort: byName })).items).toEqual([]);
  });

  it('imports every record as the person, or none of them', async () => {
    const type = await makeType();
    const records = [
      { displayName: 'First', attributes: { city: 'Tashkent', size: 3 } },
      { displayName: '=1+1', attributes: {} },
    ];
    const input = {
      typeId: type.id,
      typeVersionNumber: 1,
      classification: 'restricted' as const,
      records,
    };
    const list = (context = tenants.a.member.context) =>
      listObjectRecords(database.db, context, {
        typeId: type.id,
        sort: { by: 'created', descending: false },
      });
    for (const bad of [
      { ...input, records: [...records, { displayName: 'Bad', attributes: { size: 'x' } }] },
      { ...input, records: [...records, { displayName: ' ', attributes: {} }] },
      { ...input, records: [] },
      {
        ...input,
        records: Array.from({ length: 1001 }, () => ({ displayName: 'Many', attributes: {} })),
      },
      { ...input, typeVersionNumber: 2 },
    ])
      await expect(
        importObjectRecords(database.db, tenants.a.member.context, bad),
      ).rejects.toHaveProperty('code');
    expect((await list()).items).toEqual([]);

    expect(await importObjectRecords(database.db, tenants.a.member.context, input)).toEqual({
      id: type.id,
      created: 2,
    });
    const { items } = await list();
    expect(items.map(({ displayName }) => displayName).sort()).toEqual(['=1+1', 'First']);
    for (const item of items) {
      expect(item).toMatchObject({
        classification: 'restricted',
        ownerMembershipId: tenants.a.member.context.membershipId,
      });
      expect(await auditsOf('object_record.created', `object_record:${item.id}`)).toBe(1);
    }
    // Restricted means it: not even the organization's owner sees them in the list.
    expect((await list(tenants.a.owner.context)).items).toEqual([]);
  });

  it('never imports below the level of the type, nor into another company', async () => {
    const type = await makeType('restricted');
    const input = {
      typeId: type.id,
      typeVersionNumber: 1,
      classification: 'internal' as const,
      records: [{ displayName: 'Too open', attributes: {} }],
    };
    await expect(
      importObjectRecords(database.db, tenants.a.member.context, input),
    ).rejects.toMatchObject({ code: 'OBJECT_RECORD_INVALID' });
    await expect(
      importObjectRecords(database.db, tenants.b.owner.context, {
        ...input,
        classification: 'restricted',
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect((await getObjectType(database.db, tenants.a.owner.context, type.id)).version).toBe(1);
  });
});
