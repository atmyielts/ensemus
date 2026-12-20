// The checks an assistant passes before it is published (AGENT-16). Runs on AGENT_TASK_QUEUE, in agent-worker
// only: the one process with a model key, the agent role and the signing key. No transaction stays open across
// a model call. Only IDs come in and one word goes out, so nothing a model said can reach Temporal.
import {
  claimAgentEvaluation,
  recordAgentEvaluation,
  type ClaimedEvaluation,
} from '@ensemus/application/ai-agent-evaluation-store';
import {
  reportCoversSkills,
  signWorkerReport,
  type EvaluationSigner,
} from '@ensemus/application/ai-evaluation-attestation';
import type { CheckResult } from '@ensemus/agent-runtime/assistant-checks';
import type { AppDatabase } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { Context } from '@temporalio/activity';
import type { ActivityPulse } from './agent-activities';
import {
  agentEvaluationInputSchema,
  type AgentEvaluationInput,
  type AgentEvaluationOutcome,
} from './agent-schemas';

const log = createLogger('agent-worker');
const HEARTBEAT_EVERY_MS = 5_000;

/** The store, as a port, so what this does with each answer is tested without a database. */
export type EvaluationStore = {
  claim: (organizationId: string, evaluationId: string) => ReturnType<typeof claimAgentEvaluation>;
  record: (
    organizationId: string,
    evaluationId: string,
    result: Parameters<typeof recordAgentEvaluation>[3],
  ) => Promise<void>;
};

export const evaluationStoreOver = (database: AppDatabase): EvaluationStore => ({
  claim: (organizationId, evaluationId) =>
    claimAgentEvaluation(database, createServiceContext(organizationId), evaluationId),
  record: (organizationId, evaluationId, result) =>
    recordAgentEvaluation(database, createServiceContext(organizationId), evaluationId, result),
});

export type AgentEvaluationDeps = {
  store: EvaluationStore;
  /** Null when this installation was never given a signing key. Then nothing is sent and nothing is paid for. */
  signer: EvaluationSigner | null;
  /** Runs the checks for one claimed request. Bound by trusted composition to the real gateway. */
  evaluate: (
    organizationId: string,
    claim: ClaimedEvaluation,
    signal: AbortSignal,
  ) => Promise<CheckResult>;
  /** Aborts a call already on its way out when a switch is engaged. Each turn also reads the switch itself. */
  watchHalt?: <T>(
    organizationId: string,
    evaluationId: string,
    use: (signal: AbortSignal) => Promise<T>,
  ) => Promise<T>;
  pulse?: () => ActivityPulse;
};

export interface AgentEvaluationActivities {
  runAgentEvaluation(input: AgentEvaluationInput): Promise<AgentEvaluationOutcome>;
}

const temporalPulse = (): ActivityPulse => {
  const current = Context.current();
  return { heartbeat: () => current.heartbeat(), signal: current.cancellationSignal };
};

export function createAgentEvaluationActivities(
  deps: AgentEvaluationDeps,
): AgentEvaluationActivities {
  return {
    async runAgentEvaluation(input) {
      const { organizationId, evaluationId } = agentEvaluationInputSchema.parse(input);
      const claimed = await deps.store.claim(organizationId, evaluationId);
      if (claimed.kind !== 'run') return claimed.kind;
      const { signer } = deps;
      const stop = async (stopCode: string) => {
        await deps.store.record(organizationId, evaluationId, { stopCode });
        return 'stopped' as const;
      };
      if (!signer) return stop('CHECK_NOT_SET_UP');

      const { heartbeat, signal: cancelled } = (deps.pulse ?? temporalPulse)();
      heartbeat();
      const beat = setInterval(heartbeat, HEARTBEAT_EVERY_MS);
      let result: CheckResult;
      try {
        const { claim } = claimed;
        const run = async (halted: AbortSignal | null): Promise<CheckResult> => {
          const signal = halted ? AbortSignal.any([cancelled, halted]) : cancelled;
          const answer = await deps.evaluate(organizationId, claim, signal);
          return answer.kind === 'stopped' && halted?.aborted
            ? { kind: 'stopped', code: 'CHECK_HALTED' }
            : answer;
        };
        result = deps.watchHalt
          ? await deps.watchHalt(organizationId, evaluationId, run)
          : await run(null);
      } catch (error) {
        // A bug or a database that went away. It may have cost something, so it is closed and not repeated.
        log.error('agent_evaluation.failed', { errorCode: errorCode(error) });
        return stop('CHECK_FAILED_TO_FINISH');
      } finally {
        clearInterval(beat);
      }
      if (result.kind === 'stopped') return stop(result.code);
      // The report is about exactly what was claimed, or it is not signed.
      const { report } = result;
      if (
        report.organization_id !== organizationId ||
        report.evaluation_id !== evaluationId ||
        report.agent_draft_id !== claimed.claim.agentDraftId ||
        report.spec_sha256 !== claimed.claim.specSha256 ||
        !reportCoversSkills(report, claimed.claim.spec.skills ?? [])
      )
        return stop('CHECK_FAILED_TO_FINISH');
      await deps.store.record(organizationId, evaluationId, {
        attestation: signWorkerReport(report, signer),
      });
      return report.passed ? 'passed' : 'failed';
    },
  };
}
