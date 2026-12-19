import { describe, expect, it } from 'vitest';
import { TRUST_RULES, trustStage } from './track-record';
import type { AssistantValue } from './value-report';

const record = (over: Partial<AssistantValue>): AssistantValue => ({
  definitionId: 'v',
  assistantName: 'A',
  runs: 0,
  finished: 0,
  unconfirmed: 0,
  stoppedByPerson: 0,
  endedOtherwise: 0,
  stillGoing: 0,
  costMicros: 0,
  approvalsAsked: 0,
  approvalsTurnedDown: 0,
  workCompleted: 0,
  ...over,
});

describe('an assistant version’s track record', () => {
  it('says nothing until enough runs have ended, and does not count runs still going', () => {
    expect(trustStage(record({ runs: 12, finished: 9, stillGoing: 3 })).stage).toBe('new');
    expect(trustStage(record({})).stage).toBe('new');
  });

  it('is steady only with enough runs, mostly finished, and nobody saying no', () => {
    expect(trustStage(record({ runs: 25, finished: 20, unconfirmed: 5 })).stage).toBe('steady');
    expect(trustStage(record({ runs: 25, finished: 19, unconfirmed: 6 })).stage).toBe('building');
    expect(trustStage(record({ runs: 24, finished: 24 })).stage).toBe('building');
  });

  it('needs attention once anyone turned down a request or stopped a run', () => {
    const turnedDown = trustStage(
      record({ runs: 30, finished: 30, approvalsAsked: 10, approvalsTurnedDown: 1 }),
    );
    expect(turnedDown.stage).toBe('needs_attention');
    expect(turnedDown.reasons.join(' ')).toMatch(/turned down 1 of its 10/);
    expect(trustStage(record({ runs: 30, finished: 29, stoppedByPerson: 1 })).stage).toBe(
      'needs_attention',
    );
  });

  it('still reports a “no” while the record is new', () => {
    const early = trustStage(record({ runs: 3, finished: 2, stoppedByPerson: 1 }));
    expect(early.stage).toBe('new');
    expect(early.reasons.join(' ')).toMatch(/stopped 1/);
  });

  it('keeps steady stricter than the minimum', () => {
    expect(TRUST_RULES.steadyRuns).toBeGreaterThan(TRUST_RULES.minimumRuns);
  });
});
