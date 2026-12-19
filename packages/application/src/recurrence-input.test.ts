import { describe, expect, it } from 'vitest';
import { recurrenceSchema } from './recurrence-input';

const monday = {
  frequency: 'weekly',
  every: 1,
  weekdays: [1],
  startsOn: '2026-12-14',
  at: '09:00',
  timeZone: 'Asia/Tashkent',
};

describe('a repeat rule someone sends', () => {
  it('is taken, with its weekdays in order', () => {
    expect(recurrenceSchema.parse({ ...monday, weekdays: [5, 1] })).toEqual({
      ...monday,
      weekdays: [1, 5],
    });
  });

  it.each([
    { ...monday, weekdays: [] },
    { ...monday, weekdays: [1, 1] },
    { ...monday, weekdays: [8] },
    { ...monday, every: 0 },
    { ...monday, startsOn: '2027-02-30' },
    { ...monday, at: '24:00' },
    { ...monday, timeZone: 'Mars/Olympus' },
    { ...monday, monthDay: 3 },
  ])('refuses a rule that makes no sense', (value) => {
    expect(recurrenceSchema.safeParse(value).success).toBe(false);
  });
});
