import { randomUUID } from 'node:crypto';
import { describe, it } from 'vitest';
import { capturing, withCaptureWorkers } from './capture-support';
describe.skipIf(!capturing)('capture billing cycle paths', () => {
  it('records prepaid, provider tax and refusal histories containing IDs and outcomes only', async () => {
    let variant = 'prepaid';
    const invoiceId = randomUUID();
    const entryId = randomUUID();
    const activities = {
      // The first page of `usage-unpriced` is full of use with no price, and the last waits for a period.
      consumeUsagePage: async (page: { pastEntryId?: string | null; settled?: boolean }) => {
        const stuck = variant === 'usage-unpriced' && !page.settled;
        return {
          entries: 1,
          exhausted: false,
          more: stuck && !page.pastEntryId,
          lastEntryId: entryId,
          waiting: stuck && page.pastEntryId ? 1 : 0,
          unpriced: stuck,
        };
      },
      runBillingSweep: async () => ({
        closedPeriods: variant === 'usage-refused' ? 0 : 1,
        draftIds: variant === 'usage-refused' ? [] : [invoiceId],
        refusedCode: variant === 'usage-refused' ? 'USAGE_UNAVAILABLE' : null,
      }),
      listDraftInvoices: async () => [invoiceId],
      recordBillingStep: async () => undefined,
      issueDraftInvoice: async () =>
        variant === 'prepaid' || variant === 'usage-unpriced' ? 'issued' : 'needs_tax_port',
      computeTaxAndIssue: async () => (variant === 'tax-refused' ? 'refused' : 'issued'),
      runCollectionsStep: async () => ({ stepsTaken: 0 }),
    };
    await withCaptureWorkers(
      { activities, queues: ['ensemus-platform', 'ensemus-connectors'] },
      async (run) => {
        for (const path of [
          'prepaid',
          'tax-port',
          'usage-refused',
          'tax-refused',
          'usage-unpriced',
        ]) {
          variant = path;
          await run.record(`billing-cycle-${path}`, {
            workflowType: 'billingCycleWorkflow',
            args: [{ organizationId: randomUUID() }],
          });
        }
      },
    );
  }, 120000);
});
