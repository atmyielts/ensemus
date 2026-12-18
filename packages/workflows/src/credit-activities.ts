// Owned by the credits slice (BILL-05). See docs/06-delivery/m8-slices.md.
import type { BillingActivityDeps } from './saas-deps';
import type { BillingCycleInput } from './saas-schemas';
import { requireBillingActivity } from './billing-activity-admission';
import { billingCycleInputSchema } from './saas-schemas';
import { consumeUsage } from '@ensemus/application/saas/credits';
import { createServiceContext } from '@ensemus/database/service';
import { idSchema } from '@ensemus/application';
import { createLogger } from '@ensemus/telemetry';
import { z } from 'zod';

const log = createLogger('credit-activities');
const pageInputSchema = billingCycleInputSchema.extend({
  pastEntryId: idSchema.nullish(),
  settled: z.boolean().optional(),
});

export function createCreditActivities(deps: BillingActivityDeps) {
  return {
    /**
     * One bounded page of usage. Keyed by ledger entry, so a retry writes nothing new. `pastEntryId` is the
     * last entry of the page before, and a cycle started before it existed sends neither it nor `settled`.
     */
    async consumeUsagePage(
      input: BillingCycleInput & { pastEntryId?: string | null; settled?: boolean },
    ): Promise<{
      entries: number;
      exhausted: boolean;
      more: boolean;
      lastEntryId: string | null;
      waiting: number;
      unpriced: boolean;
    }> {
      requireBillingActivity(deps.billingEnabled);
      const { organizationId, pastEntryId, settled } = pageInputSchema.parse(input);
      const result = await consumeUsage(
        deps.database,
        createServiceContext(organizationId),
        deps.usage,
        {
          limit: 100,
          ...(pastEntryId === undefined ? {} : { pastEntryId }),
          ...(settled === undefined ? {} : { settled }),
        },
      );
      for (const reasonCode of result.stuckCodes)
        log.warn('billing.usage_unpriced', { organizationId, reasonCode });
      return {
        entries: result.entries,
        exhausted: result.exhausted,
        more: result.more,
        lastEntryId: result.lastEntryId,
        waiting: result.waiting,
        unpriced: result.stuckCodes.length > 0,
      };
    },
  };
}
export type CreditActivities = ReturnType<typeof createCreditActivities>;
