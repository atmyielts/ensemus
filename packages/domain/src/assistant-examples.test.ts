import { describe, expect, it } from 'vitest';
import {
  compareOutcome,
  parseExample,
  runExample,
  summarizeTrial,
  type AssistantExample,
} from './assistant-examples';

const spec = (allow: string[], scopes = ['data.internal.read']) => ({
  tools: { allow, deny: [] },
  context: { allowed_scopes: scopes },
  execution: { max_model_turns: 8, max_tool_calls: 12 },
  output: { verification: ['source_citation_check'] },
});
const draftNote: AssistantExample = {
  name: 'Draft a note',
  task: 'Read the work and draft a note',
  steps: [
    { toolId: 'work.read', dataClass: 'internal' },
    { toolId: 'artifact.draft.create', dataClass: 'internal' },
  ],
  expect: 'works',
  citesEvidence: true,
};

describe('a saved example', () => {
  it('is checked before it is kept', () => {
    expect(parseExample(draftNote)).toEqual(draftNote);
    expect(
      parseExample({ ...draftNote, steps: [{ toolId: 'wire.money', dataClass: 'internal' }] }),
    ).toBeNull();
    expect(parseExample({ ...draftNote, steps: [] })).toBeNull();
    expect(parseExample({ ...draftNote, expect: 'maybe' })).toBeNull();
    expect(parseExample({ ...draftNote, name: '' })).toBeNull();
  });

  it('passes when the assistant can do what it should, and fails when it cannot', () => {
    expect(
      runExample(spec(['work.read', 'artifact.draft.create']), 'a'.repeat(64), 'x', draftNote)
        .passed,
    ).toBe(true);
    expect(runExample(spec(['work.read']), 'a'.repeat(64), 'x', draftNote).passed).toBe(false);
  });

  it('says whether a change made it better or worse', () => {
    const pass = { passed: true, failureCodes: [] };
    const fail = { passed: false, failureCodes: ['X'] };
    expect(compareOutcome(pass, fail)).toBe('better');
    expect(compareOutcome(fail, pass)).toBe('worse');
    expect(compareOutcome(pass, pass)).toBe('same');
    expect(compareOutcome(pass, null)).toBe('new');
    expect(
      summarizeTrial([
        { exampleId: '1', name: 'a', draft: pass, published: fail, change: 'better' },
        { exampleId: '2', name: 'b', draft: fail, published: pass, change: 'worse' },
      ]),
    ).toEqual({ passed: 1, total: 2, better: 1, worse: 1 });
  });
});
