import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import { consumeUsage } from '@ensemus/application/saas/credits';
import {
  draftDuePeriodInvoices,
  issueInvoice,
  listDraftsNeedingTax,
  loadTaxQuestion,
} from '@ensemus/application/saas/invoices';
import { recordBillingStuck } from '@ensemus/application/saas/stuck';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBillingActivities } from './billing-activities';
import { createCreditActivities } from './credit-activities';
import type { BillingActivityDeps } from './saas-deps';

vi.mock('@ensemus/application/saas/invoices', () => ({
  draftDuePeriodInvoices: vi.fn(),
  issueInvoice: vi.fn(),
  listDraftsNeedingTax: vi.fn(),
  loadTaxQuestion: vi.fn(),
}));
vi.mock('@ensemus/application/saas/collections', () => ({ runCollections: vi.fn() }));
vi.mock('@ensemus/application/saas/credits', () => ({ consumeUsage: vi.fn() }));
vi.mock('@ensemus/application/saas/stuck', () => ({ recordBillingStuck: vi.fn() }));

const organizationId = randomUUID();
const invoiceId = randomUUID();
const deps = { billingEnabled: true, database: {} } as unknown as BillingActivityDeps;
const billing = createBillingActivities(deps);
const recorded = () => vi.mocked(recordBillingStuck).mock.calls.map(([, , stuck]) => stuck);
beforeEach(() => vi.clearAllMocks());

describe('what the billing cycle could not do is left where an operator can see it', () => {
  it('a refused period still hands back the drafts that were already written', async () => {
    vi.mocked(draftDuePeriodInvoices).mockResolvedValue({
      closedPeriods: 0,
      draftedInvoices: 0,
      refusedCode: 'RATE_CARD_NOT_APPROVED',
    });
    vi.mocked(listDraftsNeedingTax).mockResolvedValue([invoiceId]);
    expect(await billing.runBillingSweep({ organizationId })).toEqual({
      closedPeriods: 0,
      draftIds: [invoiceId],
      refusedCode: 'RATE_CARD_NOT_APPROVED',
    });
  });
  it('a refused draft is recorded with its code, and an outage is left to the retry', async () => {
    vi.mocked(loadTaxQuestion).mockRejectedValueOnce(new AppError('TAX_TREATMENT_MISSING'));
    expect(await billing.issueDraftInvoice({ organizationId, invoiceId })).toBe('refused');
    expect(recorded()).toEqual([
      {
        action: 'billing.invoice_refused',
        targetRef: `invoice:${invoiceId}`,
        reasonCode: 'TAX_TREATMENT_MISSING',
      },
    ]);
    const outage = new Error('TEST_DATABASE_DOWN');
    vi.mocked(loadTaxQuestion).mockRejectedValueOnce(outage);
    await expect(billing.issueDraftInvoice({ organizationId, invoiceId })).rejects.toBe(outage);
    expect(recorded()).toHaveLength(1);
    expect(issueInvoice).not.toHaveBeenCalled();
  });
  it('a step given up on names the invoice, or the organization when no invoice is at fault', async () => {
    await billing.recordBillingStep({
      organizationId,
      invoiceId,
      reasonCode: 'CONNECTOR_WORKER_UNAVAILABLE',
    });
    await billing.recordBillingStep({ organizationId, reasonCode: 'USAGE_STEP_FAILED' });
    expect(recorded()).toEqual([
      {
        action: 'billing.invoice_refused',
        targetRef: `invoice:${invoiceId}`,
        reasonCode: 'CONNECTOR_WORKER_UNAVAILABLE',
      },
      {
        action: 'billing.cycle_blocked',
        targetRef: `organization:${organizationId}`,
        reasonCode: 'USAGE_STEP_FAILED',
      },
    ]);
    await expect(
      billing.recordBillingStep({ organizationId, reasonCode: 'TEST_FREE_TEXT' as never }),
    ).rejects.toThrow();
  });
  it('a usage page passes on only what its caller sent, so an older cycle keeps its own paging', async () => {
    vi.mocked(consumeUsage).mockResolvedValue({
      entries: 2,
      microcredits: 9007199254740993n,
      exhausted: false,
      more: true,
      lastEntryId: invoiceId,
      waiting: 1,
      stuckCodes: ['METER_NOT_PRICED'],
    });
    const { consumeUsagePage } = createCreditActivities(deps);
    expect(
      await consumeUsagePage({ organizationId, pastEntryId: null, settled: true }),
    ).toStrictEqual({
      entries: 2,
      exhausted: false,
      more: true,
      lastEntryId: invoiceId,
      waiting: 1,
      unpriced: true,
    });
    await consumeUsagePage({ organizationId });
    expect(vi.mocked(consumeUsage).mock.calls.map((call) => call[3])).toStrictEqual([
      { limit: 100, pastEntryId: null, settled: true },
      { limit: 100 },
    ]);
  });
});
