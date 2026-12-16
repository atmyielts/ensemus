// AGENT-16, threat SEC-007. The keys and the signing side. What publish refuses is in agents.test.ts.
import { generateKeyPairSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  agentSpecSha256,
  evaluationReportProblems,
  evaluationSigner,
  evaluationTrust,
  publicKeyOf,
  signEvaluationReport,
  signWorkerReport,
  verifyEvaluationAttestation,
  verifyWorkerReport,
} from './evaluation-attestation';
import type { EvaluationReportV3 } from '@ensemus/contracts/ai';
import { assertEvaluatedModelIsCurrent } from './agent-evaluations';
import { preparePublication } from './agents';
import { NO_POLICY_AGENT_LIMITS } from '@ensemus/policy/agent-spec-lint';
import { AppError } from '../errors';
import {
  generatedSigner,
  reportV2,
  reportV3,
  TEST_SIGNER,
  TEST_TRUST,
} from './evaluation-attestation.test-support';

const SPEC = 'a'.repeat(64);

describe('evaluationSigner', () => {
  it('takes only an Ed25519 key, so a signature can only mean one thing', () => {
    const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const pem = privateKey.export({ format: 'pem', type: 'pkcs8' }).toString();
    expect(() => evaluationSigner({ keyId: 'ci', privateKeyPem: pem })).toThrow(
      'EVALUATION_SIGNER_NOT_ED25519',
    );
  });

  it('refuses a key id that publish could never look up', () => {
    const { privateKey } = generateKeyPairSync('ed25519');
    const pem = privateKey.export({ format: 'pem', type: 'pkcs8' }).toString();
    expect(() => evaluationSigner({ keyId: 'Not An Id', privateKeyPem: pem })).toThrow(
      'EVALUATION_SIGNER_INVALID_KEY_ID',
    );
  });
});

describe('evaluationTrust', () => {
  it('turns the public key an operator copies from a signer into one that verifies it', () => {
    const trust = evaluationTrust({
      publicKeys: [{ keyId: TEST_SIGNER.keyId, publicKey: publicKeyOf(TEST_SIGNER) }],
      maxAgeHours: 1,
    });
    const signed = signEvaluationReport(reportV2(SPEC, 'p'), TEST_SIGNER);
    expect(verifyEvaluationAttestation(signed, trust, new Date())).toEqual(signed.report);
  });

  it.each([
    ['a duplicated id', [TEST_SIGNER.keyId, TEST_SIGNER.keyId]],
    ['a malformed id', ['Bad Id']],
  ])('refuses %s', (_label, ids) => {
    const publicKeys = ids.map((keyId) => ({ keyId, publicKey: publicKeyOf(TEST_SIGNER) }));
    expect(() => evaluationTrust({ publicKeys, maxAgeHours: 1 })).toThrow(
      'EVALUATION_TRUST_INVALID_KEY',
    );
  });

  it('refuses a max age that would accept nothing or anything', () => {
    for (const maxAgeHours of [0, -1, 1.5, Number.NaN]) {
      expect(() => evaluationTrust({ publicKeys: [], maxAgeHours })).toThrow(
        'EVALUATION_TRUST_INVALID_MAX_AGE',
      );
    }
  });
});

describe('signEvaluationReport', () => {
  it('will not sign a report that does not agree with itself', () => {
    const inconsistent = reportV2(SPEC, 'p', { cost_micros: 999 });
    expect(evaluationReportProblems(inconsistent)).toEqual(['COST_MISMATCH']);
    expect(() => signEvaluationReport(inconsistent, TEST_SIGNER)).toThrow(
      'EVALUATION_REPORT_INCONSISTENT:COST_MISMATCH',
    );
  });

  it('gives the same signature for the same report, so evidence can be regenerated and compared', () => {
    const report = reportV2(SPEC, 'p');
    expect(signEvaluationReport(report, TEST_SIGNER)).toEqual(
      signEvaluationReport(structuredClone(report), TEST_SIGNER),
    );
  });

  it('verifies whatever order the report keys arrive in', () => {
    const signed = signEvaluationReport(reportV2(SPEC, 'p'), TEST_SIGNER);
    const reordered = {
      signature: signed.signature,
      report: Object.fromEntries(Object.entries(signed.report).reverse()),
    };
    expect(verifyEvaluationAttestation(reordered, TEST_TRUST, new Date()).spec_sha256).toBe(SPEC);
  });
});

