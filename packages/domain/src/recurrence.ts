// When repeating work is next due. A person names a clock time in a time zone, and every date is worked out
// from that zone's own rules, so "Monday at 09:00" stays 09:00 either side of a clock change. Pure: the
// page that previews the next dates and the worker that acts on them use the same code.
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const ZONE = /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){0,2}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;
/** Past the longest gap any rule can have: every 12 months, from a date just missed. */
const SEARCH_DAYS = 800;

export function isRecurrenceZone(zone: string): boolean {
  if (zone.length > 64 || !ZONE.test(zone)) return false;
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** A calendar date as a day number, or null for one that does not exist, such as 31 February. */
function dayNumber(date: string): number | null {
  if (!DATE.test(date)) return null;
  const at = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== date) return null;
  return at / DAY_MS;
}

type RecurrenceBase = {
  /** The first date it may fall on, as the calendar in `timeZone` shows it. */
  startsOn: string;
  /** A 24-hour clock time, such as `09:00`. */
  at: string;
  timeZone: string;
  /** Every one, every second one, and so on, counted from `startsOn`. */
  every: number;
};
export type Recurrence = RecurrenceBase &
  (
    | { frequency: 'daily' }
    /** 1 is Monday and 7 is Sunday. */
    | { frequency: 'weekly'; weekdays: number[] }
    /** A month too short for it uses its last day, so "the 31st" never skips a month. */
    | { frequency: 'monthly'; monthDay: number }
  );

export const RECURRENCE_LIMITS = { daily: 30, weekly: 12, monthly: 12 } as const;

/** A date that exists, far enough from either end of time for the arithmetic below. */
export function isCalendarDate(value: string): boolean {
  return dayNumber(value) !== null && value >= '1970-01-01' && value < '2200-01-01';
}

/** The wall clock in a zone at a moment, written as if it were UTC. */
function wallClock(at: number, zone: string): number {
  const parts: Record<string, number> = {};
  for (const { type, value } of new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(at))
    if (type !== 'literal') parts[type] = Number(value);
  return Date.UTC(
    parts.year!,
    parts.month! - 1,
    parts.day!,
    parts.hour!,
    parts.minute!,
    parts.second!,
  );
}

/**
 * The one moment a clock time means. An hour that happens twice means its first. An hour the clocks jump
 * over moves later by the length of the jump, so a day is never missed and never done twice.
 */
function momentOn(day: number, at: string, zone: string): number {
  const wall = day * DAY_MS + Number(at.slice(0, 2)) * 3_600_000 + Number(at.slice(3)) * 60_000;
  const candidates = [wall - DAY_MS, wall + DAY_MS].map(
    (near) => wall - (wallClock(near, zone) - near),
  );
  const real = candidates.filter((moment) => wallClock(moment, zone) === wall);
  return real.length > 0 ? Math.min(...real) : Math.max(...candidates);
}

function fallsOn(rule: Recurrence, day: number, start: number): boolean {
  if (rule.frequency === 'daily') return (day - start) % rule.every === 0;
  if (rule.frequency === 'weekly') {
    // Day 0 was a Thursday, so day -3 was a Monday.
    const week = (value: number) => Math.floor((value + 3) / 7);
    const weekday = ((((day + 3) % 7) + 7) % 7) + 1;
    return rule.weekdays.includes(weekday) && (week(day) - week(start)) % rule.every === 0;
  }
  const date = new Date(day * DAY_MS);
  const first = new Date(start * DAY_MS);
  const months =
    (date.getUTCFullYear() - first.getUTCFullYear()) * 12 +
    date.getUTCMonth() -
    first.getUTCMonth();
  if (months % rule.every !== 0) return false;
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  return date.getUTCDate() === Math.min(rule.monthDay, last);
}

/** The first moment strictly after `after`. */
export function nextOccurrence(rule: Recurrence, after: Date): Date {
  const start = dayNumber(rule.startsOn);
  if (start === null) throw new RangeError('RECURRENCE_INVALID');
  const today = Math.floor(wallClock(after.getTime(), rule.timeZone) / DAY_MS);
  // A day back, because a jump in the clocks can carry yesterday's time into today.
  const from = Math.max(start, today - 1);
  for (let day = from; day <= from + SEARCH_DAYS; day += 1) {
    if (!fallsOn(rule, day, start)) continue;
    const moment = momentOn(day, rule.at, rule.timeZone);
    if (moment > after.getTime()) return new Date(moment);
  }
  throw new RangeError('RECURRENCE_INVALID');
}

/** The next few, for a person to check before they save. */
export function upcomingOccurrences(rule: Recurrence, after: Date, count: number): Date[] {
  const found: Date[] = [];
  let from = after;
  while (found.length < count) {
    from = nextOccurrence(rule, from);
    found.push(from);
  }
  return found;
}

/**
 * What to do when the platform was away for a while. Only the latest missed moment is made up, so a company
 * back from a week's outage gets this Monday's work and not seven copies of it. The rest are counted.
 */
export function dueOccurrence(
  rule: Recurrence,
  nextDueAt: Date,
  now: Date,
): { dueAt: Date; missed: number; nextDueAt: Date } | null {
  if (nextDueAt.getTime() > now.getTime()) return null;
  let dueAt = nextDueAt;
  let missed = 0;
  let next = nextOccurrence(rule, dueAt);
  while (next.getTime() <= now.getTime()) {
    dueAt = next;
    missed += 1;
    next = nextOccurrence(rule, dueAt);
  }
  return { dueAt, missed, nextDueAt: next };
}

/** Midnight UTC on the date a zone's calendar shows at a moment, which is how due dates are kept. */
export function localDay(at: Date, zone: string): Date {
  return new Date(Math.floor(wallClock(at.getTime(), zone) / DAY_MS) * DAY_MS);
}
