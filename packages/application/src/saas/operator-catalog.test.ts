// What approval refuses, over a scripted transaction. The real roles, locks and triggers are in
// tests/integration/saas-catalog.test.ts.
import { randomUUID } from 'node:crypto';
import {
  billingRateCards,
  operatorActions,
  plans,
  planVersions,
  rateCardLines,
} from '@ensemus/database';
import { BILLABLE_USAGE } from '@ensemus/domain/ai';
import type { RateCardLine } from '@ensemus/saas/catalog';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  approvePlanVersion,
  approveRateCard,
  draftRateCard,
  type OperatorDb,
} from './operator-catalog';

const operatorRef = 'test-operator@example.invalid';
const rateCardId = randomUUID();
const planVersionId = randomUUID();
const planId = randomUUID();
const full: RateCardLine[] = BILLABLE_USAGE.map((use) => ({ ...use, microcreditsPerUnit: 7n }));
const [first, second] = full as [RateCardLine, RateCardLine];

let cardStatus: string;
let lines: RateCardLine[];
/** Every write the command asked for, by table. A refusal has to leave this empty. */
let writes: { table: unknown; row: Record<string, unknown> }[];

function rowsOf(table: unknown): unknown[] {
  if (table === rateCardLines) return lines;
  if (table === billingRateCards)
    return [
      {
        id: rateCardId,
        code: 'test-card',
        version: 1,
        status: cardStatus,
        currency: 'XTS',
        minorUnitExponent: 2,
        effectiveFrom: new Date(0),
      },
    ];
  if (table === planVersions)
    return [
      {
        id: planVersionId,
        planId,
        status: 'draft',
        currency: 'XTS',
        minorUnitExponent: 2,
        rateCardId,
        includedMicrocredits: 1n,
        overagePolicy: 'pause',
      },
    ];
  if (table === plans) return [{ id: planId, commercialMode: 'cloud' }];
  throw new Error('TEST_UNEXPECTED_TABLE');
}

function chainOf(rows: unknown[]) {
  const chain: Record<string, unknown> = {
    then: (done: (rows: unknown[]) => unknown, failed: (error: unknown) => unknown) =>
      Promise.resolve(rows).then(done, failed),
  };
  for (const step of ['where', 'for', 'orderBy', 'limit', 'returning']) chain[step] = () => chain;
  return chain;
}

const tx = {
  execute: async () => ({ rows: [] }),
  select: () => ({ from: (table: unknown) => chainOf(rowsOf(table)) }),
  insert: (table: unknown) => ({
    values: (row: Record<string, unknown>) => {
      writes.push({ table, row });
      return chainOf([{ id: rateCardId }]);
    },
  }),
  update: (table: unknown) => ({
    set: (row: Record<string, unknown>) => {
      writes.push({ table, row });
      return chainOf([]);
    },
  }),
};
const db = {
  transaction: (use: (scoped: unknown) => unknown) => use(tx),
} as unknown as OperatorDb;

const approveCard = () =>
  approveRateCard(db, { operatorRef, rateCardId, effectiveFrom: new Date('2032-06-17T00:00:00Z') });
const approvePlan = () => approvePlanVersion(db, { operatorRef, planVersionId });
const refused = expect.objectContaining({ code: 'RATE_CARD_NOT_APPROVED' });

const incomplete: [string, RateCardLine[]][] = [
  ['no line at all', []],
  ['no line for output', [first]],
  ['no line for input', [second]],
  ['another unit for input', [{ ...first, unit: 'call' }, second]],
  ['another unit for output', [first, { ...second, unit: 'tokens' }]],
  [
    'only a meter nothing records',
    [{ meter: 'test.units', unit: 'unit', microcreditsPerUnit: 7n }],
  ],
];

beforeEach(() => {
  cardStatus = 'draft';
  lines = full;
  writes = [];
});

describe('approving a rate card', () => {
  it.each(incomplete)('refuses one with %s, and writes nothing', async (_name, given) => {
    lines = given;
    await expect(approveCard()).rejects.toEqual(refused);
    expect(writes).toEqual([]);
  });

  it('approves one that prices every billable meter, and records it', async () => {
    await approveCard();
    expect(writes).toContainEqual({
      table: billingRateCards,
      row: expect.objectContaining({ status: 'approved', approvedBy: operatorRef }),
    });
    expect(writes).toContainEqual({
      table: operatorActions,
      row: expect.objectContaining({ action: 'catalog.rate_card.approved' }),
    });
  });

  it('accepts a price of nothing, and a line for a meter that is not billable', async () => {
    lines = [
      { ...first, microcreditsPerUnit: 0n },
      second,
      { meter: 'tool_call', unit: 'call', microcreditsPerUnit: 1n },
    ];
    await approveCard();
    expect(writes).toHaveLength(3);
  });

  it('still lets an incomplete card be drafted, since nothing is priced from a draft', async () => {
    const draft = {
      operatorRef,
      code: 'test-card',
      currency: 'XTS',
      minorUnitExponent: 2,
      lines: [first],
      topUpOffers: [],
    };
    await expect(draftRateCard(db, draft)).resolves.toEqual({ rateCardId, version: 2 });
  });
});

describe('approving a cloud plan', () => {
  beforeEach(() => {
    cardStatus = 'approved';
  });

  it.each(incomplete)('refuses a published card with %s', async (_name, given) => {
    lines = given;
    await expect(approvePlan()).rejects.toEqual(refused);
    expect(writes).toEqual([]);
  });

  it('approves a plan on a card that prices every billable meter', async () => {
    await approvePlan();
    expect(writes).toContainEqual({
      table: planVersions,
      row: expect.objectContaining({ status: 'approved', approvedBy: operatorRef }),
    });
  });
});
