// AGENT-16: the workflow of an assistant's checks, with the SDK's proxy stood in for. Its real histories come
// from a Temporal server (tests/replay/capture-agent-evaluation.test.ts) and replay in replay.test.ts.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { AGENT_SCHEDULE_TO_START, AGENT_TASK_QUEUE } from './constants';

const sdk = vi.hoisted(() => {
  class ActivityFailure extends Error {}
  return {
    ActivityFailure,
    options: undefined as unknown,
    runAgentEvaluation: vi.fn(),
  };
});

vi.mock('@temporalio/workflow', () => ({
  ActivityFailure: sdk.ActivityFailure,
  proxyActivities: (options: unknown) => {
    sdk.options = options;
    return { runAgentEvaluation: sdk.runAgentEvaluation };
  },
}));

const { agentEvaluationWorkflow } = await import('./agent-evaluation');
const input = { organizationId: randomUUID(), evaluationId: randomUUID() };

describe('agentEvaluationWorkflow', () => {
  it('runs on the agent queue, and says so if nothing is there to pick it up', () => {
    expect(sdk.options).toMatchObject({
      taskQueue: AGENT_TASK_QUEUE,
      scheduleToStartTimeout: AGENT_SCHEDULE_TO_START,
      // How a worker that died half-way is noticed, so the next try can close the check.
      heartbeatTimeout: '30 seconds',
    });
  });

  it.each(['passed', 'failed', 'stopped', 'interrupted', 'finished', 'refused'] as const)(
    'hands back %s',
    async (outcome) => {
      sdk.runAgentEvaluation.mockResolvedValueOnce(outcome);
      await expect(agentEvaluationWorkflow(input)).resolves.toBe(outcome);
      expect(sdk.runAgentEvaluation).toHaveBeenLastCalledWith(input);
    },
  );

  it('answers lost when no agent worker ever finished it', async () => {
    sdk.runAgentEvaluation.mockRejectedValueOnce(new sdk.ActivityFailure('no worker'));
    await expect(agentEvaluationWorkflow(input)).resolves.toBe('lost');
  });

  it('does not hide anything else, such as a cancellation', async () => {
    sdk.runAgentEvaluation.mockRejectedValueOnce(new Error('cancelled'));
    await expect(agentEvaluationWorkflow(input)).rejects.toThrow('cancelled');
  });

  it('imports only what workflow code may', () => {
    const source = readFileSync(
      fileURLToPath(new URL('./agent-evaluation.ts', import.meta.url)),
      'utf8',
    );
    const values = [...source.matchAll(/^import (?!type )[^;]*? from '([^']+)'/gm)].map(
      (match) => match[1],
    );
    expect(values.sort()).toEqual(['./constants', '@temporalio/workflow']);
  });
});
