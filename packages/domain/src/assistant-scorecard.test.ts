import { describe, expect, it } from 'vitest';
import { formatMicrosUsd, percent, scorecardOf } from './assistant-scorecard';

describe('an assistant’s scorecard', () => {
  it('counts only finished runs toward success, and refusals toward overrides', () => {
    const card = scorecardOf({
      runs: 10,
      completed: 6,
      notCompleted: 2,
      cancelled: 1,
      spendMicros: 3_000_000,
      stepsProposed: 4,
      stepsDenied: 1,
    });
    expect(card.successRate).toBe(0.75);
    expect(card.overrideRate).toBe(0.25);
    expect(card.spendPerCompletedMicros).toBe(500_000);
    expect(percent(card.successRate)).toBe('75%');
    expect(formatMicrosUsd(card.spendMicros)).toBe('$3.00');
  });

  it('says nothing it cannot know', () => {
    const card = scorecardOf({
      runs: 1,
      completed: 0,
      notCompleted: 0,
      cancelled: 0,
      spendMicros: 0,
      stepsProposed: 0,
      stepsDenied: 0,
    });
    expect([card.successRate, card.overrideRate, card.spendPerCompletedMicros]).toEqual([
      null,
      null,
      null,
    ]);
    expect(percent(null)).toBe('not yet');
  });
});
