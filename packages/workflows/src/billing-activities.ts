// Owned by the invoicing slice (BILL-02). See docs/06-delivery/m8-slices.md.
import type { BillingActivityDeps } from './saas-deps';
import type { BillingCycleInput, BillingStuckInput } from './saas-schemas';
import { requireBillingActivity } from './billing-activity-admission';
import { billingCycleInputSchema, billingStuckInputSchema } from './saas-schemas';
import {
  draftDuePeriodInvoices,
  issueInvoice,
  listDraftsNeedingTax,
  loadTaxQuestion,
} from '@ensemus/application/saas/invoices';
import { runCollections } from '@ensemus/application/saas/collections';
import { recordBillingStuck } from '@ensemus/application/saas/stuck';
import { AppError, idSchema } from '@ensemus/application';
import { createServiceContext } from '@ensemus/database/service';
import { createLogger } from '@ensemus/telemetry';

const log = createLogger('billing-activities');

export function createBillingActivities(deps: BillingActivityDeps) {
  return {
    /**
     * Moves periods on and drafts what is due. Counts and a code come back. A refused period holds back only
     * itself, so the drafts already written still come with it.
     */
    async runBillingSweep(
      input: BillingCycleInput,
    ): Promise<{ closedPeriods: number; draftIds: readonly string[]; refusedCode: string | null }> {
      requireBillingActivity(deps.billingEnabled);
      const value = billingCycleInputSchema.parse(input);
      const context = createServiceContext(value.organizationId);
      const result = await draftDuePeriodInvoices(
        deps.database,
        context,
        { usage: deps.usage, agents: deps.agents },
        new Date(),
      );
      if (result.refusedCode)
        log.warn('billing.period_refused', {
          organizationId: value.organizationId,
          reasonCode: result.refusedCode,
        });
      const draftIds = await listDraftsNeedingTax(deps.database, context);
      return { closedPeriods: result.closedPeriods, draftIds, refusedCode: result.refusedCode };
    },
    /** The drafts alone, for a cycle whose sweep failed. */
    async listDraftInvoices(input: BillingCycleInput): Promise<readonly string[]> {
      requireBillingActivity(deps.billingEnabled);
      const { organizationId } = billingCycleInputSchema.parse(input);
      return listDraftsNeedingTax(deps.database, createServiceContext(organizationId));
    },
    /** For tax that needs no outside call, and everything else after it. Safe to repeat. */
    async issueDraftInvoice(
      input: BillingCycleInput & { invoiceId: string },
    ): Promise<'issued' | 'already_issued' | 'needs_tax_port' | 'refused'> {
      requireBillingActivity(deps.billingEnabled);
      const { organizationId, invoiceId } = billingCycleInputSchema
        .extend({ invoiceId: idSchema })
        .parse(input);
      const context = createServiceContext(organizationId);
      try {
        const question = await loadTaxQuestion(deps.database, context, invoiceId);
        if (!question) return 'already_issued';
        if (question.treatment === 'provider_computed') return 'needs_tax_port';
        return await issueInvoice(deps.database, context, {
          invoiceId,
          tax: { taxMicros: 0n, providerRef: null },
        });
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        log.warn('billing.invoice_refused', { organizationId, invoiceId, reasonCode: error.code });
        await recordBillingStuck(deps.database, context, {
          action: 'billing.invoice_refused',
          targetRef: `invoice:${invoiceId}`,
          reasonCode: error.code,
        });
        return 'refused';
      }
    },
    async runCollectionsStep(input: BillingCycleInput): Promise<{ stepsTaken: number }> {
      requireBillingActivity(deps.billingEnabled);
      const value = billingCycleInputSchema.parse(input);
      const result = await runCollections(
        deps.database,
        createServiceContext(value.organizationId),
        { agents: deps.agents },
        new Date(),
      );
      return { stepsTaken: result.stepsTaken };
    },
    /** What the cycle itself gave up on, such as a worker that never came. The rest of it goes on. */
    async recordBillingStep(input: BillingStuckInput): Promise<void> {
      requireBillingActivity(deps.billingEnabled);
      const { organizationId, invoiceId, reasonCode } = billingStuckInputSchema.parse(input);
      log.warn('billing.cycle_blocked', {
        organizationId,
        reasonCode,
        ...(invoiceId ? { invoiceId } : {}),
      });
      await recordBillingStuck(deps.database, createServiceContext(organizationId), {
        action: invoiceId ? 'billing.invoice_refused' : 'billing.cycle_blocked',
        targetRef: invoiceId ? `invoice:${invoiceId}` : `organization:${organizationId}`,
        reasonCode,
      });
    },
  };
}
export type BillingActivities = ReturnType<typeof createBillingActivities>;
