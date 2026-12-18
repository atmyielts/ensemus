// SDK seam only. A recorded history replays in tests/replay/billing-cycle-versioning.test.ts.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CONNECTOR_TASK_QUEUE, PLATFORM_TASK_QUEUE } from './constants';

const sdk = vi.hoisted(() => {
  class TimeoutFailure extends Error {
    constructor(readonly timeoutType: string) {
      super('TEST_TIMEOUT');
    }
  }
  class ActivityFailure extends Error {
    constructor(override readonly cause: Error) {
      super('TEST_ACTIVITY');
    }
  }
  return {
    TimeoutFailure,
    ActivityFailure,
    patched: vi.fn<(id: string) => boolean>(),
    calls: [] as { step: string; options: unknown; input: unknown }[],
    answers: {} as Record<string, () => unknown>,
  };
});
vi.mock('@temporalio/workflow', () => ({
  ActivityFailure: sdk.ActivityFailure,
  TimeoutFailure: sdk.TimeoutFailure,
  isCancellation: () => false,
  patched: sdk.patched,
  proxyActivities: (options: unknown) =>
    new Proxy(
      {},
      {
        get: (_target, step: string) => async (input: unknown) => {
          sdk.calls.push({ step, options, input });
          return sdk.answers[step]!();
        },
      },
    ),
}));
const { billingCycleWorkflow } = await import('./billing-cycle-workflow');

const input = { organizationId: '0e7d8f4c-6d0f-4c39-8d0f-0d5b0b5f6a11' };
const invoiceId = '5b0f3f0a-9f2a-4a55-b7ce-5b7d1d1c2e22';
const steps = () => sdk.calls.map((call) => call.step);
const optionsOf = (step: string) => sdk.calls.find((call) => call.step === step)!.options;
beforeEach(() => {
  sdk.calls.length = 0;
  sdk.answers = {
    consumeUsagePage: () => ({ more: false, lastEntryId: null, waiting: 0, unpriced: false }),
    runBillingSweep: () => ({ closedPeriods: 0, draftIds: [invoiceId], refusedCode: null }),
    issueDraftInvoice: () => 'needs_tax_port',
    computeTaxAndIssue: () => {
      throw new sdk.ActivityFailure(new sdk.TimeoutFailure('SCHEDULE_TO_START'));
    },
    recordBillingStep: () => undefined,
    runCollectionsStep: () => ({ stepsTaken: 1 }),
  };
});

describe('the billing cycle is versioned by one patch', () => {
  it('a new cycle gives up on an absent connector worker, records it and collects', async () => {
    sdk.patched.mockReturnValue(true);
    expect(await billingCycleWorkflow(input)).toEqual({
      closedPeriods: 0,
      issued: 0,
      stepsTaken: 1,
      refusedCode: 'CONNECTOR_WORKER_UNAVAILABLE',
    });
    expect(sdk.patched).toHaveBeenCalledWith('billing-cycle-isolate-v1');
    expect(steps()).toEqual([
      'consumeUsagePage',
      'runBillingSweep',
      'issueDraftInvoice',
      'computeTaxAndIssue',
      'recordBillingStep',
      'runCollectionsStep',
    ]);
    expect(optionsOf('computeTaxAndIssue')).toMatchObject({
      taskQueue: CONNECTOR_TASK_QUEUE,
      scheduleToStartTimeout: '10 minutes',
      retry: { maximumAttempts: 3 },
    });
    expect(optionsOf('consumeUsagePage')).toMatchObject({
      taskQueue: PLATFORM_TASK_QUEUE,
      retry: { maximumAttempts: 5 },
    });
  });
  it('a tax step that timed out while running is not an absent worker', async () => {
    sdk.patched.mockReturnValue(true);
    sdk.answers.computeTaxAndIssue = () => {
      throw new sdk.ActivityFailure(new sdk.TimeoutFailure('START_TO_CLOSE'));
    };
    expect((await billingCycleWorkflow(input)).refusedCode).toBe('TAX_STEP_FAILED');
  });
  it('a cycle recorded without the marker schedules exactly what it did before', async () => {
    sdk.patched.mockReturnValue(false);
    sdk.answers.computeTaxAndIssue = () => 'refused';
    expect(await billingCycleWorkflow(input)).toMatchObject({
      refusedCode: 'INVOICE_ISSUANCE_REFUSED',
    });
    expect(steps()).toEqual([
      'consumeUsagePage',
      'runBillingSweep',
      'issueDraftInvoice',
      'computeTaxAndIssue',
    ]);
    expect(sdk.calls[0]!.input).toEqual(input);
    expect(optionsOf('computeTaxAndIssue')).toEqual({
      taskQueue: CONNECTOR_TASK_QUEUE,
      startToCloseTimeout: '2 minutes',
    });
  });
});
