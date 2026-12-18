import { randomUUID } from 'node:crypto';
import { describe, it, expect, vi } from 'vitest';
import { runBillingCycle, runIsolatedBillingCycle } from './billing-cycle-step';
import type { BillingActivities } from './billing-activities';
import type { CreditActivities } from './credit-activities';
import type { TaxActivities } from './tax-activities';

/** One page of use with nothing wrong in it, and nothing after it. */
const usagePage = (
  over: Partial<Awaited<ReturnType<CreditActivities['consumeUsagePage']>>> = {},
) => ({
  entries: 1,
  exhausted: false,
  more: false,
  lastEntryId: null,
  waiting: 0,
  unpriced: false,
  ...over,
});

describe('billing cycle orders deterministic ID-only steps', () => {
  const input = { organizationId: randomUUID() };
  const invoiceId = randomUUID();
  const setup = () => {
    const sequence: string[] = [];
    const platform: BillingActivities & CreditActivities = {
      consumeUsagePage: vi.fn(async () => {
        sequence.push('usage');
        return usagePage();
      }),
      runBillingSweep: vi.fn(async () => {
        sequence.push('sweep');
        return { closedPeriods: 1, draftIds: [invoiceId], refusedCode: null };
      }),
      listDraftInvoices: vi.fn(async () => [invoiceId]),
      recordBillingStep: vi.fn(async () => undefined),
      issueDraftInvoice: vi.fn(async () => {
        sequence.push('issue');
        return 'issued' as const;
      }),
      runCollectionsStep: vi.fn(async () => {
        sequence.push('collections');
        return { stepsTaken: 1 };
      }),
    };
    const connector: TaxActivities = {
      computeTaxAndIssue: vi.fn(async () => {
        sequence.push('tax');
        return 'issued' as const;
      }),
    };
    return { sequence, platform, connector };
  };
  it('drains usage before drafting, issuing and collections', async () => {
    const x = setup();
    vi.mocked(x.platform.consumeUsagePage).mockResolvedValueOnce(usagePage({ more: true }));
    expect(await runBillingCycle(input, x.platform, x.connector)).toEqual({
      closedPeriods: 1,
      issued: 1,
      stepsTaken: 1,
      refusedCode: null,
    });
    expect(x.sequence).toEqual(['usage', 'sweep', 'issue', 'collections']);
  });
  it('only the connector tax activity handles a provider computation', async () => {
    const x = setup();
    vi.mocked(x.platform.issueDraftInvoice).mockResolvedValue('needs_tax_port');
    await runBillingCycle(input, x.platform, x.connector);
    expect(x.sequence).toEqual(['usage', 'sweep', 'tax', 'collections']);
    expect(x.connector.computeTaxAndIssue).toHaveBeenCalledWith({ ...input, invoiceId });
  });
  it('a refused sweep never starts issuance or collection', async () => {
    const x = setup();
    vi.mocked(x.platform.runBillingSweep).mockResolvedValue({
      closedPeriods: 0,
      draftIds: [],
      refusedCode: 'USAGE_UNAVAILABLE',
    });
    expect((await runBillingCycle(input, x.platform, x.connector)).refusedCode).toBe(
      'USAGE_UNAVAILABLE',
    );
    expect(x.platform.issueDraftInvoice).not.toHaveBeenCalled();
    expect(x.platform.runCollectionsStep).not.toHaveBeenCalled();
  });
  it('tax refusal leaves the invoice unissued and starts no collection step', async () => {
    const x = setup();
    vi.mocked(x.platform.issueDraftInvoice).mockResolvedValue('needs_tax_port');
    vi.mocked(x.connector.computeTaxAndIssue).mockResolvedValue('refused');
    expect(await runBillingCycle(input, x.platform, x.connector)).toMatchObject({
      issued: 0,
      refusedCode: 'INVOICE_ISSUANCE_REFUSED',
    });
    expect(x.platform.runCollectionsStep).not.toHaveBeenCalled();
  });
  it('already-issued retries count no duplicate issuance', async () => {
    const x = setup();
    vi.mocked(x.platform.issueDraftInvoice).mockResolvedValue('already_issued');
    expect((await runBillingCycle(input, x.platform, x.connector)).issued).toBe(0);
    expect(x.connector.computeTaxAndIssue).not.toHaveBeenCalled();
  });
});

