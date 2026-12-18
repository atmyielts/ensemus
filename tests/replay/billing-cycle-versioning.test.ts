// A billing cycle can be running while the worker is upgraded, and one could wait for days before
// `billing-cycle-isolate-v1`. No history from then was captured, so these are built here, event by event,
// in the shape Temporal writes, with what the cycle scheduled then and no patch marker. Needs no server.
import { randomUUID } from 'node:crypto';
import { defaultPayloadConverter } from '@temporalio/common';
import { Worker } from '@temporalio/worker';
import { AesGcmPayloadCodec } from '@ensemus/workflows/codec';
import { describe, expect, it } from 'vitest';
import { FAILURE_CONVERTER, REPLAY_KEY, WORKFLOWS } from './corpus';

const PLATFORM = 'ensemus-platform';
const CONNECTORS = 'ensemus-connectors';
const organizationId = randomUUID();
const invoiceId = randomUUID();
/** One Activity the cycle scheduled. Without a result it is still running, or waiting for a worker. */
type Step = { name: string; queue: string; input: object; result?: unknown };

const codec = new AesGcmPayloadCodec(REPLAY_KEY);
async function payloads(value: unknown) {
  const sealed = await codec.encode([defaultPayloadConverter.toPayload(value)!]);
  return {
    payloads: sealed.map((payload) => ({
      metadata: Object.fromEntries(
        Object.entries(payload.metadata ?? {}).map(([key, bytes]) => [
          key,
          Buffer.from(bytes).toString('base64'),
        ]),
      ),
      data: Buffer.from(payload.data!).toString('base64'),
    })),
  };
}

/** The cycle's history so far, finished with `result` when there is one. */
async function historyOf(steps: readonly Step[], result?: unknown) {
  const events: object[] = [];
  const add = (type: string, attributes: string, value: object) => {
    const eventId = String(events.length + 1);
    events.push({
      eventId,
      eventTime: new Date(Date.UTC(2026, 10, 6) + events.length * 1000).toISOString(),
      eventType: `EVENT_TYPE_${type}`,
      [`${attributes}EventAttributes`]: value,
    });
    return eventId;
  };
  const queue = (name: string) => ({ name, kind: 'TASK_QUEUE_KIND_NORMAL' });
  const workflowTask = () => {
    const scheduledEventId = add('WORKFLOW_TASK_SCHEDULED', 'workflowTaskScheduled', {
      taskQueue: queue(PLATFORM),
      startToCloseTimeout: '10s',
      attempt: 1,
    });
    const startedEventId = add('WORKFLOW_TASK_STARTED', 'workflowTaskStarted', {
      scheduledEventId,
    });
    return add('WORKFLOW_TASK_COMPLETED', 'workflowTaskCompleted', {
      scheduledEventId,
      startedEventId,
      sdkMetadata: { coreUsedFlags: [1, 2, 3, 4] },
    });
  };
  add('WORKFLOW_EXECUTION_STARTED', 'workflowExecutionStarted', {
    workflowType: { name: 'billingCycleWorkflow' },
    taskQueue: queue(PLATFORM),
    input: await payloads({ organizationId }),
    workflowTaskTimeout: '10s',
    originalExecutionRunId: randomUUID(),
    firstExecutionRunId: randomUUID(),
    attempt: 1,
    workflowId: `replay-billing-cycle-${organizationId}`,
  });
  let workflowTaskCompletedEventId = workflowTask();
  for (const [index, step] of steps.entries()) {
    const scheduledEventId = add('ACTIVITY_TASK_SCHEDULED', 'activityTaskScheduled', {
      activityId: String(index + 1),
      activityType: { name: step.name },
      taskQueue: queue(step.queue),
      input: await payloads(step.input),
      startToCloseTimeout: '120s',
      workflowTaskCompletedEventId,
    });
    if (step.result === undefined) return { events };
    const startedEventId = add('ACTIVITY_TASK_STARTED', 'activityTaskStarted', {
      scheduledEventId,
      attempt: 1,
    });
    add('ACTIVITY_TASK_COMPLETED', 'activityTaskCompleted', {
      scheduledEventId,
      startedEventId,
      result: await payloads(step.result),
    });
    workflowTaskCompletedEventId = workflowTask();
  }
  add('WORKFLOW_EXECUTION_COMPLETED', 'workflowExecutionCompleted', {
    result: await payloads(result),
    workflowTaskCompletedEventId,
  });
  return { events };
}

const replay = (history: object) =>
  Worker.runReplayHistory(
    {
      workflowsPath: WORKFLOWS,
      failureConverterPath: FAILURE_CONVERTER,
      dataConverter: { payloadCodecs: [codec], failureConverterPath: FAILURE_CONVERTER },
    } as Parameters<typeof Worker.runReplayHistory>[0],
    history,
  );

const usage: Step = {
  name: 'consumeUsagePage',
  queue: PLATFORM,
  input: { organizationId },
  result: { entries: 1, exhausted: false, more: false },
};
const sweep = (refusedCode: string | null): Step => ({
  name: 'runBillingSweep',
  queue: PLATFORM,
  input: { organizationId },
  result: { closedPeriods: 0, draftIds: refusedCode ? [] : [invoiceId], refusedCode },
});
const draft: Step = {
  name: 'issueDraftInvoice',
  queue: PLATFORM,
  input: { organizationId, invoiceId },
  result: 'needs_tax_port',
};
const tax: Step = {
  name: 'computeTaxAndIssue',
  queue: CONNECTORS,
  input: { organizationId, invoiceId },
};

describe('a billing cycle started before billing-cycle-isolate-v1 replays as it ran', () => {
  it('while its usage step is still being retried', async () => {
    await expect(
      replay(await historyOf([{ ...usage, result: undefined }])),
    ).resolves.toBeUndefined();
  });
  it('while it waits for a connector worker that is not there', async () => {
    await expect(
      replay(await historyOf([usage, sweep(null), draft, tax])),
    ).resolves.toBeUndefined();
  });
  it('when a refused period ended it', async () => {
    const refusedCode = 'TAX_TREATMENT_MISSING';
    await expect(
      replay(
        await historyOf([usage, sweep(refusedCode)], {
          closedPeriods: 0,
          issued: 0,
          stepsTaken: 0,
          refusedCode,
        }),
      ),
    ).resolves.toBeUndefined();
  });
  it('when a refused draft ended it', async () => {
    await expect(
      replay(
        await historyOf([usage, sweep(null), draft, { ...tax, result: 'refused' }], {
          closedPeriods: 0,
          issued: 0,
          stepsTaken: 0,
          refusedCode: 'INVOICE_ISSUANCE_REFUSED',
        }),
      ),
    ).resolves.toBeUndefined();
  });
  it('and a history the cycle never produced is refused, so the checks above mean something', async () => {
    await expect(replay(await historyOf([usage, usage, sweep(null)]))).rejects.toThrow();
  });
});
