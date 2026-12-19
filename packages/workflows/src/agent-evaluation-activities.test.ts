// AGENT-16, SEC-007: what the agent worker does with one check. The store and the evaluation are doubles, so a
// test says exactly what each answered; the SQL behind them is tests/integration/agent-evaluations.test.ts.
import { describe, expect, it, vi } from 'vitest';
import {
  evaluationTrust,
  publicKeyOf,
  verifyWorkerReport,
} from '@ensemus/application/ai-evaluation-attestation';
import type { ClaimedEvaluation } from '@ensemus/application/ai-agent-evaluation-store';
import type { CheckResult } from '@ensemus/agent-runtime/assistant-checks';
import {
  reportV3,
  TEST_SIGNER,
} from '../../application/src/ai/evaluation-attestation.test-support';
import {
  createAgentEvaluationActivities,
  type AgentEvaluationDeps,
} from './agent-evaluation-activities';

const report = reportV3('a'.repeat(64), 'default');
const input = { organizationId: report.organization_id, evaluationId: report.evaluation_id };
const claim = {
  evaluationId: report.evaluation_id,
  agentDraftId: report.agent_draft_id,
  specSha256: report.spec_sha256,
  spec: {},
} as ClaimedEvaluation;

function world(overrides: Partial<AgentEvaluationDeps> = {}) {
  const recorded: unknown[] = [];
  const evaluate = vi.fn(async (): Promise<CheckResult> => ({ kind: 'report', report }));
  const heartbeat = vi.fn();
  const { runAgentEvaluation } = createAgentEvaluationActivities({
    store: {
      claim: async () => ({ kind: 'run', claim }),
      record: async (_organization, _evaluation, result) => {
        recorded.push(result);
      },
    },
    signer: TEST_SIGNER,
    evaluate,
    pulse: () => ({ heartbeat, signal: new AbortController().signal }),
    ...overrides,
  });
  return { run: () => runAgentEvaluation(input), recorded, evaluate, heartbeat };
}

describe('runAgentEvaluation', () => {
  it('signs a verdict with the worker’s key and stores it, and answers one word', async () => {
    const { run, recorded, heartbeat } = world();
    await expect(run()).resolves.toBe('passed');
    expect(heartbeat).toHaveBeenCalled();
    const trust = evaluationTrust({
      publicKeys: [{ keyId: TEST_SIGNER.keyId, publicKey: publicKeyOf(TEST_SIGNER) }],
      maxAgeHours: 1,
    });
    const [{ attestation }] = recorded as [{ attestation: unknown }];
    expect(
      verifyWorkerReport(attestation, trust, new Date(), {
        organizationId: input.organizationId,
        evaluationId: input.evaluationId,
        agentDraftId: claim.agentDraftId,
      }),
    ).toEqual(report);
  });

  it('keeps a failing verdict too, signed, so a person can see what failed', async () => {
    const failing = { ...report, passed: false };
    const { run, recorded } = world({
      evaluate: async () => ({ kind: 'report', report: failing }),
    });
    await expect(run()).resolves.toBe('failed');
    expect(recorded).toEqual([expect.objectContaining({ attestation: expect.anything() })]);
  });

  it.each(['finished', 'interrupted', 'refused'] as const)(
    'calls no model when the claim answers %s, as it does after a restart half-way',
    async (kind) => {
      const { run, recorded, evaluate } = world({
        store: { claim: async () => ({ kind }), record: async () => undefined },
      });
      await expect(run()).resolves.toBe(kind);
      expect(evaluate).not.toHaveBeenCalled();
      expect(recorded).toEqual([]);
    },
  );

  it('spends nothing on an installation that cannot sign', async () => {
    const { run, recorded, evaluate } = world({ signer: null });
    await expect(run()).resolves.toBe('stopped');
    expect(evaluate).not.toHaveBeenCalled();
    expect(recorded).toEqual([{ stopCode: 'CHECK_NOT_SET_UP' }]);
  });

  it('says it was the kill switch when a switch ended the call', async () => {
    const { run, recorded } = world({
      watchHalt: (_organization, _evaluation, use) => use(AbortSignal.abort()),
      evaluate: async (_organization, _claim, signal) => {
        expect(signal.aborted).toBe(true);
        return { kind: 'stopped', code: 'CHECK_STOPPED' };
      },
    });
    await expect(run()).resolves.toBe('stopped');
    expect(recorded).toEqual([{ stopCode: 'CHECK_HALTED' }]);
  });

  it('closes a check that broke, and does not throw so that it is paid for again', async () => {
    const { run, recorded } = world({
      evaluate: async () => {
        throw new Error('a provider said something private');
      },
    });
    await expect(run()).resolves.toBe('stopped');
    expect(recorded).toEqual([{ stopCode: 'CHECK_FAILED_TO_FINISH' }]);
  });

  it.each([
    ['organization', { organization_id: '99999999-9999-4999-8999-999999999999' }],
    ['draft', { agent_draft_id: '99999999-9999-4999-8999-999999999999' }],
    ['check', { evaluation_id: '99999999-9999-4999-8999-999999999999' }],
    ['definition', { spec_sha256: 'b'.repeat(64) }],
  ])('never signs a report about another %s', async (_name, change) => {
    const { run, recorded } = world({
      evaluate: async () => ({ kind: 'report', report: { ...report, ...change } }),
    });
    await expect(run()).resolves.toBe('stopped');
    expect(recorded).toEqual([{ stopCode: 'CHECK_FAILED_TO_FINISH' }]);
  });

  it('never signs a report that leaves out a skill the definition follows', async () => {
    const skill = { version_id: '66666666-6666-4666-8666-666666666666', digest: 'd'.repeat(64) };
    const withSkill = { ...claim, spec: { skills: [skill.version_id] } } as ClaimedEvaluation;
    const answers = async (made: typeof report) => {
      const recorded: unknown[] = [];
      const { run } = world({
        store: {
          claim: async () => ({ kind: 'run', claim: withSkill }),
          record: async (_organization, _evaluation, result) => {
            recorded.push(result);
          },
        },
        evaluate: async () => ({ kind: 'report', report: made }),
      });
      return { said: await run(), recorded };
    };
    expect(await answers(report)).toEqual({
      said: 'stopped',
      recorded: [{ stopCode: 'CHECK_FAILED_TO_FINISH' }],
    });
    expect((await answers({ ...report, skills: [skill] })).said).toBe('passed');
  });
});
