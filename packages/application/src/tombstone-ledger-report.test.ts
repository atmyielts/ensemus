// What a report says applying the tombstone ledger would do, entry by entry, on a stand-in database that answers
// each table and query with what a test gives it. Nothing here reaches PostgreSQL: the same cases on real roles and
// rows are in tests/integration/reapply-command.test.ts, meeting-manual.test.ts, work-comments.test.ts and
// knowledge-restore.test.ts.
import { randomUUID } from 'node:crypto';
import {
  artifactAclCatalog,
  artifactLineage,
  blobLifecycle,
  knowledgeDocuments,
  knowledgeSources,
  organizations,
  tombstones,
  workComments,
  type AppDatabase,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import {
  ledgerKeyFor,
  ledgerRef,
  serializeLedgerEntry,
  type LedgerEntry,
} from '@ensemus/domain/tombstone-ledger';
import { PgDialect } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import { objectKey, type ObjectStore } from './artifacts';
import { inspectTombstoneLedger, type LedgerReader } from './tombstone-ledger';

const organizationId = randomUUID();
const entryFor = (targetType: string): LedgerEntry => ({
  organizationId,
  targetType,
  targetId: randomUUID(),
  deletedAt: new Date(),
});

type Rows = Map<unknown, object[]>;
type Here = {
  rows?: [unknown, object[]][];
  /** What the meeting query finds still holding content. */
  meetings?: string[];
  /** What 0215's restore function finds for an ordinary file. */
  file?: { objectKey: string };
  bytes?: string[];
};

function inspect(entries: LedgerEntry[], here: Here, confirmed?: LedgerEntry) {
  const rows: Rows = new Map<unknown, object[]>([[organizations, [{ id: organizationId }]]]);
  for (const [table, found] of here.rows ?? []) rows.set(table, found);
  const dialect = new PgDialect();
  const tx = {
    select: () => ({ from: (table: unknown) => ({ where: async () => rows.get(table) ?? [] }) }),
    execute: async (query: Parameters<PgDialect['sqlToQuery']>[0]) => {
      const { sql } = dialect.sqlToQuery(query);
      if (/insert|update|delete/i.test(sql)) throw new Error('A report wrote something');
      if (sql.includes('meetings.meetings'))
        return { rows: (here.meetings ?? []).map((id) => ({ id })) };
      if (sql.includes('restore_ordinary_artifact_metadata'))
        return { rows: here.file ? [{ ...here.file, workUnitIds: [], removed: false }] : [] };
      return { rows: [] };
    },
  };
  const database = {
    transaction: (_bindings: unknown, fn: (transaction: typeof tx) => unknown) => fn(tx),
  } as unknown as AppDatabase;
  const objects = new Map(
    entries.map((entry) => [ledgerKeyFor(entry), serializeLedgerEntry(entry)] as const),
  );
  const store = {
    async *listPages() {
      yield [...objects.keys()];
    },
    get: async (key: string) => objects.get(key),
    exists: async (key: string) => here.bytes?.includes(key) ?? false,
    isPhysicallyAbsent: async (key: string) => !here.bytes?.includes(key),
    put: async () => {
      throw new Error('A report wrote something');
    },
    delete: async () => {
      throw new Error('A report wrote something');
    },
  } as unknown as ObjectStore & LedgerReader;
  const toApply: string[] = [];
  const unconfirmed: string[] = [];
  const errors: unknown[] = [];
  return inspectTombstoneLedger(
    database,
    store,
    createServiceContext,
    (error) => errors.push(error),
    {
      onToApply: (entry) => toApply.push(ledgerRef(entry)),
      onUnconfirmed: (entry) => unconfirmed.push(ledgerRef(entry)),
      ...(confirmed ? { confirmed: new Set([ledgerRef(confirmed)]) } : {}),
    },
  ).then((result) => ({ result, toApply, unconfirmed, errors }));
}

const known = [{ id: randomUUID() }];

describe('a report of the tombstone ledger', () => {
  it.each(['meeting', 'work_comment', 'knowledge_source', 'artifact'])(
    'names a %s whose deletion this database does not know',
    async (type) => {
      const entry = entryFor(type);
      const { result, toApply, errors } = await inspect([entry], {});
      expect(errors).toEqual([]);
      expect(toApply).toEqual([ledgerRef(entry)]);
      expect(result).toMatchObject({ entries: 1, tombstonesAdded: 1, toApply: 1, unconfirmed: 0 });
    },
  );

  it.each(['meeting', 'work_comment', 'knowledge_source', 'artifact'])(
    'names no %s already applied',
    async (type) => {
      const { result, toApply, errors } = await inspect([entryFor(type)], {
        rows: [[tombstones, known]],
      });
      expect(errors).toEqual([]);
      expect(toApply).toEqual([]);
      expect(result).toMatchObject({ entries: 1, tombstonesAdded: 0, toApply: 0, failed: 0 });
    },
  );

  it('names a meeting or a comment whose content came back beside its tombstone', async () => {
    const meeting = entryFor('meeting');
    const comment = entryFor('work_comment');
    const there = await inspect([meeting], {
      rows: [[tombstones, known]],
      meetings: [meeting.targetId],
    });
    expect(there.toApply).toEqual([ledgerRef(meeting)]);
    expect(there.result).toMatchObject({ tombstonesAdded: 0, toApply: 1 });
    const said = await inspect([comment], {
      rows: [
        [tombstones, known],
        [workComments, known],
      ],
    });
    expect(said.toApply).toEqual([ledgerRef(comment)]);
  });

  it.each(['meeting', 'work_comment', 'knowledge_source'])(
    'names no %s of an organization this backup predates',
    async (type) => {
      const { result, toApply } = await inspect([entryFor(type)], { rows: [[organizations, []]] });
      expect(toApply).toEqual([]);
      expect(result).toMatchObject({ organizationsMissing: 1, toApply: 0 });
    },
  );

  it('holds a whole source for a person, and names it to apply once confirmed', async () => {
    const entry = entryFor('knowledge_source');
    const key = 'generated-document';
    const here: Here = {
      rows: [
        [knowledgeSources, [{ state: 'active' }]],
        [knowledgeDocuments, [{ id: randomUUID(), key }]],
      ],
      bytes: [key],
    };
    const waiting = await inspect([entry], here);
    expect(waiting).toMatchObject({ unconfirmed: [ledgerRef(entry)], toApply: [] });
    const confirmed = await inspect([entry], here, entry);
    expect(confirmed).toMatchObject({ unconfirmed: [], toApply: [ledgerRef(entry)] });
    // With a document's bytes gone, applying takes the entry at its word, so the report must say so.
    const broken = await inspect([entry], { ...here, bytes: [] });
    expect(broken).toMatchObject({ unconfirmed: [], toApply: [ledgerRef(entry)] });
  });

  it('holds a whole file for a person, and names one whose bytes are gone', async () => {
    const entry = entryFor('artifact');
    const key = objectKey(organizationId, entry.targetId);
    const here: Here = { file: { objectKey: key }, bytes: [key] };
    expect(await inspect([entry], here)).toMatchObject({
      unconfirmed: [ledgerRef(entry)],
      toApply: [],
    });
    expect(await inspect([entry], here, entry)).toMatchObject({
      toApply: [ledgerRef(entry)],
      result: { artifactsRemoved: 1, bytesRemoved: 1 },
    });
    expect(await inspect([entry], { ...here, bytes: [] })).toMatchObject({
      unconfirmed: [],
      toApply: [ledgerRef(entry)],
      result: { artifactsRemoved: 1, bytesRemoved: 0 },
    });
  });

  it('judges a generated file by its own lifecycle, as applying does', async () => {
    const entry = entryFor('artifact');
    const key = objectKey(organizationId, entry.targetId);
    const header = {
      objectKey: key,
      physicalPurgedAt: new Date(),
      restoreReapplyPending: false,
      held: false,
    };
    const purged: [unknown, object[]][] = [
      [tombstones, known],
      [artifactLineage, [header]],
      [artifactAclCatalog, [{ alive: false, provenanceState: 'generated' }]],
      [blobLifecycle, [{ state: 'purged', objectKey: key }]],
    ];
    expect(await inspect([entry], { rows: purged })).toMatchObject({ toApply: [], errors: [] });
    const unproven = await inspect([entry], {
      rows: [...purged, [artifactLineage, [{ ...header, restoreReapplyPending: true }]]],
    });
    expect(unproven).toMatchObject({ toApply: [ledgerRef(entry)], result: { toApply: 1 } });
    const alive: [unknown, object[]] = [
      artifactAclCatalog,
      [{ alive: true, provenanceState: 'generated' }],
    ];
    expect(await inspect([entry], { rows: [...purged, alive], bytes: [key] })).toMatchObject({
      unconfirmed: [ledgerRef(entry)],
      toApply: [],
    });
    // Applying refuses a file of unknown origin, so a report counts it as failed and does not promise it.
    const unknown = await inspect([entry], { rows: [alive] });
    expect(unknown).toMatchObject({ toApply: [], result: { failed: 1, toApply: 0 } });
    expect(unknown.errors).toMatchObject([{ code: 'INVALID_STATE' }]);
  });
});
