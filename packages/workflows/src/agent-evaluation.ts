// An assistant's checks (AGENT-16). Deterministic workflow code: only @temporalio/workflow, constants and types
// may be imported here. Its shape is in the replay corpus, so changing the order of anything below needs
// `patched`. It is a workflow type of its own, so no history recorded before it can be affected.
import { ActivityFailure, proxyActivities } from '@temporalio/workflow';
import type { AgentEvaluationActivities } from './agent-evaluation-activities';
import type { AgentEvaluationInput, AgentEvaluationOutcome } from './agent-schemas';
import { AGENT_SCHEDULE_TO_START, AGENT_TASK_QUEUE } from './constants';

// On the queue of the one process that can open a model key and sign a report. It may be tried again because
// the Activity takes a check up once: a second try after a lost worker finds that, closes the check as
// interrupted and sends nothing. A missed heartbeat is how a lost worker is noticed within a minute.
const { runAgentEvaluation } = proxyActivities<AgentEvaluationActivities>({
  taskQueue: AGENT_TASK_QUEUE,
  scheduleToStartTimeout: AGENT_SCHEDULE_TO_START,
  startToCloseTimeout: '15 minutes',
  heartbeatTimeout: '30 seconds',
  retry: { maximumAttempts: 3, initialInterval: '5 seconds' },
});

/**
 * Runs one check and answers how it ended. Only the agent role can write a result, so when no agent worker
 * takes this up nothing is written: the answer is `lost`, and the page says so and offers another.
 */
export async function agentEvaluationWorkflow(
  input: AgentEvaluationInput,
): Promise<AgentEvaluationOutcome> {
  try {
    return await runAgentEvaluation(input);
  } catch (error) {
    if (error instanceof ActivityFailure) return 'lost';
    throw error;
  }
}
