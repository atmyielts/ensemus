// Deterministic workflow code (ADR-052). A Temporal Schedule runs it for each tenant every minute, on the
// platform worker. The pass reads what is due from PostgreSQL each time, so a run that does nothing, or
// fails, leaves the next one to pick up from the rows.
import { proxyActivities } from '@temporalio/workflow';
import type { Activities } from './activities';
import type { TenantInput } from './schemas';

const { runAutomationPass } = proxyActivities<Activities>({
  startToCloseTimeout: '2 minutes',
  scheduleToCloseTimeout: '5 minutes',
  retry: { maximumAttempts: 2, initialInterval: '5 seconds', maximumInterval: '30 seconds' },
});

/** One tenant's automation pass. Overlapping runs are skipped by the schedule. */
export async function tenantAutomationWorkflow(input: TenantInput): Promise<void> {
  await runAutomationPass(input);
}
