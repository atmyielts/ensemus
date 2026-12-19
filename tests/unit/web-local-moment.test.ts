// A typed time in a named zone has to become the right moment, or be refused: never a guess.
import { describe, expect, it } from 'vitest';
import {
  isTimeZone,
  momentDraft,
  momentOf,
  MomentRefusal,
  momentsAt,
} from '../../apps/web/src/lib/local-moment';
import { messageFor } from '../../apps/web/src/lib/messages';

const at = (local: string, zone: string, repeat = '') => momentOf({ local, zone, repeat });
const refusal = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    if (error instanceof MomentRefusal) return error.code;
    throw error;
  }
  return null;
};

describe('a time typed in a time zone', () => {
  it.each([
    ['2026-11-23T10:00', 'Asia/Tashkent', '2026-11-23T05:00:00Z'],
    ['2026-07-01T10:00', 'Europe/London', '2026-07-01T09:00:00Z'],
    ['2026-01-01T10:00', 'Europe/London', '2026-01-01T10:00:00Z'],
    ['2026-01-01T00:15', 'Asia/Kathmandu', '2025-12-31T18:30:00Z'],
    ['2026-06-30T23:59', 'Pacific/Kiritimati', '2026-06-30T09:59:00Z'],
    ['2026-03-08T01:59', 'America/New_York', '2026-03-08T06:59:00Z'],
    ['2026-03-08T03:00', 'America/New_York', '2026-03-08T07:00:00Z'],
    ['2026-11-23T10:00', 'UTC', '2026-11-23T10:00:00Z'],
  ])('reads %s in %s as %s', (local, zone, expected) => {
    expect(at(local, zone)).toBe(expected);
  });

  it.each([
    ['2026-03-08T02:30', 'America/New_York'],
    ['2026-03-29T01:30', 'Europe/London'],
    ['2026-10-04T02:15', 'Australia/Lord_Howe'],
  ])('refuses %s in %s, which no clock showed', (local, zone) => {
    expect(momentsAt(local, zone)).toEqual([]);
    expect(refusal(() => at(local, zone))).toBe('TIME_SKIPPED');
  });

  it('asks which one when an hour happens twice, and takes the answer', () => {
    const local = '2026-10-25T01:30';
    expect(refusal(() => at(local, 'Europe/London'))).toBe('TIME_REPEATED');
    expect(refusal(() => at(local, 'Europe/London', 'third'))).toBe('TIME_REPEATED');
    expect(at(local, 'Europe/London', 'first')).toBe('2026-10-25T00:30:00Z');
    expect(at(local, 'Europe/London', 'second')).toBe('2026-10-25T01:30:00Z');
    // An answer left over from another time changes nothing.
    expect(at('2026-10-26T01:30', 'Europe/London', 'second')).toBe('2026-10-26T01:30:00Z');
  });

  it.each([
    ['', 'Europe/London'],
    ['2026-02-31T10:00', 'Europe/London'],
    ['2026-01-01T25:00', 'Europe/London'],
    ['2026-01-01', 'Europe/London'],
    ['2026-01-01T10:00Z', 'Europe/London'],
    ['2026-01-01T10:00', 'Nowhere/Real'],
    ['2026-01-01T10:00', '+05:00'],
  ])('refuses %j in %s', (local, zone) => {
    expect(refusal(() => at(local, zone))).toBe('TIME_INVALID');
  });

  it('asks for a zone rather than assuming one', () => {
    expect(refusal(() => at('2026-01-01T10:00', ''))).toBe('TIME_ZONE_MISSING');
  });

  it('knows every zone it offers', () => {
    expect(Intl.supportedValuesOf('timeZone').filter((zone) => !isTimeZone(zone))).toEqual([]);
  });

  it('keeps what was typed, bounded', () => {
    const form = new FormData();
    form.set('when', '2026-01-01T10:00');
    form.set('whenZone', 'x'.repeat(500));
    expect(momentDraft(form, 'when')).toEqual({
      local: '2026-01-01T10:00',
      zone: 'x'.repeat(64),
      repeat: '',
    });
  });

  it.each(['TIME_INVALID', 'TIME_ZONE_MISSING', 'TIME_SKIPPED', 'TIME_REPEATED'])(
    'has words for %s',
    (code) => {
      expect(messageFor(code)).not.toBe(messageFor('not a code'));
    },
  );
});
