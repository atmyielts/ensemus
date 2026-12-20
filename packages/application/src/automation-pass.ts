// One tenant's minute-by-minute automation (ADR-052 on), run by the platform worker from a Temporal
// Schedule. Each job reads what is due from PostgreSQL and settles it there, so a pass that fails leaves the
// next one to carry on. One job failing never stops the others.
//
// Only for a company in good standing (ADR-071 D3). While it is suspended, leaving or read-only, its people
// cannot see or change what these jobs would do in their names, so the jobs wait. They read what is due from
// its rows, so the first pass after it is resumed picks up what waited. A job that only erases goes on. The
// same holds for a company a restore left locked (ADR-073 D1).
import {
  organizations,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { lifecycleServes } from '@ensemus/database/public-doors';
import { eq } from 'drizzle-orm';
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
import { isUnlocked, type RestoreLock } from './public-doors';

export type AutomationJob = {
  name: string;
  /** Goes on while the company is read-only, suspended, leaving or locked after a restore. Only for a job that reaches nobody. */
  inAnyStanding?: true;
  run: (database: AppDatabase, service: TenantContext, now: Date) => Promise<number>;
};

/** In order. Later ADRs add their jobs here. */
export const AUTOMATION_JOBS: readonly AutomationJob[] = [
  { name: 'telegram_commands', run: runTelegramCommands },
  // Before the rules, so an email filed now reaches the rules in the same pass.
  { name: 'shared_inbox_triage', run: runSharedInboxTriage },
  { name: 'automation_rules', run: runAutomationRules },
  { name: 'example_trials', run: runExampleTrials },
  // A person asked for this to be gone, and their company's standing is no reason to keep it.
  { name: 'memory_forgets', run: runMemoryForgets, inAnyStanding: true },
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

/** What may run for this company now. Nothing does for one that is deleted or cannot be found. */
export async function automationServes(
  database: AppDatabase,
  service: TenantContext,
): Promise<'all' | 'erasing' | 'nothing'> {
  const [row] = await withTenantTx(database, service, (tx) =>
    tx
      .select({ lifecycle: organizations.lifecycle })
      .from(organizations)
      .where(eq(organizations.id, service.organizationId)),
  );
  if (!row || row.lifecycle === 'deleted') return 'nothing';
  return lifecycleServes(row.lifecycle, 'write') ? 'all' : 'erasing';
}

export async function runAutomationPass(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
  lock: RestoreLock,
  jobs: readonly AutomationJob[] = AUTOMATION_JOBS,
  serves: typeof automationServes = automationServes,
): Promise<{ done: number; failures: Array<{ job: string; error: unknown }> }> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  let allowed = await serves(database, service);
  // Asked only when it can change the answer. The lock says why it is closed in the log.
  if (allowed === 'all' && !(await isUnlocked(lock, service))) allowed = 'erasing';
  let done = 0;
  const failures: Array<{ job: string; error: unknown }> = [];
  for (const job of jobs) {
    if (allowed === 'nothing' || (allowed === 'erasing' && !job.inAnyStanding)) continue;
    try {
      done += await job.run(database, service, now);
    } catch (error) {
      failures.push({ job: job.name, error });
    }
  }
  return { done, failures };
}