describe('a stuck item is recorded and the rest of the cycle goes on', () => {
  const input = { organizationId: randomUUID() };
  const [first, second, third] = [randomUUID(), randomUUID(), randomUUID()];
  const absent = new Error('TEST_WORKER_ABSENT');
  const cancelled = new Error('TEST_CANCELLED');
  const failures = {
    cancelled: (error: unknown) => error === cancelled,
    workerAbsent: (error: unknown) => error === absent,
  };
  const setup = () => {
    const platform = {
      consumeUsagePage: vi.fn<CreditActivities['consumeUsagePage']>(async () => usagePage()),
      runBillingSweep: vi.fn<BillingActivities['runBillingSweep']>(async () => ({
        closedPeriods: 1,
        draftIds: [first, second, third],
        refusedCode: null,
      })),
      listDraftInvoices: vi.fn<BillingActivities['listDraftInvoices']>(async () => [first]),
      issueDraftInvoice: vi.fn<BillingActivities['issueDraftInvoice']>(async () => 'issued'),
      runCollectionsStep: vi.fn<BillingActivities['runCollectionsStep']>(async () => ({
        stepsTaken: 2,
      })),
      recordBillingStep: vi.fn<BillingActivities['recordBillingStep']>(async () => undefined),
    };
    const connector = {
      computeTaxAndIssue: vi.fn<TaxActivities['computeTaxAndIssue']>(async () => 'issued'),
    };
    return {
      platform,
      connector,
      run: () => runIsolatedBillingCycle(input, platform, connector, failures),
    };
  };

  it('a clean cycle records nothing and reads the use once', async () => {
    const x = setup();
    expect(await x.run()).toEqual({
      closedPeriods: 1,
      issued: 3,
      stepsTaken: 2,
      refusedCode: null,
    });
    expect(x.platform.consumeUsagePage).toHaveBeenCalledTimes(1);
    expect(x.platform.recordBillingStep).not.toHaveBeenCalled();
    expect(x.platform.listDraftInvoices).not.toHaveBeenCalled();
  });
  it('pages past use with no price, then bills and collects', async () => {
    const x = setup();
    const last = randomUUID();
    x.platform.consumeUsagePage.mockResolvedValueOnce(
      usagePage({ entries: 0, more: true, lastEntryId: last, unpriced: true }),
    );
    expect(await x.run()).toEqual({
      closedPeriods: 1,
      issued: 3,
      stepsTaken: 2,
      refusedCode: 'USAGE_UNPRICED',
    });
    expect(x.platform.consumeUsagePage.mock.calls.map(([page]) => page.pastEntryId)).toEqual([
      null,
      last,
    ]);
  });
  it('use from after a period ended is read again once the sweep has opened the next one', async () => {
    const x = setup();
    x.platform.consumeUsagePage.mockResolvedValueOnce(usagePage({ entries: 0, waiting: 1 }));
    expect((await x.run()).refusedCode).toBeNull();
    expect(x.platform.consumeUsagePage.mock.calls.map(([page]) => page)).toEqual([
      { ...input, pastEntryId: null, settled: false },
      { ...input, pastEntryId: null, settled: true },
    ]);
    const [swept] = x.platform.runBillingSweep.mock.invocationCallOrder;
    expect(swept).toBeLessThan(x.platform.consumeUsagePage.mock.invocationCallOrder[1]!);
  });
  it('a refused period still issues the drafts written before it, and collects', async () => {
    const x = setup();
    x.platform.runBillingSweep.mockResolvedValue({
      closedPeriods: 0,
      draftIds: [first],
      refusedCode: 'RATE_CARD_NOT_APPROVED',
    });
    expect(await x.run()).toEqual({
      closedPeriods: 0,
      issued: 1,
      stepsTaken: 2,
      refusedCode: 'RATE_CARD_NOT_APPROVED',
    });
  });
  it('one refused draft holds back neither the drafts after it nor collections', async () => {
    const x = setup();
    x.platform.issueDraftInvoice.mockResolvedValueOnce('refused');
    expect(await x.run()).toMatchObject({
      issued: 2,
      stepsTaken: 2,
      refusedCode: 'INVOICE_ISSUANCE_REFUSED',
    });
  });
  it('an absent connector worker is waited for once, and each invoice is recorded', async () => {
    const x = setup();
    x.platform.issueDraftInvoice.mockResolvedValue('needs_tax_port');
    x.connector.computeTaxAndIssue.mockRejectedValue(absent);
    expect(await x.run()).toMatchObject({
      issued: 0,
      stepsTaken: 2,
      refusedCode: 'CONNECTOR_WORKER_UNAVAILABLE',
    });
    expect(x.connector.computeTaxAndIssue).toHaveBeenCalledTimes(1);
    expect(x.platform.recordBillingStep.mock.calls.map(([stuck]) => stuck)).toEqual(
      [first, second, third].map((invoiceId) => ({
        ...input,
        invoiceId,
        reasonCode: 'CONNECTOR_WORKER_UNAVAILABLE',
      })),
    );
  });
  it('a tax step that fails while the worker is there is tried for the next invoice', async () => {
    const x = setup();
    x.platform.issueDraftInvoice.mockResolvedValue('needs_tax_port');
    x.connector.computeTaxAndIssue.mockRejectedValueOnce(new Error('TEST_TAX_STEP'));
    expect(await x.run()).toMatchObject({ issued: 2, refusedCode: 'TAX_STEP_FAILED' });
    expect(x.connector.computeTaxAndIssue).toHaveBeenCalledTimes(3);
  });
  it.each([
    ['consumeUsagePage', 'USAGE_STEP_FAILED'],
    ['runBillingSweep', 'PERIOD_STEP_FAILED'],
    ['runCollectionsStep', 'COLLECTION_STEP_FAILED'],
  ] as const)('%s failing is recorded as %s, and every other step runs', async (step, code) => {
    const x = setup();
    x.platform[step].mockRejectedValue(new Error('TEST_STEP'));
    expect((await x.run()).refusedCode).toBe(code);
    expect(x.platform.recordBillingStep).toHaveBeenCalledExactlyOnceWith({
      ...input,
      reasonCode: code,
    });
    for (const other of [
      'consumeUsagePage',
      'runBillingSweep',
      'issueDraftInvoice',
      'runCollectionsStep',
    ] as const)
      expect(x.platform[other], other).toHaveBeenCalled();
  });
  it('a failed sweep still finds the drafts already written', async () => {
    const x = setup();
    x.platform.runBillingSweep.mockRejectedValue(new Error('TEST_STEP'));
    expect((await x.run()).issued).toBe(1);
    expect(x.platform.issueDraftInvoice).toHaveBeenCalledExactlyOnceWith({
      ...input,
      invoiceId: first,
    });
  });
  it('a failure that cannot be recorded ends the cycle with the first failure', async () => {
    const x = setup();
    const failure = new Error('TEST_DATABASE_DOWN');
    x.platform.consumeUsagePage.mockRejectedValue(failure);
    x.platform.recordBillingStep.mockRejectedValue(new Error('TEST_RECORD'));
    await expect(x.run()).rejects.toBe(failure);
    expect(x.platform.runBillingSweep).not.toHaveBeenCalled();
  });
  it('a cancelled cycle stops, and is not recorded as stuck', async () => {
    const x = setup();
    x.platform.runBillingSweep.mockRejectedValue(cancelled);
    await expect(x.run()).rejects.toBe(cancelled);
    expect(x.platform.recordBillingStep).not.toHaveBeenCalled();
    expect(x.platform.runCollectionsStep).not.toHaveBeenCalled();
  });
});