describe('a report this installation’s own worker stored', () => {
  const report = reportV3(SPEC, 'p');
  const binding = {
    organizationId: report.organization_id,
    evaluationId: report.evaluation_id,
    agentDraftId: report.agent_draft_id,
  };
  const OTHER = '99999999-9999-4999-8999-999999999999';
  const refusal = (attempt: () => unknown) => {
    try {
      attempt();
    } catch (error) {
      if (error instanceof AppError) return error.code;
      throw error;
    }
    return 'accepted';
  };
  const check = (raw: unknown, changes: Partial<typeof binding> = {}, now = new Date()) =>
    refusal(() => verifyWorkerReport(raw, TEST_TRUST, now, { ...binding, ...changes }));

  it('is accepted for exactly the check, draft and organization it was made for', () => {
    expect(check(signWorkerReport(report, TEST_SIGNER))).toBe('accepted');
  });

  it.each([
    ['another organization', { organizationId: OTHER }],
    ['another draft', { agentDraftId: OTHER }],
    ['another check', { evaluationId: OTHER }],
  ])('is refused for %s, genuine as it is', (_name, changes) => {
    expect(check(signWorkerReport(report, TEST_SIGNER), changes)).toBe(
      'AGENT_EVALUATION_UNVERIFIED',
    );
  });

  it.each<[string, Partial<EvaluationReportV3>]>([
    ['the definition', { spec_sha256: 'b'.repeat(64) }],
    ['the result', { passed: true }],
    ['the expiry', { expires_at: new Date(Date.now() + 9e9).toISOString() }],
    ['whether a model answered', { scripted_model: false }],
    ['the organization', { organization_id: OTHER }],
  ])('is refused when %s was altered after signing', (_name, change) => {
    const signed = signWorkerReport(
      reportV3(SPEC, 'p', { passed: false, scripted_model: true }),
      TEST_SIGNER,
    );
    const altered = { ...signed, report: { ...signed.report, ...change } };
    expect(
      check(altered, change.organization_id ? { organizationId: change.organization_id } : {}),
    ).toBe('AGENT_EVALUATION_UNVERIFIED');
  });

  it('is refused under a key nobody trusts, even one with the worker’s own name', () => {
    expect(check(signWorkerReport(report, generatedSigner(TEST_SIGNER.keyId)))).toBe(
      'AGENT_EVALUATION_UNVERIFIED',
    );
  });

  it('is refused once it has expired, to the second', () => {
    const signed = signWorkerReport(report, TEST_SIGNER);
    const end = Date.parse(report.expires_at);
    expect(check(signed, {}, new Date(end - 1000))).toBe('accepted');
    expect(check(signed, {}, new Date(end))).toBe('AGENT_EVALUATION_STALE');
  });

  it('can never be pasted, and a pasted one can never be stored', () => {
    const stored = signWorkerReport(report, TEST_SIGNER);
    expect(refusal(() => verifyEvaluationAttestation(stored, TEST_TRUST, new Date()))).toBe(
      'AGENT_EVALUATION_UNVERIFIED',
    );
    expect(check(signEvaluationReport(reportV2(SPEC, 'p'), TEST_SIGNER))).toBe(
      'AGENT_EVALUATION_UNVERIFIED',
    );
    // Nor can one signature be moved onto the other shape.
    const { report: _report, ...rest } = signEvaluationReport(reportV2(SPEC, 'p'), TEST_SIGNER);
    expect(check({ report, ...rest })).toBe('AGENT_EVALUATION_UNVERIFIED');
  });

  it('is never signed when it names one model and was answered by another', () => {
    const mixed = reportV3(SPEC, 'p');
    const [first, ...others] = mixed.case_results;
    expect(() =>
      signWorkerReport(
        {
          ...mixed,
          case_results: [
            { ...first!, model: { ...first!.model!, model_id: 'another-model' } },
            ...others,
          ],
        },
        TEST_SIGNER,
      ),
    ).toThrow('MODEL_MISMATCH');
  });

  it.each([
    ['a new version of it', { version: 2, status: 'active' }],
    ['it turned off', { version: 1, status: 'disabled' }],
    ['no such model any more', undefined],
  ])('does not count with %s', (_name, profile) => {
    expect(refusal(() => assertEvaluatedModelIsCurrent(report, profile))).toBe(
      'AGENT_EVALUATION_MODEL_CHANGED',
    );
    expect(
      refusal(() => assertEvaluatedModelIsCurrent(report, { version: 1, status: 'active' })),
    ).toBe('accepted');
  });

  it('meets every rule a pasted report does once it is verified', () => {
    const spec = {
      api_version: 'ensemus.ai/v1',
      id: 'site-notes',
      version: 1,
      objective: 'Summarise weekly site notes.',
      instructions: 'Summarise.',
      model: { required_capabilities: ['text'], quality_tier: 'balanced', fallback: 'disabled' },
      context: { allowed_scopes: [], memory_write_policy: 'none' },
      tools: { allow: [] },
      execution: {
        max_model_turns: 4,
        max_tool_calls: 0,
        max_total_tokens: 1000,
        max_cost_usd: '1',
        timeout_seconds: 60,
        max_delegation_depth: 0,
      },
      output: { schema_ref: 'x', verification: [] },
      evaluation: { suite_ref: 'studio-simulation', min_pass_rate: 1 },
    };
    const hash = agentSpecSha256(spec);
    const prepare = (changes: Partial<EvaluationReportV3> = {}, specHash = hash) =>
      refusal(() =>
        preparePublication(
          {
            spec,
            policyVersion: 'p',
            storedReport: reportV3(specHash, 'p', { suite_ref: 'studio-simulation', ...changes }),
          },
          NO_POLICY_AGENT_LIMITS,
          'p',
          { trust: TEST_TRUST, now: new Date() },
        ),
      );
    expect(prepare()).toBe('accepted');
    expect(prepare({}, SPEC)).toBe('AGENT_EVALUATION_REQUIRED');
    expect(prepare({ policy_version: 'older' })).toBe('AGENT_EVALUATION_REQUIRED');
    expect(prepare({ passed: false })).toBe('AGENT_EVALUATION_REQUIRED');
    expect(prepare({ scripted_model: true })).toBe('AGENT_EVALUATION_SCRIPTED');
  });
});
