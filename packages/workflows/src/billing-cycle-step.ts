import type { BillingActivities } from './billing-activities';
import type { CreditActivities } from './credit-activities';
import type { TaxActivities } from './tax-activities';
import type { BillingCycleInput, BillingCycleResult, BillingStuckCode } from './saas-schemas';

/**
 * The order a cycle ran in before `billing-cycle-isolate-v1`, where one refusal ended it. Kept as it was,
 * because a history recorded then replays through it. Deterministic ordering, shared with the workflow's
 * focused tests. Only IDs and outcomes travel.
 */
export async function runBillingCycle(
  input: BillingCycleInput,
  platform: BillingActivities & CreditActivities,
  connector: TaxActivities,
): Promise<BillingCycleResult> {
  for (;;) {
    const page = await platform.consumeUsagePage(input);
    if (!page.more) break;
  }
  const sweep = await platform.runBillingSweep(input);
  const result: BillingCycleResult = {
    closedPeriods: sweep.closedPeriods,
    issued: 0,
    stepsTaken: 0,
    refusedCode: sweep.refusedCode,
  };
  if (result.refusedCode) return result;
  for (const invoiceId of sweep.draftIds) {
    const question = { ...input, invoiceId };
    const local = await platform.issueDraftInvoice(question);
    const outcome =
      local === 'needs_tax_port' ? await connector.computeTaxAndIssue(question) : local;
    if (outcome === 'issued') result.issued += 1;
    if (outcome === 'refused') {
      result.refusedCode = 'INVOICE_ISSUANCE_REFUSED';
      return result;
    }
  }
  result.stepsTaken = (await platform.runCollectionsStep(input)).stepsTaken;
  return result;
}

/** How the workflow tells one Activity failure from another, since this file imports nothing of Temporal's. */
export type BillingFailures = {
  cancelled(error: unknown): boolean;
  /** Nothing polled the connector queue in time. */
  workerAbsent(error: unknown): boolean;
};

/**
 * One cycle, in the same order, where what cannot be done is recorded and the rest goes on. A step that
 * fails and cannot be recorded either, as when the database is down, ends the cycle with that failure, and
 * the schedule starts the next one.
 */
export async function runIsolatedBillingCycle(
  input: BillingCycleInput,
  platform: BillingActivities & CreditActivities,
  connector: TaxActivities,
  failures: BillingFailures,
): Promise<BillingCycleResult> {
  const result: BillingCycleResult = {
    closedPeriods: 0,
    issued: 0,
    stepsTaken: 0,
    refusedCode: null,
  };
  const record = async (reasonCode: BillingStuckCode, invoiceId?: string): Promise<null> => {
    await platform.recordBillingStep({ ...input, ...(invoiceId ? { invoiceId } : {}), reasonCode });
    result.refusedCode ??= reasonCode;
    return null;
  };
  const attempt = async <T>(
    failedCode: BillingStuckCode,
    run: () => Promise<T>,
    invoiceId?: string,
  ): Promise<T | null> => {
    try {
      return await run();
    } catch (error) {
      if (failures.cancelled(error)) throw error;
      try {
        return await record(
          failures.workerAbsent(error) ? 'CONNECTOR_WORKER_UNAVAILABLE' : failedCode,
          invoiceId,
        );
      } catch (unrecorded) {
        throw failures.cancelled(unrecorded) ? unrecorded : error;
      }
    }
  };
  /** Every page once, past what has no price. Returns how many entries wait for a period. */
  const drainUsage = async (settled: boolean): Promise<number> => {
    let pastEntryId: string | null = null;
    let waiting = 0;
    for (;;) {
      const page: Awaited<ReturnType<CreditActivities['consumeUsagePage']>> =
        await platform.consumeUsagePage({ ...input, pastEntryId, settled });
      waiting += page.waiting;
      if (page.unpriced) result.refusedCode ??= 'USAGE_UNPRICED';
      if (!page.more || !page.lastEntryId) return waiting;
      pastEntryId = page.lastEntryId;
    }
  };

  const waiting = await attempt('USAGE_STEP_FAILED', () => drainUsage(false));
  const sweep = await attempt('PERIOD_STEP_FAILED', () => platform.runBillingSweep(input));
  result.closedPeriods = sweep?.closedPeriods ?? 0;
  result.refusedCode ??= sweep?.refusedCode ?? null;
  // Use from after a period ended had nowhere to go until the sweep opened the next one.
  if (sweep && waiting) await attempt('USAGE_STEP_FAILED', () => drainUsage(true));

  const draftIds =
    sweep?.draftIds ??
    (await attempt('INVOICE_STEP_FAILED', () => platform.listDraftInvoices(input))) ??
    [];
  let connectorAbsent = false;
  for (const invoiceId of draftIds) {
    const question = { ...input, invoiceId };
    const local = await attempt(
      'INVOICE_STEP_FAILED',
      () => platform.issueDraftInvoice(question),
      invoiceId,
    );
    let outcome: typeof local = local;
    // Waited for once in a cycle, and not again for each invoice.
    if (local === 'needs_tax_port' && connectorAbsent)
      outcome = await record('CONNECTOR_WORKER_UNAVAILABLE', invoiceId);
    else if (local === 'needs_tax_port')
      outcome = await attempt(
        'TAX_STEP_FAILED',
        () =>
          connector.computeTaxAndIssue(question).catch((error: unknown) => {
            connectorAbsent = failures.workerAbsent(error);
            throw error;
          }),
        invoiceId,
      );
    if (outcome === 'issued') result.issued += 1;
    if (outcome === 'refused') result.refusedCode ??= 'INVOICE_ISSUANCE_REFUSED';
  }
  const collected = await attempt('COLLECTION_STEP_FAILED', () =>
    platform.runCollectionsStep(input),
  );
  result.stepsTaken = collected?.stepsTaken ?? 0;
  return result;
}
