import { describe, expect, it } from 'vitest';
import { digestText, isTimeZone, nextDigestAt } from './digests';

describe('when a digest is due', () => {
  it('is the chosen hour in the person’s own time zone', () => {
    // 08:00 in Tashkent is 03:00 UTC.
    const next = nextDigestAt(new Date('2026-12-18T05:30:00Z'), {
      frequency: 'daily',
      hour: 8,
      weekday: null,
      timeZone: 'Asia/Tashkent',
    });
    expect(next.toISOString()).toBe('2026-12-19T03:00:00.000Z');
  });

  it('waits for the chosen weekday when weekly', () => {
    // 2026-12-18 is a Friday; Monday 09:00 in Tashkent is 04:00 UTC on the 21st.
    const next = nextDigestAt(new Date('2026-12-18T05:30:00Z'), {
      frequency: 'weekly',
      hour: 9,
      weekday: 1,
      timeZone: 'Asia/Tashkent',
    });
    expect(next.toISOString()).toBe('2026-12-21T04:00:00.000Z');
  });

  it('is always later than now', () => {
    const now = new Date('2026-12-18T03:00:00Z');
    const next = nextDigestAt(now, {
      frequency: 'daily',
      hour: 8,
      weekday: null,
      timeZone: 'Asia/Tashkent',
    });
    expect(next.getTime()).toBeGreaterThan(now.getTime());
  });

  it('knows a real time zone', () => {
    expect(isTimeZone('Asia/Tashkent')).toBe(true);
    expect(isTimeZone('Not/AZone')).toBe(false);
  });
});

describe('what a digest says', () => {
  it('counts, and names nothing', () => {
    const text = digestText(
      'weekly',
      { waitingDecisions: 1, overdue: 2, dueSoon: 0, unread: 3 },
      'https://app.example.test/o/1/inbox',
    );
    expect(text).toContain('Your week in Ensemus:');
    expect(text).toContain('1 decision waits for you');
    expect(text).toContain('2 pieces of your work overdue');
    expect(text).toContain('0 pieces due in the next week');
    expect(text.endsWith('/inbox')).toBe(true);
  });
});
