// The approvals inbox names every kind of decision in plain words and sends each to the page that makes it.
import { describe, expect, it } from 'vitest';
import {
  DECISION_KINDS,
  type DecidedItem,
  type WaitingDecision,
} from '../../packages/application/src/decisions';
import {
  askedBy,
  decidedLine,
  decisionAsk,
  decisionHref,
  decisionTitle,
} from '../../apps/web/src/lib/decision-view';

const ID = '0b6f1d1e-2c3a-4b5c-8d9e-0f1a2b3c4d5e';
const waiting = (over: Partial<WaitingDecision>): WaitingDecision => ({
  kind: 'work_approval',
  id: ID,
  title: 'Board pack',
  subject: 'work.review',
  askedByMembershipId: 'member',
  askedByName: 'Example Person',
  waitingSince: new Date(0),
  decideBy: null,
  ...over,
});

describe('each kind of decision', () => {
  it('opens its own page, inside the organization, and has words of its own', () => {
    const hrefs = DECISION_KINDS.map((kind) => decisionHref('/o/org', { kind, id: ID }));
    expect(new Set(hrefs).size).toBe(DECISION_KINDS.length);
    for (const href of hrefs) expect(href).toMatch(/^\/o\/org\//);
    for (const kind of DECISION_KINDS) {
      const bare = { kind, title: null, subject: null };
      for (const words of [decisionTitle(bare), decisionAsk(bare)]) {
        expect(words.length).toBeGreaterThan(5);
        expect(words).not.toMatch(/null|undefined|_/);
      }
    }
  });

  it('says who asked without guessing', () => {
    expect(askedBy(waiting({}))).toBe('Asked by Example Person');
    expect(askedBy(waiting({ subject: 'email.send' }))).toBe(
      'An assistant asked, for Example Person',
    );
    expect(askedBy(waiting({ askedByName: null }))).toBe('Asked by someone no longer here');
    expect(askedBy(waiting({ askedByMembershipId: null }))).toContain('as part of the plan');
    expect(askedBy(waiting({ kind: 'support_access' }))).toBe('Asked by Ensemus support');
  });
});

describe('what became of a decision', () => {
  const decided = (over: Partial<DecidedItem>): DecidedItem => ({
    kind: 'work_approval',
    id: ID,
    title: 'Board pack',
    subject: 'work.review',
    outcome: 'denied',
    decidedByMembershipId: 'other',
    decidedByName: 'Another Person',
    decidedAt: new Date(0),
    reason: null,
    ...over,
  });
  it('names whoever decided, and nobody when nobody did', () => {
    expect(decidedLine(decided({}), 'me')).toBe('Denied by Another Person');
    expect(decidedLine(decided({ decidedByMembershipId: 'me' }), 'me')).toBe('Denied by you');
    expect(decidedLine(decided({ outcome: 'expired', decidedByMembershipId: null }), 'me')).toBe(
      'Ran out of time',
    );
    expect(decidedLine(decided({ outcome: '__proto__', decidedByMembershipId: null }), 'me')).toBe(
      'Settled',
    );
  });
});
