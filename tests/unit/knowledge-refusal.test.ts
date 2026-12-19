import { KNOWLEDGE_CODES } from '@ensemus/domain/knowledge';
import { describe, expect, it } from 'vitest';
import { knowledgeRefusalWords } from '../../apps/web/src/lib/knowledge-refusal';

describe('why a model did not take a knowledge question', () => {
  it('says the plan has no such model, and never that a budget ran out', () => {
    expect(KNOWLEDGE_CODES).toContain('MODEL_NOT_ON_PLAN');
    expect(knowledgeRefusalWords('MODEL_NOT_ON_PLAN')).toBe(
      'This model isn’t available on your plan yet. Add your own model to use it.',
    );
    expect(knowledgeRefusalWords('BUDGET_EXHAUSTED')).toMatch(/budget/);
  });

  it('leaves every other reason to the page, and shows no code', () => {
    for (const code of [null, undefined, 'EGRESS_DENIED', 'SOMETHING_NEW'])
      expect(knowledgeRefusalWords(code)).toBeNull();
  });
});
