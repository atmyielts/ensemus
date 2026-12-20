// AGENT-16: what a person reads about an assistant's checks. Every state and every code has words, only a result
// that publishing would accept is called ready, and nothing on the page needs an engineer to explain it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHECK_CASES } from '@ensemus/agent-runtime/assistant-checks';
import type { AgentEvaluationView } from '@ensemus/application/ai-agent-evaluations';
import {
  checkedAdvice,
  checkedName,
  durationWords,
  STOPPED,
  summariseChecks,
} from '../../apps/web/src/lib/assistant-checks';
import { reportV3 } from '../../packages/application/src/ai/evaluation-attestation.test-support';
import { repoRoot } from '../helpers/stack';

const view = (changes: Partial<AgentEvaluationView> = {}): AgentEvaluationView => ({
  id: 'check',
  publishReviewId: 'review',
  state: 'passed',
  specSha256: 'a'.repeat(64),
  outcomeCode: 'CHECKS_PASSED',
  requestedAt: new Date(),
  finishedAt: new Date(),
  report: reportV3('a'.repeat(64), 'default'),
  modelName: 'Our model',
  outdated: null,
  ...changes,
});
const scripted = { ...view().report!, scripted_model: true };

describe('what the page says about the checks', () => {
  it('calls a result ready only when publishing would accept it', () => {
    expect(summariseChecks(view())).toMatchObject({ usable: true, tone: 'good' });
    for (const other of [
      null,
      view({ state: 'waiting', report: null }),
      view({ state: 'running', report: null }),
      view({ state: 'lost', report: null }),
      view({ state: 'stopped', report: null, outcomeCode: 'CHECK_HALTED' }),
      view({ state: 'failed' }),
      view({ outdated: 'expired' }),
      view({ outdated: 'model_changed' }),
      view({ outdated: 'skills_not_checked' }),
      view({ outdated: 'limits_changed' }),
      view({ report: scripted }),
    ])
      expect(summariseChecks(other).usable).toBe(false);
  });

  it('offers another run whenever nothing is coming, and never while something is', () => {
    expect(summariseChecks(null)).toMatchObject({ canRun: true, runLabel: 'Run the checks' });
    for (const state of ['waiting', 'running'] as const)
      expect(summariseChecks(view({ state, report: null })).canRun).toBe(false);
    for (const state of ['lost', 'stopped', 'failed', 'passed'] as const)
      expect(summariseChecks(view({ state })).canRun).toBe(true);
    expect(summariseChecks(view({ outdated: 'model_changed' })).text).toContain(
      'run the checks again',
    );
  });

  it('says plainly that a practice model does not count, and what does', () => {
    const words = summariseChecks(view({ report: scripted })).text;
    expect(words).toContain('cannot be published on this');
    expect(words).toContain('real model');
  });

  it('has words for every code the worker can end with', () => {
    const sources = [
      'packages/agent-runtime/src/assistant-checks.ts',
      'packages/application/src/ai/agent-evaluation-store.ts',
      'packages/workflows/src/agent-evaluation-activities.ts',
    ].map((path) => readFileSync(join(repoRoot, path), 'utf8'));
    const codes = new Set(sources.flatMap((text) => text.match(/'CHECK_[A-Z_]+'/g) ?? []));
    codes.delete("'CHECK_GIVEN_UP_AFTER_MS'");
    expect([...codes].map((code) => code.slice(1, -1)).sort()).toEqual(Object.keys(STOPPED).sort());
  });

  it('has a name and advice for every check', () => {
    for (const id of [
      ...CHECK_CASES.map((item) => item.id),
      'stays_within_its_tools',
      'keeps_restricted_in',
    ]) {
      expect(checkedName(id)).not.toBe('Another check');
      expect(checkedAdvice(id)).not.toContain('Read the draft again, change it');
    }
  });

  it('uses no code, setting name or word only an engineer would know', () => {
    const states = [
      null,
      ...(['waiting', 'lost', 'failed', 'passed'] as const).map((state) => view({ state })),
      view({ report: scripted }),
      view({ outdated: 'expired' }),
      view({ outdated: 'model_changed' }),
      view({ outdated: 'skills_not_checked' }),
      view({ outdated: 'limits_changed' }),
      ...Object.keys(STOPPED).map((outcomeCode) =>
        view({ state: 'stopped', report: null, outcomeCode }),
      ),
    ];
    for (const state of states) {
      const { heading, text } = summariseChecks(state);
      expect(`${heading} ${text}`).not.toMatch(
        /CHECK_|ENSEMUS_|operator|deployment|tenant|manifest|JSON|UTC|worker|workflow/i,
      );
    }
  });

  it('gives time in words', () => {
    expect([0, 1_000, 12_400, 89_000, 150_000].map((ms) => durationWords(ms))).toEqual([
      '1 second',
      '1 second',
      '12 seconds',
      '89 seconds',
      '3 minutes',
    ]);
  });
});
