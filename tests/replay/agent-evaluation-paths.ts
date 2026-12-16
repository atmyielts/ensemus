import type { AgentEvaluationOutcome } from '@ensemus/workflows/agent-schemas';

/** Every way an assistant's checks can go, by the name of the history that records it. */
export const AGENT_EVALUATION_HISTORIES: Readonly<
  Record<string, { result: AgentEvaluationOutcome; failedTries: number }>
> = {
  'agent-evaluation-passed': { result: 'passed', failedTries: 0 },
  'agent-evaluation-failed': { result: 'failed', failedTries: 0 },
  'agent-evaluation-stopped': { result: 'stopped', failedTries: 0 },
  'agent-evaluation-interrupted': { result: 'interrupted', failedTries: 1 },
  'agent-evaluation-lost': { result: 'lost', failedTries: 3 },
};
