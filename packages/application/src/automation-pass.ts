// One tenant's minute-by-minute automation (ADR-052 on), run by the platform worker from a Temporal
// Schedule. Each job reads what is due from PostgreSQL and settles it there, so a pass that fails leaves the
// next one to carry on. One job failing never stops the others.
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { AppError } from './errors';
import { runExampleTrials } from './assistant-examples';
import { runApprovalAllowances } from './approval-policies';
import { runHandoffOffers } from './assistant-handoffs';
import { runPortalUpkeep } from './client-portal';
import { runDigests } from './digests';
import { runRunRetries } from './run-retries';
import { runMemoryForgets } from './assistant-memory';
import { runAutomationRules } from './automation-rule-pass';
import { runOutgoingWebhooks } from './outgoing-webhook-pass';
import { runSharedInboxTriage } from './shared-inbox-triage';
import { runTelegramCommands } from './telegram-commands';

export type AutomationJob = {
  name: string;
  run: (database: AppDatabase, service: TenantContext, now: Date) => Promise<number>;
};

/** In order. Later ADRs add their jobs here. */
export const AUTOMATION_JOBS: readonly AutomationJob[] = [
  { name: 'telegram_commands', run: runTelegramCommands },
  // Before the rules, so an email filed now reaches the rules in the same pass.
  { name: 'shared_inbox_triage', run: runSharedInboxTriage },
  { name: 'automation_rules', run: runAutomationRules },
  { name: 'example_trials', run: runExampleTrials },
  { name: 'memory_forgets', run: runMemoryForgets },
  { name: 'handoff_offers', run: runHandoffOffers },
  { name: 'approval_allowances', run: runApprovalAllowances },
  { name: 'run_retries', run: runRunRetries },
  { name: 'portal_upkeep', run: runPortalUpkeep },
  { name: 'digests', run: (database, service, now) => runDigests(database, service, now) },
  {
    name: 'outgoing_webhooks',
    run: (database, service, now) => runOutgoingWebhooks(database, service, now),
  },
];

export async function runAutomationPass(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
  jobs: readonly AutomationJob[] = AUTOMATION_JOBS,
): Promise<{ done: number; failures: Array<{ job: string; error: unknown }> }> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  let done = 0;
  const failures: Array<{ job: string; error: unknown }> = [];
  for (const job of jobs) {
    try {
      done += await job.run(database, service, now);
    } catch (error) {
      failures.push({ job: job.name, error });
    }
  }
  return { done, failures };
}
