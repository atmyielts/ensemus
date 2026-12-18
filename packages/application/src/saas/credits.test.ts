// The decisions consumeUsage makes, over a scripted transaction. The real roles, trigger and balance are in
// tests/integration/saas-credits.test.ts.
import { randomUUID } from 'node:crypto';
import {
  auditEvents,
  billingPeriods,
  creditAccounts,
  creditLedger,
  organizations,
  type AppDatabase,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import type { UsageEntry } from '@ensemus/saas/usage';
import type { SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consumeUsage } from './credits';
import { requirePublishedRateCard } from './catalog';
import type { UsageLedgerPort } from './ports';

const state = vi.hoisted(() => ({ tx: undefined as unknown }));
vi.mock('@ensemus/database/account', () => ({
  withAccountTx: (_database: unknown, _context: unknown, work: (tx: unknown) => unknown) =>
    work(state.tx),
}));
vi.mock('./entitlement-metadata', () => ({
  loadEntitlementMetadataInTx: async () => ({ balanceMicrocredits: 10n }),
}));
vi.mock('./catalog', () => ({ requirePublishedRateCard: vi.fn(), loadPlanTerms: vi.fn() }));

const context = createServiceContext(randomUUID());
const starts = new Date('2026-11-01T00:00:00Z');
const ends = new Date('2026-12-01T00:00:00Z');
const rateCardId = randomUUID();
type Period = { id: string; startsAt: Date; endsAt: Date; rateCardId: string | null };
type Charge = {
  id: string;
  usageRef: string;
  idempotencyKey: string;
  billingPeriodId: string;
  amountMicrocredits: bigint;
};
type AuditRow = { action: string; targetRef: string; safeReason: string; dedupeKey: string };

let periods: Period[];
let charges: Charge[];
let audits: AuditRow[];
let entries: UsageEntry[];
const account = { usageCursor: null as string | null, balanceMicrocredits: 10n, version: 1 };

/** Answers each table's query from the arrays above, by the values in its real `where`. */
function rowsOf(table: unknown, where: SQL | undefined): unknown[] {
  if (table === organizations) return [{ commercialMode: 'cloud', lifecycle: 'active' }];
  if (table === creditAccounts) return [account];
  const { sql, params } = new PgDialect({ casing: 'snake_case' }).sqlToQuery(where!);
  if (table === creditLedger)
    return charges.filter((row) =>
      params.includes(sql.includes('usage_ref') ? row.usageRef : row.idempotencyKey),
    );
  if (table === billingPeriods) {
    if (!sql.includes('starts_at')) return periods.filter((row) => params.includes(row.id));
    const at = new Date(String(params[1])).getTime();
    return periods.filter((row) => row.startsAt.getTime() <= at && row.endsAt.getTime() > at);
  }
  throw new Error('TEST_UNEXPECTED_TABLE');
}
function query(table: unknown) {
  let where: SQL | undefined;
  const chain: Record<string, unknown> = {
    where: (value: SQL) => {
      where = value;
      return chain;
    },
    then: (done: (rows: unknown[]) => unknown, failed: (error: unknown) => unknown) =>
      Promise.resolve()
        .then(() => rowsOf(table, where))
        .then(done, failed),
  };
  for (const step of ['for', 'orderBy', 'limit']) chain[step] = () => chain;
  return chain;
}
const insert = (table: unknown) => ({
  values: (row: object) => {
    if (table === creditLedger) charges.push({ ...(row as Charge), id: randomUUID() });
    const audit = row as AuditRow;
    if (table === auditEvents && !audits.some((seen) => seen.dedupeKey === audit.dedupeKey))
      audits.push(audit);
    const chain = { onConflictDoNothing: () => chain, returning: async () => [{ id: 'written' }] };
    return chain;
  },
});
const entry = (over: Partial<UsageEntry> = {}): UsageEntry => ({
  id: randomUUID(),
  meter: 'model_input_tokens',
  unit: 'token',
  quantity: 3n,
  costMicros: null,
  status: 'final',
  billable: true,
  occurredAt: new Date('2026-11-10T00:00:00Z'),
  correctsUsageId: null,
  ...over,
});
const unpriced = () => entry({ meter: 'model_output_tokens' });
/** As the real reader does: a billable entry comes back until it has been charged. */
const usage: UsageLedgerPort = {
  listSince: async (_tx, _context, { limit, pastEntryId }) => {
    const from = pastEntryId ? entries.findIndex((row) => row.id === pastEntryId) + 1 : 0;
    const open = entries
      .slice(from)
      .filter((row) => !charges.some((charge) => charge.usageRef === row.id));
    const page = open.slice(0, limit);
    return { entries: page, nextCursor: page.at(-1)?.id ?? null, more: open.length > limit };
  },
  sumForPeriod: async () => [],
};
const consume = (input: { limit?: number; pastEntryId?: string | null; settled?: boolean }) =>
  consumeUsage({} as AppDatabase, context, usage, { limit: 100, ...input });
const charged = () => charges.map((row) => row.usageRef);
const recorded = () =>
  audits.map(({ action, targetRef, safeReason }) => ({ action, targetRef, safeReason }));

beforeEach(() => {
  periods = [{ id: randomUUID(), startsAt: starts, endsAt: ends, rateCardId }];
  charges = [];
  audits = [];
  entries = [];
  account.usageCursor = null;
  vi.mocked(requirePublishedRateCard).mockResolvedValue({
    id: rateCardId,
    status: 'approved',
    currency: 'XTS',
    minorUnitExponent: 2,
    effectiveFrom: starts,
    lines: [{ meter: 'model_input_tokens', unit: 'token', microcreditsPerUnit: 7n }],
  });
  state.tx = {
    select: () => ({ from: query }),
    insert,
    update: () => ({
      set: (row: { usageCursor: string }) => ({
        where: async () => {
          account.usageCursor = row.usageCursor;
        },
      }),
    }),
  };
});

describe('use with no price is set aside, and the use around it is still charged', () => {
  it('a meter the card has no line for is recorded once for its period', async () => {
    const [before, after] = [entry(), entry()];
    entries = [before, unpriced(), unpriced(), after];
    expect(await consume({ pastEntryId: null })).toEqual({
      entries: 2,
      microcredits: 42n,
      exhausted: false,
      more: false,
      lastEntryId: after.id,
      waiting: 0,
      stuckCodes: ['METER_NOT_PRICED'],
    });
    expect(charged()).toEqual([before.id, after.id]);
    await consume({ pastEntryId: null });
    expect(recorded()).toEqual([
      {
        action: 'billing.usage_unpriced',
        targetRef: `billing_period:${periods[0]!.id}`,
        safeReason: 'METER_NOT_PRICED',
      },
    ]);
  });
  it('use from after the period ended waits unrecorded, and is charged once the next one opens', async () => {
    const late = entry({ occurredAt: new Date(ends.getTime() + 60_000) });
    entries = [late];
    expect(await consume({ pastEntryId: null })).toMatchObject({
      entries: 0,
      waiting: 1,
      stuckCodes: [],
    });
    periods.push({
      id: randomUUID(),
      startsAt: ends,
      endsAt: new Date('2027-01-01T00:00:00Z'),
      rateCardId,
    });
    expect(await consume({ pastEntryId: null, settled: true })).toMatchObject({
      entries: 1,
      waiting: 0,
    });
    expect(charges[0]).toMatchObject({ usageRef: late.id, billingPeriodId: periods[1]!.id });
    expect(recorded()).toEqual([]);
  });
  it('once the periods have moved on, use that still has none is recorded for the organization', async () => {
    entries = [entry({ occurredAt: new Date(ends.getTime() + 60_000) })];
    expect(await consume({ pastEntryId: null, settled: true })).toMatchObject({
      waiting: 1,
      stuckCodes: ['BILLING_PERIOD_MISSING'],
    });
    expect(recorded()).toEqual([
      {
        action: 'billing.usage_unpriced',
        targetRef: `organization:${context.organizationId}`,
        safeReason: 'BILLING_PERIOD_MISSING',
      },
    ]);
  });
  it('a correction gives back what was charged, and nothing for use that never was', async () => {
    const [priced, never] = [entry(), unpriced()];
    const correcting = (correctsUsageId: string) =>
      entry({ status: 'correction', quantity: -3n, correctsUsageId });
    entries = [priced, never, correcting(priced.id), correcting(never.id)];
    const page = await consume({ pastEntryId: null, settled: true });
    expect(page.stuckCodes).toEqual(['METER_NOT_PRICED', 'CORRECTED_USAGE_UNPRICED']);
    expect(charges.map((row) => row.amountMicrocredits)).toEqual([-21n, 21n]);
  });
  it('a full page with no price does not hide the use after it, and paging ends', async () => {
    const priced = entry();
    entries = [unpriced(), unpriced(), unpriced(), unpriced(), priced];
    let pastEntryId: string | null = null;
    let pages = 0;
    for (; pages < 10;) {
      const page = await consume({ limit: 2, pastEntryId });
      pages += 1;
      if (!page.more) break;
      pastEntryId = page.lastEntryId;
    }
    expect(pages).toBe(3);
    expect(charged()).toEqual([priced.id]);
  });
  it('a cycle from before paging is not told of more for ever', async () => {
    entries = [unpriced(), unpriced(), unpriced(), unpriced()];
    expect((await consume({ limit: 2 })).more).toBe(true);
    expect((await consume({ limit: 2 })).more).toBe(false);
  });
});
