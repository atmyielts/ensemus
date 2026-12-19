import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import type { RestoreLock } from '@ensemus/application/public-doors';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { createActivities } from '@ensemus/workflows/activities';
import { ApplicationFailure } from '@temporalio/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createWorkerRestoreLock,
  GOES_ON_WHILE_LOCKED,
  restoreLockInterceptor,
} from './restore-lock';

const did = vi.hoisted(() => ({ calls: [] as string[] }));
vi.mock('@ensemus/application', async (original) => {
  const real = await original<Record<string, unknown>>();
  const noted = (name: string, answer: unknown = 0) => ({
    [name]: async () => (did.calls.push(name), answer),
  });
  return {
    ...real,
    ...noted('expireOverdueApprovals'),
    ...noted('closeReviewsOfDepartedMembers'),
    ...noted('reissueStaleRunRequests'),
    ...noted('sendDueReminders', 3),
    ...noted('purgeDueBlobs', { purged: 0, failed: 0 }),
    ...noted('purgeExpiredWebhookDeliveries'),
    ...noted('expireDueGrants'),
    ...noted('purgeExpiredExports'),
    ...noted('purgeRevokedBusinessRecords'),
  };
});
vi.mock('@ensemus/application/work-schedule-due', () => ({
  fireDueWorkSchedules: async () => (did.calls.push('fireDueWorkSchedules'), 0),
}));

const a = randomUUID();
const b = randomUUID();
const database = {} as AppDatabase;
const store = { listPages: async function* () {} };
const log = { warn: vi.fn(), error: vi.fn() };
const pending = (work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === 'RESTORE_PENDING',
  );

beforeEach(() => {
  vi.clearAllMocks();
  did.calls.length = 0;
});

describe('the worker’s restore lock (ADR-073 D1)', () => {
  const lockWith = (missing: (organizationId: string) => Promise<number>) => {
    let time = 0;
    const count = vi.fn(async (_db: unknown, _store: unknown, context: TenantContext) =>
      missing(context.organizationId),
    );
    const lock = createWorkerRestoreLock({ database, store, log, now: () => time, count });
    return {
      count,
      ask: (id: string) => lock(createServiceContext(id)),
      later: (ms: number) => void (time += ms),
    };
  };

  it('closes one company and leaves the others open', async () => {
    const { ask } = lockWith(async (id) => (id === a ? 2 : 0));
    await pending(ask(a));
    await expect(ask(b)).resolves.toBeUndefined();
    expect(log.error).toHaveBeenCalledExactlyOnceWith('restore_lock.closed', {
      organizationId: a,
      count: 2,
    });
  });

  it('remembers a clear answer for half a minute and a closed one for two seconds', async () => {
    let missing = 0;
    const { ask, later, count } = lockWith(async () => missing);
    await ask(a);
    later(29_999);
    missing = 1;
    await ask(a);
    expect(count).toHaveBeenCalledTimes(1);
    later(1);
    await pending(ask(a));
    missing = 0;
    later(1_999);
    await pending(ask(a));
    later(1);
    await ask(a);
    expect(count).toHaveBeenCalledTimes(3);
  });

  it('is closed when nobody can say, even after a clear answer', async () => {
    let down = false;
    const { ask, later } = lockWith(async () => {
      if (down) throw Object.assign(new Error('a store address'), { code: 'STORE_TIMEOUT' });
      return 0;
    });
    await ask(a);
    down = true;
    later(30_000);
    await pending(ask(a));
    expect(log.warn).toHaveBeenCalledWith('restore_lock.check_failed', {
      organizationId: a,
      errorCode: 'STORE_TIMEOUT',
    });
    down = false;
    later(2_000);
    await ask(a);
  });

  it('checks once for everyone asking at the same time', async () => {
    const { ask, count } = lockWith(async () => 0);
    await Promise.all([ask(a), ask(a), ask(a), ask(b)]);
    expect(count).toHaveBeenCalledTimes(2);
  });
});

describe('the gate before each Activity', () => {
  const closed: RestoreLock = async () => {
    throw new AppError('RESTORE_PENDING');
  };
  const run = (activityType: string, args: unknown[], lock: RestoreLock) => {
    const next = vi.fn(async () => 'ran');
    const { inbound } = restoreLockInterceptor(lock)({ info: { activityType } } as never);
    return { next, result: inbound!.execute!({ args, headers: {} }, next as never) };
  };

  it('makes a locked company’s Activity wait, and can be tried again', async () => {
    const { next, result } = run('sendExternalAction', [{ organizationId: a }], closed);
    const error = await result.then(
      () => null,
      (reason: unknown) => reason,
    );
    expect(error).toBeInstanceOf(ApplicationFailure);
    expect(error).toMatchObject({
      type: 'RESTORE_PENDING',
      nonRetryable: false,
      nextRetryDelay: '1 minute',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('lets an open company through, and refuses an Activity that names none', async () => {
    const asked = vi.fn(async () => undefined);
    const open = run('issueDraftInvoice', [{ organizationId: b }], asked);
    expect(await open.result).toBe('ran');
    expect(asked).toHaveBeenCalledWith(expect.objectContaining({ organizationId: b }));
    const none = run('issueDraftInvoice', ['x'], asked);
    await expect(none.result).rejects.toMatchObject({ nonRetryable: true });
    expect(none.next).not.toHaveBeenCalled();
  });

  it('never stops erasing, or writing down that something stopped', async () => {
    for (const name of ['sweepRetentionPage', 'advanceOffboardingStep', 'abandonSandboxRun'])
      expect(await run(name, [{ organizationId: a }], closed).result).toBe('ran');
    expect(await run('toString', [{ organizationId: a }], closed).result.catch(() => 'waits')).toBe(
      'waits',
    );
    // A change here is a decision about a locked company, so it is made on purpose.
    expect(Object.keys(GOES_ON_WHILE_LOCKED).sort()).toEqual([
      'abandonSandboxRun',
      'abandonSkillVerification',
      'advanceOffboardingStep',
      'readSandboxRunOutcome',
      'recordProbeStep',
      'runAutomationPass',
      'sendReminders',
      'stopInterruptedDerivation',
      'stopUnreadImport',
      'sweepRetentionPage',
    ]);
  });

  it('is what the platform worker runs with', () => {
    const main = readFileSync(new URL('./main.ts', import.meta.url), 'utf8');
    expect(main).toContain('restoreLockInterceptor(restoreLock)');
    expect(main).toMatch(/createActivities\(\{[^}]*\brestoreLock,/);
  });
});

describe('a company’s periodic upkeep', () => {
  const upkeep = (restoreLock?: RestoreLock) =>
    createActivities({
      database,
      store: {} as never,
      ...(restoreLock ? { restoreLock } : {}),
    }).sendReminders({ organizationId: a });
  const ERASES = [
    'purgeDueBlobs',
    'purgeExpiredWebhookDeliveries',
    'expireDueGrants',
    'purgeExpiredExports',
    'purgeRevokedBusinessRecords',
  ];

  it('only erases and expires while the company is locked', async () => {
    expect(
      await upkeep(async () => {
        throw new AppError('RESTORE_PENDING');
      }),
    ).toBe(0);
    expect(did.calls).toEqual(ERASES);
  });

  it('does all of it once the lock is open', async () => {
    expect(await upkeep(async () => undefined)).toBe(3);
    expect(did.calls).toEqual([
      'expireOverdueApprovals',
      'closeReviewsOfDepartedMembers',
      'reissueStaleRunRequests',
      'fireDueWorkSchedules',
      'sendDueReminders',
      ...ERASES,
    ]);
  });
});
