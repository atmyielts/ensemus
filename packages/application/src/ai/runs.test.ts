// What a finished answer has to show before a run says "Finished" (ADR-041). Pure, so each rule is seen alone.
import { describe, expect, it } from 'vitest';
import { sourcesNamedIn, verdictFrom } from './runs';

const WORK = '6f1c2c6e-5555-4555-8555-555555555555';
const FILE = '6f1c2c6e-6666-4666-8666-666666666666';
const CHECKS = ['source_citation_check', 'organization_policy_check'];
const verdict = (change: Partial<Parameters<typeof verdictFrom>[0]>) =>
  verdictFrom({
    checks: CHECKS,
    answer: 'Generated brief',
    evidenceRows: 0,
    denials: 0,
    ...change,
  });

describe('sourcesNamedIn', () => {
  it('counts only sources the run really read', () => {
    const read = [{ id: WORK }, { id: FILE }];
    expect(sourcesNamedIn(`From work ${WORK.toUpperCase()}.`, read)).toBe(1);
    expect(sourcesNamedIn(`From ${WORK} and ${FILE}.`, read)).toBe(2);
    expect(sourcesNamedIn(`From ${FILE}.`, [{ id: WORK }])).toBe(0);
    expect(sourcesNamedIn('From the work.', read)).toBe(0);
  });
});

describe('verdictFrom', () => {
  it('finishes a text answer that names a source, or left a file that lists one', () => {
    expect(verdict({ namedSources: 1 })).toBe('completed');
    expect(verdict({ evidenceRows: 1 })).toBe('completed');
  });

  it('does not finish one with no source, no answer, a refusal, or a check nobody can make', () => {
    expect(verdict({})).toBe('outcome_unverified');
    expect(verdict({ namedSources: 1, answer: null })).toBe('outcome_unverified');
    expect(verdict({ namedSources: 1, answer: '' })).toBe('outcome_unverified');
    expect(verdict({ namedSources: 1, denials: 1 })).toBe('outcome_unverified');
    expect(verdict({ namedSources: 1, checks: null })).toBe('outcome_unverified');
    expect(verdict({ namedSources: 1, checks: [...CHECKS, 'made_up_check'] })).toBe(
      'outcome_unverified',
    );
  });

  it('still wants JSON from a version that asks for it', () => {
    expect(verdict({ checks: ['schema_check'] })).toBe('outcome_unverified');
    expect(verdict({ checks: ['schema_check'], answer: '{"summary":"x"}' })).toBe('completed');
  });
});
