// Writes the replay histories of an assistant's checks (AGENT-16). Needs a Temporal from compose.capture.yaml,
// and skips otherwise:
//   ENSEMUS_CAPTURE_REPLAY=1 pnpm exec vitest run --project replay tests/replay/capture-agent-evaluation.test.ts
// It only adds files. Commit what it writes, and tests/replay/replay.test.ts replays them from then on.
import { ApplicationFailure } from '@temporalio/common';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { AgentEvaluationOutcome } from '@ensemus/workflows/agent-schemas';
import { AGENT_TASK_QUEUE } from '@ensemus/workflows/constants';
import { AGENT_EVALUATION_HISTORIES } from './agent-evaluation-paths';
import { capturing, withCaptureWorkers } from './capture-support';

/** Synthetic IDs, and nothing else, as with every payload in the corpus. */
const input = {
  organizationId: '6f1c2c6e-1111-4111-8111-111111111111',
  evaluationId: '6f1c2c6e-3333-4333-8333-333333333333',
};

describe.skipIf(!capturing)('capture an assistant’s checks', () => {
  it('records each path through the workflow', async () => {
    let answer: (attempt: number) => Promise<AgentEvaluationOutcome> = async () => 'passed';
    let attempts = 0;
    await withCaptureWorkers(
      {
        activities: {
          runAgentEvaluation: () => {
            attempts += 1;
            return answer(attempts);
          },
        },
        // The first takes the workflow. The second is the name the workflow sends its Activity to.
        queues: [`replay-${randomUUID()}`, AGENT_TASK_QUEUE],
      },
      async (run) => {
        for (const [name, path] of Object.entries(AGENT_EVALUATION_HISTORIES)) {
          attempts = 0;
          answer = async (attempt) => {
            // A worker lost half-way looks like this to the workflow: one failed try, and then the next one
            // finds the check already taken up.
            if (attempt <= path.failedTries)
              throw ApplicationFailure.retryable('Worker gone', 'TEST_FAILURE');
            return path.result;
          };
          await run.record(name, {
            workflowType: 'agentEvaluationWorkflow',
            args: [input],
            afterStart: async (handle) => {
              await expect(handle.result()).resolves.toBe(path.result);
            },
          });
        }
      },
    );
  }, 180_000);
});
