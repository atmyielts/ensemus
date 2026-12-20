// The restore lock in the platform worker (ADR-073 D1). After a restore a company stays locked until its
// deletions are applied again, and nothing may act for it meanwhile. One check, asked before every Activity on
// the platform queue, and by the two upkeep passes themselves, which still erase.
import { AppError, countUnappliedTombstones, type LedgerReader } from '@ensemus/application';
import type { RestoreLock } from '@ensemus/application/public-doors';
import type { AppDatabase } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { errorCode, type Logger } from '@ensemus/telemetry';
import { ApplicationFailure } from '@temporalio/common';
import type { ActivityInterceptorsFactory } from '@temporalio/worker';

/** As the web tier remembers it: a clear answer for half a minute, any other for two seconds. */
const CLEAR_FOR_MS = 30_000;
const CLOSED_FOR_MS = 2_000;
const MAX_REMEMBERED = 10_000;

/**
 * Closed when the ledger names a deletion the database does not know, and closed when nobody can say. The web
 * tier keeps its last answer when the store is silent, because people are waiting on it. Nobody waits here, and
 * work that has started cannot be taken back, so not knowing is a reason to wait. One company's answer is never
 * another's.
 */
export function createWorkerRestoreLock(options: {
  database: AppDatabase;
  store: Pick<LedgerReader, 'listPages'>;
  log: Pick<Logger, 'warn' | 'error'>;
  now?: () => number;
  count?: typeof countUnappliedTombstones;
}): RestoreLock {
  const { database, store, log, now = Date.now, count = countUnappliedTombstones } = options;
  const known = new Map<string, { open: boolean; until: number }>();
  const checking = new Map<string, Promise<boolean>>();

  const check = async (organizationId: string) => {
    let open = false;
    try {
      const missing = await count(database, store, createServiceContext(organizationId));
      open = missing === 0;
      if (!open) log.error('restore_lock.closed', { organizationId, count: missing });
    } catch (error) {
      log.warn('restore_lock.check_failed', { organizationId, errorCode: errorCode(error) });
    }
    if (known.size >= MAX_REMEMBERED) known.clear();
    known.set(organizationId, { open, until: now() + (open ? CLEAR_FOR_MS : CLOSED_FOR_MS) });
    return open;
  };

  return async ({ organizationId }) => {
    const current = known.get(organizationId);
    let open = current && current.until > now() ? current.open : undefined;
    if (open === undefined) {
      let running = checking.get(organizationId);
      if (!running) {
        running = check(organizationId).finally(() => checking.delete(organizationId));
        checking.set(organizationId, running);
      }
      open = await running;
    }
    if (!open) throw new AppError('RESTORE_PENDING');
  };
}

/**
 * The Activities that go on for a locked company, each with its reason. Anything not named here waits, so a new
 * Activity is gated from the day it is added.
 */
export const GOES_ON_WHILE_LOCKED: Readonly<Record<string, string>> = {
  recordProbeStep: 'names no company',
  sendReminders: 'asks the lock itself, and then only erases',
  runAutomationPass: 'asks the lock itself, and then only erases',
  sweepRetentionPage: 'erases',
  advanceOffboardingStep: 'closes and erases a company that is leaving',
  // These only write down that something stopped. They are tried a few times and never again, so waiting would
  // leave the row saying that it is still at work.
  abandonSandboxRun: 'records a stop',
  readSandboxRunOutcome: 'reads a recorded outcome',
  abandonSkillVerification: 'records a stop',
  stopInterruptedDerivation: 'records a stop',
  stopUnreadImport: 'records a stop',
};

/** Long enough that a workflow with a few attempts is not used up in seconds. */
const ASK_AGAIN_AFTER = '1 minute';

/** Asks the lock before each Activity. A locked company's Activity is tried again later, and no other's waits. */
export function restoreLockInterceptor(lock: RestoreLock): ActivityInterceptorsFactory {
  return (ctx) => ({
    inbound: {
      execute: async (input, next) => {
        if (Object.hasOwn(GOES_ON_WHILE_LOCKED, ctx.info.activityType)) return next(input);
        const first = input.args[0] as { organizationId?: unknown } | null | undefined;
        if (typeof first?.organizationId !== 'string')
          throw ApplicationFailure.nonRetryable('No company named', 'RESTORE_LOCK_NO_COMPANY');
        const company = createServiceContext(first.organizationId);
        try {
          await lock(company);
        } catch {
          // Never an AppError: several workflows treat that type as final.
          throw ApplicationFailure.create({
            type: 'RESTORE_PENDING',
            message: 'This company is locked until its deletions are applied again',
            nonRetryable: false,
            nextRetryDelay: ASK_AGAIN_AFTER,
          });
        }
        return next(input);
      },
    },
  });
}

/** Kept apart from the worker's own store client, so a slow store is given up on quickly. */
export const RESTORE_LOCK_STORE = { requestTimeoutMs: 2_000, maxAttempts: 1 } as const;
