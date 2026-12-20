// Owned by the invoicing slice (BILL-02). Deterministic: only @temporalio/workflow and types. A Temporal Schedule
// runs it per tenant, carrying only the organization ID, the same as tenantRemindersWorkflow.
import {
  ActivityFailure,
  isCancellation,
  patched,
  proxyActivities,
  TimeoutFailure,
} from '@temporalio/workflow';
import type { BillingCycleInput, BillingCycleResult } from './saas-schemas';
import type { BillingActivities } from './billing-activities';
import type { CreditActivities } from './credit-activities';
import type { TaxActivities } from './tax-activities';
import { runBillingCycle, runIsolatedBillingCycle } from './billing-cycle-step';

// A cycle comes round every hour, and the schedule skips one while the last still runs. So a step gives up
// after a few tries instead of holding every later one back. An attempt limit is not part of history.
const platform = proxyActivities<BillingActivities & CreditActivities>({
  taskQueue: 'ensemus-platform',
  startToCloseTimeout: '2 minutes',
  retry: { maximumAttempts: 5, initialInterval: '5 seconds', maximumInterval: '1 minute' },
});
// Only an installation with Paddle runs this worker, so the wait for it to come has an end too.
const connector = proxyActivities<TaxActivities>({
  taskQueue: 'ensemus-connectors',
  startToCloseTimeout: '2 minutes',
  scheduleToStartTimeout: '10 minutes',
  retry: { maximumAttempts: 3, initialInterval: '5 seconds', maximumInterval: '1 minute' },
});

// What a cycle was started with before `billing-cycle-isolate-v1`.
const patientPlatform = proxyActivities<BillingActivities & CreditActivities>({
  taskQueue: 'ensemus-platform',
  startToCloseTimeout: '2 minutes',
});
const patientConnector = proxyActivities<TaxActivities>({
  taskQueue: 'ensemus-connectors',
  startToCloseTimeout: '2 minutes',
});

export async function billingCycleWorkflow(input: BillingCycleInput): Promise<BillingCycleResult> {
  // A history written before one refusal stopped ending the cycle has no marker, so it replays as it ran.
  if (!patched('billing-cycle-isolate-v1'))
    return runBillingCycle(input, patientPlatform, patientConnector);
  return runIsolatedBillingCycle(input, platform, connector, {
    cancelled: isCancellation,
    workerAbsent: (error) =>
      error instanceof ActivityFailure &&
      error.cause instanceof TimeoutFailure &&
      error.cause.timeoutType === 'SCHEDULE_TO_START',
  });
}
