import { describe, expect, it } from 'vitest';
import { dueOccurrence, nextOccurrence, upcomingOccurrences, type Recurrence } from './recurrence';

const rule = (value: Recurrence): Recurrence => value;
const iso = (dates: Date[]) => dates.map((date) => date.toISOString());
const monday = rule({
  frequency: 'weekly',
  every: 1,
  weekdays: [1],
  startsOn: '2026-12-14',
  at: '09:00',
  timeZone: 'Asia/Tashkent',
});

describe('when repeating work is due', () => {
  it('finds every Monday at nine in Tashkent', () => {
    expect(iso(upcomingOccurrences(monday, new Date('2026-12-17T00:00:00Z'), 3))).toEqual([
      '2026-12-21T04:00:00.000Z',
      '2026-12-28T04:00:00.000Z',
      '2027-01-04T04:00:00.000Z',
    ]);
  });

  it('is strictly after, so an occurrence never leads back to itself', () => {
    expect(nextOccurrence(monday, new Date('2026-12-21T04:00:00Z')).toISOString()).toBe(
      '2026-12-28T04:00:00.000Z',
    );
  });

  it('never falls before its first date', () => {
    expect(nextOccurrence(monday, new Date('2020-01-01T00:00:00Z')).toISOString()).toBe(
      '2026-12-14T04:00:00.000Z',
    );
  });

  it('counts weeks from the week it started in', () => {
    const fortnight = rule({
      frequency: 'weekly',
      every: 2,
      weekdays: [5, 1],
      startsOn: '2026-12-16',
      at: '09:00',
      timeZone: 'Asia/Tashkent',
    });
    expect(iso(upcomingOccurrences(fortnight, new Date('2026-12-16T00:00:00Z'), 3))).toEqual([
      '2026-12-18T04:00:00.000Z',
      '2026-12-28T04:00:00.000Z',
      '2027-01-01T04:00:00.000Z',
    ]);
  });

  it('uses the last day of a month too short for the date', () => {
    const month = rule({
      frequency: 'monthly',
      every: 1,
      monthDay: 31,
      startsOn: '2027-01-01',
      at: '12:00',
      timeZone: 'UTC',
    });
    expect(iso(upcomingOccurrences(month, new Date('2027-01-01T00:00:00Z'), 4))).toEqual([
      '2027-01-31T12:00:00.000Z',
      '2027-02-28T12:00:00.000Z',
      '2027-03-31T12:00:00.000Z',
      '2027-04-30T12:00:00.000Z',
    ]);
  });

  it('finds 29 February a year on, under the longest interval', () => {
    const year = rule({
      frequency: 'monthly',
      every: 12,
      monthDay: 29,
      startsOn: '2027-02-01',
      at: '12:00',
      timeZone: 'UTC',
    });
    expect(iso(upcomingOccurrences(year, new Date('2027-02-28T12:00:00Z'), 1))).toEqual([
      '2028-02-29T12:00:00.000Z',
    ]);
  });

  const london = (at: string, startsOn: string) =>
    rule({ frequency: 'daily', every: 1, startsOn, at, timeZone: 'Europe/London' });

  it('keeps the clock time across a clock change', () => {
    expect(
      iso(upcomingOccurrences(london('09:00', '2027-03-27'), new Date('2027-03-27T00:00:00Z'), 3)),
    ).toEqual(['2027-03-27T09:00:00.000Z', '2027-03-28T08:00:00.000Z', '2027-03-29T08:00:00.000Z']);
  });

  it('moves an hour that never happens, and does not miss the day', () => {
    expect(
      iso(upcomingOccurrences(london('01:30', '2027-03-28'), new Date('2027-03-27T00:00:00Z'), 2)),
    ).toEqual(['2027-03-28T01:30:00.000Z', '2027-03-29T00:30:00.000Z']);
  });

  it('does an hour that happens twice once, the first time', () => {
    expect(
      iso(upcomingOccurrences(london('01:30', '2027-10-31'), new Date('2027-10-30T12:00:00Z'), 2)),
    ).toEqual(['2027-10-31T00:30:00.000Z', '2027-11-01T01:30:00.000Z']);
  });

  it('makes up only the latest one after time away, and counts the rest', () => {
    const first = new Date('2026-12-21T04:00:00Z');
    expect(dueOccurrence(monday, first, new Date('2026-12-21T03:59:59Z'))).toBeNull();
    expect(dueOccurrence(monday, first, first)).toEqual({
      dueAt: first,
      missed: 0,
      nextDueAt: new Date('2026-12-28T04:00:00Z'),
    });
    expect(dueOccurrence(monday, first, new Date('2027-01-05T00:00:00Z'))).toEqual({
      dueAt: new Date('2027-01-04T04:00:00Z'),
      missed: 2,
      nextDueAt: new Date('2027-01-11T04:00:00Z'),
    });
  });
});
