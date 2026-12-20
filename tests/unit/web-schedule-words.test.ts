import type { Recurrence } from '@ensemus/domain/recurrence';
import { describe, expect, it } from 'vitest';
import {
  describeRule,
  scheduleDraftOf,
  scheduleRunStopText,
  scheduleStopText,
} from '../../apps/web/src/lib/schedule-words';

const shared = { startsOn: '2026-12-14', at: '09:00', timeZone: 'Asia/Tashkent' };
const cases: Array<[Recurrence, string]> = [
  [{ ...shared, frequency: 'daily', every: 1 }, 'Every day'],
  [{ ...shared, frequency: 'daily', every: 3 }, 'Every 3 days'],
  [
    { ...shared, frequency: 'weekly', every: 1, weekdays: [1, 3, 5] },
    'Every Monday, Wednesday and Friday',
  ],
  [{ ...shared, frequency: 'weekly', every: 2, weekdays: [1] }, 'Every 2 weeks on Monday'],
  [{ ...shared, frequency: 'monthly', every: 1, monthDay: 22 }, 'On the 22nd of every month'],
  [{ ...shared, frequency: 'monthly', every: 3, monthDay: 12 }, 'On the 12th of every 3 months'],
  [{ ...shared, frequency: 'monthly', every: 1, monthDay: 31 }, 'On the last day of every month'],
];

describe('how a repeat rule reads', () => {
  it.each(cases)('%j', (rule, words) => {
    expect(describeRule(rule)).toBe(`${words} at 09:00, Asia/Tashkent time`);
  });

  it('says why one stopped, and never shows a raw code', () => {
    expect(scheduleStopText('PERSON_LEFT')).toContain('no longer an active member');
    for (const code of ['PROJECT_ARCHIVED', 'NEVER_HEARD_OF_IT'])
      expect(scheduleStopText(code)).not.toContain(code);
  });

  it('says why its assistant did not start, in words about the assistant', () => {
    expect(scheduleRunStopText('FORBIDDEN')).toBe(
      'The person it belongs to may no longer run assistants.',
    );
    for (const code of ['MODEL_PROFILE_NOT_ACTIVE', 'AGENT_RUN_ACTIVE', 'NEVER_HEARD_OF_IT'])
      expect(scheduleRunStopText(code)).not.toContain(code);
  });
});

describe('a saved one as the form’s own fields, for "Copy and change"', () => {
  const saved = {
    title: 'Generated title',
    objective: null,
    projectId: null,
    agentVersionId: null,
    classification: 'confidential',
    completionCriteria: [{ kind: 'reviewer_approved' }],
    dueInDays: 0,
  };
  it('holds everything that was saved, and nothing it did not have', () => {
    const rule: Recurrence = { ...shared, frequency: 'weekly', every: 2, weekdays: [1, 5] };
    expect(scheduleDraftOf({ ...saved, rule })).toEqual({
      title: 'Generated title',
      objective: '',
      projectId: '',
      agentVersionId: '',
      classification: 'confidential',
      criteria: ['reviewer_approved'],
      frequency: 'weekly',
      every: '2',
      weekdays: ['1', '5'],
      monthDay: '',
      ...shared,
      dueInDays: '0',
    });
  });
  it('keeps the day of a monthly one, and an empty due date empty', () => {
    const rule: Recurrence = { ...shared, frequency: 'monthly', every: 1, monthDay: 31 };
    expect(scheduleDraftOf({ ...saved, dueInDays: null, rule })).toMatchObject({
      frequency: 'monthly',
      monthDay: '31',
      weekdays: [],
      dueInDays: '',
    });
  });
});
