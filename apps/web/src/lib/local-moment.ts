// A clock time someone typed, in a time zone they can see named on the form, as one exact moment. The
// offset comes from the zone's own rules on that date, so it is right either side of a clock change. An
// hour that never happened, or happened twice, is refused or asked about, never guessed. Pure, and the
// same code in the browser and on the server.

/** What a form keeps after a refusal: exactly what was typed and chosen. */
export type MomentDraft = { local: string; zone: string; repeat: string };

export type MomentProblem = 'TIME_INVALID' | 'TIME_ZONE_MISSING' | 'TIME_SKIPPED' | 'TIME_REPEATED';

/** A refusal about a typed time. Its code has words in `messages.ts`, and it never leaves the web tier. */
export class MomentRefusal extends Error {
  constructor(readonly code: MomentProblem) {
    super(code);
  }
}

const LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::00)?$/;
const ZONE = /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){0,2}$/;
const DAY = 86_400_000;

export function isTimeZone(zone: string): boolean {
  if (zone.length > 64 || !ZONE.test(zone)) return false;
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** The wall clock in a zone at a moment, written as if it were the standard time of day. */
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

/** Every moment at which a clock in the zone shows this time: none, one, or two, earliest first. */
export function momentsAt(local: string, zone: string): Date[] | null {
  const match = LOCAL.exec(local);
  if (!match || !isTimeZone(zone)) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  // A date that does not exist, such as 31 February, rolls over, so it no longer reads the same.
  if (year < 1970 || new Date(wall).toISOString().slice(0, 16) !== local.slice(0, 16)) return null;
  const offsets = new Set([wall - DAY, wall + DAY].map((at) => wallClock(at, zone) - at));
  return [...offsets]
    .map((offset) => wall - offset)
    .filter((at) => wallClock(at, zone) === wall)
    .sort((a, b) => a - b)
    .map((at) => new Date(at));
}

/** The exact moment, as the services take it, or a refusal that says what is wrong with the time. */
export function momentOf({ local, zone, repeat }: MomentDraft): string {
  if (!zone) throw new MomentRefusal('TIME_ZONE_MISSING');
  const found = momentsAt(local, zone);
  if (!found) throw new MomentRefusal('TIME_INVALID');
  if (found.length === 0) throw new MomentRefusal('TIME_SKIPPED');
  if (found.length > 1 && repeat !== 'first' && repeat !== 'second')
    throw new MomentRefusal('TIME_REPEATED');
  const chosen = found.length > 1 && repeat === 'second' ? found[1]! : found[0]!;
  return chosen.toISOString().replace('.000Z', 'Z');
}

/** Reads the three fields `ZonedTimeField` sends, bounded, so they can go back to the form as typed. */
export function momentDraft(form: FormData, name: string): MomentDraft {
  const read = (key: string, limit: number) => {
    const value = form.get(key);
    return typeof value === 'string' ? value.slice(0, limit) : '';
  };
  return {
    local: read(name, 19),
    zone: read(`${name}Zone`, 64),
    repeat: read(`${name}Repeat`, 6),
  };
}

/** `Asia/Ho_Chi_Minh` as a person reads it. */
export const zoneLabel = (zone: string) => zone.replaceAll('_', ' ');
