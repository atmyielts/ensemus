// "Copy and change" for a rule (ADR-072): the form has to hold all of a saved rule, and give back the same
// one when nothing is changed. Anything the form lost would be dropped without anybody being told.
import { MAX_ACTIONS, parseRuleDefinition } from '@ensemus/domain/automation-rules';
import { describe, expect, it } from 'vitest';
import {
  ACTION_WORDS,
  EMPTY_STEP,
  RULE_STEPS,
  ruleDefinitionOf,
  ruleDraftOf,
  TRIGGER_WORDS,
} from '../../apps/web/src/lib/rule-words';

const PERSON = '11111111-1111-4111-8111-111111111111';
const PROJECT = '22222222-2222-4222-8222-222222222222';
const saved = [
  {
    trigger: { kind: 'overdue', days: 2 },
    conditions: { projectId: PROJECT, classification: 'internal' },
    actions: [
      { kind: 'reassign', membershipId: PERSON },
      { kind: 'alert', to: 'owner' },
      { kind: 'alert', to: 'rule_owner' },
      { kind: 'alert', to: 'member', membershipId: PERSON },
      { kind: 'comment', body: 'Generated comment' },
    ],
  },
  { trigger: { kind: 'due_soon', days: 0 }, actions: [{ kind: 'move_due', days: 3 }] },
  { trigger: { kind: 'status_changed', to: 'blocked' }, actions: [{ kind: 'alert', to: 'owner' }] },
  { trigger: { kind: 'status_changed', to: null }, actions: [{ kind: 'alert', to: 'owner' }] },
  { trigger: { kind: 'owner_changed' }, actions: [{ kind: 'alert', to: 'owner' }] },
  {
    trigger: { kind: 'email_received' },
    conditions: { emailCategory: 'invoice' },
    actions: [{ kind: 'create_work', title: 'Pay {title}' }],
  },
  { trigger: { kind: 'webhook' }, actions: [{ kind: 'create_work', title: 'From {from}' }] },
].map((raw) => parseRuleDefinition(raw)!);

describe('a saved rule as a form, and back', () => {
  it.each(saved)('comes back the same when nothing is changed: $trigger.kind', (definition) => {
    const draft = ruleDraftOf('Generated rule', definition);
    expect(draft.name).toBe('Generated rule');
    expect(parseRuleDefinition(ruleDefinitionOf(draft))).toEqual(definition);
  });

  it('has room for every step a rule may have, and words for every trigger and step', () => {
    expect(RULE_STEPS).toBe(MAX_ACTIONS);
    const triggers = new Set(saved.map((one) => one.trigger.kind));
    expect(new Set(TRIGGER_WORDS.map((one) => one.value))).toEqual(triggers);
    const kinds = new Set(saved.flatMap((one) => one.actions.map((action) => action.kind)));
    expect(new Set(ACTION_WORDS.map((one) => one.value))).toEqual(kinds);
  });

  it('leaves out steps set to nothing, and refuses a rule with none left', () => {
    const draft = ruleDraftOf('x', saved[0]!);
    const one = { ...draft, steps: [draft.steps[1]!, EMPTY_STEP, EMPTY_STEP] };
    expect(parseRuleDefinition(ruleDefinitionOf(one))?.actions).toEqual([
      { kind: 'alert', to: 'owner' },
    ]);
    expect(parseRuleDefinition(ruleDefinitionOf({ ...draft, steps: [EMPTY_STEP] }))).toBeNull();
  });

  it.each(['', '-1', '1.5', 'two', '9999'])('refuses %j as a number of days', (days) => {
    const draft = { ...ruleDraftOf('x', saved[0]!), days };
    expect(parseRuleDefinition(ruleDefinitionOf(draft))).toBeNull();
  });

  it('drops an email kind when the rule is no longer about email', () => {
    const draft = { ...ruleDraftOf('x', saved[5]!), trigger: 'webhook' };
    expect(parseRuleDefinition(ruleDefinitionOf(draft))?.conditions).toEqual({});
  });
});
