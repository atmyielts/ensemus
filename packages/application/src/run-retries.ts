// Retrying assistant runs that stopped on a temporary problem (ADR-064). The platform worker notices a
// top-level run that stopped because the model or a worker was unavailable, or it was stranded, and tries
// it again as the run's own person, at most twice, five and then twenty minutes later, through the ordinary
// run start: the version must still be runnable, the budget must allow it, and the work must still take a
// run. However it ends, the person is told once.
import {
  agentRuns,
  runRetryChains,
  TenantAccessDenied,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext, withStandingInstruction } from '@ensemus/database/service';
import { and, asc, eq, gt, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import { startRetryRunInTx } from './ai/run-control';
import { AppError } from './errors';
import { notify } from './work';

/** Stops that are about the moment, not the run: trying again later can help. */
export const TEMPORARY_STOPS = ['MODEL_UNAVAILABLE', 'WORKER_UNAVAILABLE', 'STRANDED'] as const;
export const MAX_RETRIES = 2;
/** Minutes before each retry. */
export const RETRY_DELAYS_MIN = [5, 20] as const;
/** At most this many retries start per company per day, so a provider outage cannot run up a bill. */
export const RETRIES_PER_DAY = 20;
export const NOTIFY_RETRY_SUMMARY = 'run_retry.summary';

const FAILED = ['failed', 'timed_out'];
const DONE_STATUSES = [
  'completed',
  'failed',
  'cancelled',
  'budget_exhausted',
  'policy_denied',
  'timed_out',
  'outcome_unverified',
];

export function retryDelayMs(attemptsSoFar: number): number | null {
  const minutes = RETRY_DELAYS_MIN[attemptsSoFar];
  return minutes === undefined ? null : minutes * 60_000;
}

function codeOf(error: unknown): string {
  if (error instanceof TenantAccessDenied) return 'PERSON_LEFT';
  if (error instanceof AppError && /^[A-Z_]{1,40}$/.test(error.code)) return error.code;
  return 'FAILED';
}

async function finish(
  database: AppDatabase,
  service: TenantContext,
  chain: typeof runRetryChains.$inferSelect,
  status: 'succeeded' | 'gave_up',
  code: string,
  now: Date,
) {
  await withTenantTx(database, service, async (tx) => {
    await tx
      .update(runRetryChains)
      .set({ status, resultCode: code, nextAttemptAt: null, summarySentAt: now, updatedAt: now })
      .where(eq(runRetryChains.originalRunId, chain.originalRunId));
    await notify(
      tx,
      service,
      [chain.initiatorMembershipId],
      NOTIFY_RETRY_SUMMARY,
      `work_unit:${chain.workUnitId}`,
    );
  });
}

export async function runRunRetries(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  let moved = 0;
  // 1. Runs that just stopped on a temporary problem, and retries that just ended.
  const stopped = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(agentRuns)
      .where(
        and(
          isNull(agentRuns.parentRunId),
          inArray(agentRuns.status, DONE_STATUSES),
          gt(agentRuns.endedAt, new Date(now.getTime() - 86_400_000)),
          lte(agentRuns.endedAt, now),
        ),
      )
      .orderBy(asc(agentRuns.endedAt))
      .limit(200),
  );
  const chains = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(runRetryChains)
      .where(
        or(
          inArray(
            runRetryChains.lastRunId,
            stopped.map((run) => run.id),
          ),
          inArray(
            runRetryChains.originalRunId,
            stopped.map((run) => run.id),
          ),
          eq(runRetryChains.status, 'waiting'),
        ),
      ),
  );
  for (const run of stopped) {
    const chain = chains.find((c) => c.lastRunId === run.id || c.originalRunId === run.id);
    const temporary =
      FAILED.includes(run.status) &&
      (TEMPORARY_STOPS as readonly string[]).includes(run.stopCode ?? '');
    if (!chain) {
      if (!temporary) continue;
      await withTenantTx(database, service, (tx) =>
        tx
          .insert(runRetryChains)
          .values({
            organizationId: service.organizationId,
            originalRunId: run.id,
            workUnitId: run.workUnitId,
            agentVersionId: run.agentVersionId,
            initiatorMembershipId: run.initiatorMembershipId,
            lastRunId: run.id,
            nextAttemptAt: new Date(now.getTime() + retryDelayMs(0)!),
            lastStopCode: run.stopCode,
          })
          .onConflictDoNothing(),
      );
      moved += 1;
      continue;
    }
    if (chain.status !== 'running' || chain.lastRunId !== run.id) continue;
    if (run.status === 'completed') {
      await finish(database, service, chain, 'succeeded', 'COMPLETED', now);
    } else if (temporary && retryDelayMs(chain.attempts) !== null) {
      await withTenantTx(database, service, (tx) =>
        tx
          .update(runRetryChains)
          .set({
            status: 'waiting',
            nextAttemptAt: new Date(now.getTime() + retryDelayMs(chain.attempts)!),
            lastStopCode: run.stopCode,
            updatedAt: now,
          })
          .where(eq(runRetryChains.originalRunId, chain.originalRunId)),
      );
    } else {
      await finish(database, service, chain, 'gave_up', run.stopCode ?? 'NOT_TEMPORARY', now);
    }
    moved += 1;
  }
  // 2. Retries that are due, within the company's daily allowance.
  const [{ n: today } = { n: 0 }] = await withTenantTx(database, service, (tx) =>
    tx
      .select({ n: sql<number>`coalesce(sum(${runRetryChains.attempts}), 0)::int` })
      .from(runRetryChains)
      .where(gt(runRetryChains.updatedAt, new Date(now.getTime() - 86_400_000))),
  );
  let started = today;
  const due = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(runRetryChains)
      .where(and(eq(runRetryChains.status, 'waiting'), lte(runRetryChains.nextAttemptAt, now)))
      .orderBy(asc(runRetryChains.nextAttemptAt))
      .limit(50),
  );
  for (const chain of due) {
    if (chain.attempts >= MAX_RETRIES) {
      await finish(database, service, chain, 'gave_up', 'RETRIES_USED', now);
      moved += 1;
      continue;
    }
    if (started >= RETRIES_PER_DAY) break;
    try {
      const person = withStandingInstruction(
        await createDelegatedContext(database, service.organizationId, chain.initiatorMembershipId),
        { kind: 'retry', ref: chain.originalRunId },
      );
      const { agentRunId } = await withTenantTx(database, person, (tx) =>
        startRetryRunInTx(tx, person, {
          originalRunId: chain.originalRunId,
          workUnitId: chain.workUnitId,
          agentVersionId: chain.agentVersionId,
        }),
      );
      await withTenantTx(database, service, (tx) =>
        tx
          .update(runRetryChains)
          .set({
            attempts: chain.attempts + 1,
            lastRunId: agentRunId,
            status: 'running',
            nextAttemptAt: null,
            updatedAt: now,
          })
          .where(
            and(
              eq(runRetryChains.originalRunId, chain.originalRunId),
              eq(runRetryChains.status, 'waiting'),
            ),
          ),
      );
      started += 1;
    } catch (error) {
      await finish(database, service, chain, 'gave_up', codeOf(error), now);
    }
    moved += 1;
  }
  return moved;
}

export type RetryView = {
  originalRunId: string;
  workUnitId: string;
  attempts: number;
  status: string;
  lastStopCode: string | null;
  resultCode: string | null;
  updatedAt: Date;
};

/** Retry chains the reader may see: their own runs, or all for an admin. */
export async function listRunRetries(
  database: AppDatabase,
  context: TenantContext,
): Promise<RetryView[]> {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  return withTenantTx(database, context, (tx) =>
    tx
      .select({
        originalRunId: runRetryChains.originalRunId,
        workUnitId: runRetryChains.workUnitId,
        attempts: runRetryChains.attempts,
        status: runRetryChains.status,
        lastStopCode: runRetryChains.lastStopCode,
        resultCode: runRetryChains.resultCode,
        updatedAt: runRetryChains.updatedAt,
      })
      .from(runRetryChains)
      .orderBy(sql`${runRetryChains.updatedAt} desc`)
      .limit(50),
  );
}
