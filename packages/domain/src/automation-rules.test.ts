import { describe, expect, it } from 'vitest';
import {
  describeRule,
  draftRuleFromWords,
  fillTitle,
  parseRuleDefinition,
  timeFireKey,
  timeWindow,
} from './automation-rules';

const AZIZ = '11111111-1111-4111-8111-111111111111';
const DILNOZA = '22222222-2222-4222-8222-222222222222';
const members = [
  { membershipId: AZIZ, name: 'Aziz Karimov', email: 'aziz@example.test' },
  { membershipId: DILNOZA, name: 'Dilnoza Rakhimova' },
];

describe('a rule, checked', () => {
  it('accepts a work rule and a rule that makes work', () => {
    expect(
      parseRuleDefinition({
        trigger: { kind: 'overdue', days: 2 },
        actions: [
          { kind: 'reassign', membershipId: AZIZ },
          { kind: 'alert', to: 'owner' },
        ],
      }),
    ).toEqual({
      trigger: { kind: 'overdue', days: 2 },
      conditions: {},
      actions: [
        { kind: 'reassign', membershipId: AZIZ },
        { kind: 'alert', to: 'owner' },
      ],
    });
    expect(
      parseRuleDefinition({
        trigger: { kind: 'webhook' },
        actions: [
          { kind: 'create_work', title: 'Order {title}' },
          { kind: 'alert', to: 'rule_owner' },
        ],
      }),
    ).not.toBeNull();
  });

  it('refuses what cannot work', () => {
    // A webhook has no work to give to someone.
    expect(
      parseRuleDefinition({
        trigger: { kind: 'webhook' },
        actions: [{ kind: 'reassign', membershipId: AZIZ }],
      }),
    ).toBeNull();
    // A work rule does not make work.
    expect(
      parseRuleDefinition({
        trigger: { kind: 'overdue', days: 1 },
        actions: [{ kind: 'create_work', title: 'x' }],
      }),
    ).toBeNull();
    expect(parseRuleDefinition({ trigger: { kind: 'overdue', days: -1 }, actions: [] })).toBeNull();
    expect(
      parseRuleDefinition({
        trigger: { kind: 'overdue', days: 1 },
        actions: [{ kind: 'reassign', membershipId: 'not-an-id' }],
      }),
    ).toBeNull();
    expect(
      parseRuleDefinition({
        trigger: { kind: 'overdue', days: 1 },
        conditions: { classification: 'restricted' },
        actions: [{ kind: 'alert', to: 'owner' }],
      }),
    ).toBeNull();
  });
});

describe('a rule drafted from plain words', () => {
  it('reads the common sentences', () => {
    const one = draftRuleFromWords('If overdue 2 days, reassign to Aziz and alert', members);
    expect(one.ok && one.definition).toEqual({
      trigger: { kind: 'overdue', days: 2 },
      conditions: {},
      actions: [
        { kind: 'reassign', membershipId: AZIZ },
        { kind: 'alert', to: 'owner' },
      ],
    });
    const two = draftRuleFromWords('When due in three days, alert Dilnoza Rakhimova', members);
    expect(two.ok && two.definition.trigger).toEqual({ kind: 'due_soon', days: 3 });
    expect(two.ok && two.definition.actions).toEqual([
      { kind: 'alert', to: 'member', membershipId: DILNOZA },
    ]);
    const three = draftRuleFromWords('When status changes to blocked, alert me', members);
    expect(three.ok && three.definition.trigger).toEqual({ kind: 'status_changed', to: 'blocked' });
    const four = draftRuleFromWords('When an email arrives, create work and notify me', members);
    expect(four.ok && four.definition.actions[0]).toEqual({
      kind: 'create_work',
      title: '{title}',
    });
    const five = draftRuleFromWords('If overdue, move due 3 days later', members);
    expect(five.ok && five.definition.actions).toEqual([{ kind: 'move_due', days: 3 }]);
  });

  it('refuses rather than guesses', () => {
    expect(draftRuleFromWords('Make everything better', members)).toEqual({
      ok: false,
      reason: 'NO_TRIGGER',
    });
    expect(draftRuleFromWords('If overdue 2 days, reassign to Bobur', members)).toEqual({
      ok: false,
      reason: 'UNKNOWN_PERSON',
    });
    expect(draftRuleFromWords('If overdue 2 days, delete it', members)).toEqual({
      ok: false,
      reason: 'NO_ACTION',
    });
    expect(draftRuleFromWords('When a webhook arrives, reassign to Aziz', members)).toEqual({
      ok: false,
      reason: 'INVALID',
    });
  });
});

describe('when a rule acts', () => {
  const now = new Date('2026-12-18T10:00:00Z');
  it('looks in the right window', () => {
    expect(timeWindow({ kind: 'overdue', days: 2 }, now)?.before.toISOString()).toBe(
      '2026-12-16T10:00:00.000Z',
    );
    expect(timeWindow({ kind: 'due_soon', days: 1 }, now)).toEqual({
      after: now,
      before: new Date('2026-12-19T10:00:00Z'),
    });
    expect(timeWindow({ kind: 'owner_changed' }, now)).toBeNull();
  });

  it('acts again only when the due date moves', () => {
    const trigger = { kind: 'overdue', days: 1 } as const;
    expect(timeFireKey(trigger, now)).toBe(timeFireKey(trigger, new Date(now)));
    expect(timeFireKey(trigger, now)).not.toBe(timeFireKey(trigger, new Date(now.getTime() + 1)));
  });

  it('fills a title from what arrived', () => {
    expect(fillTitle('Reply to {from}: {title}', { title: 'Invoice', from: 'a@b.test' })).toBe(
      'Reply to a@b.test: Invoice',
    );
    expect(fillTitle('{title}', {})).toBe('New request');
  });

  it('describes itself in one line', () => {
    const draft = draftRuleFromWords('If overdue 2 days, reassign to Aziz and alert', members);
    expect(draft.ok && describeRule(draft.definition, () => 'Aziz')).toBe(
      'When work is 2 days overdue: give it to Aziz, alert its owner.',
    );
  });
});

describe('an email rule narrowed to one kind (ADR-055)', () => {
  it('is only for email rules, and only for kinds the triage assistant files', () => {
    const base = {
      trigger: { kind: 'email_received' },
      actions: [{ kind: 'create_work', title: 'x' }],
    };
    expect(
      parseRuleDefinition({ ...base, conditions: { emailCategory: 'invoice' } })?.conditions,
    ).toEqual({
      emailCategory: 'invoice',
    });
    expect(parseRuleDefinition({ ...base, conditions: { emailCategory: 'spam' } })).toBeNull();
    expect(
      parseRuleDefinition({
        trigger: { kind: 'overdue', days: 1 },
        conditions: { emailCategory: 'invoice' },
        actions: [{ kind: 'alert', to: 'owner' }],
      }),
    ).toBeNull();
  });
});
