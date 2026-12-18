// Personal digests (ADR-063). Pure: when the next one is due in a person's own time zone, and what it says.
// A digest says how many things wait, never what they are, so it can go to Telegram without company content.

export const DIGEST_FREQUENCIES = ['daily', 'weekly'] as const;
export type DigestFrequency = (typeof DIGEST_FREQUENCIES)[number];
export const DIGEST_CHANNELS = ['email', 'telegram'] as const;
export type DigestChannel = (typeof DIGEST_CHANNELS)[number];

export type DigestSchedule = {
  frequency: DigestFrequency;
  /** 0 to 23, in the person's own time zone. */
  hour: number;
  /** 1 (Monday) to 7 (Sunday), for a weekly digest. */
  weekday: number | null;
  timeZone: string;
};

const WEEKDAYS: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

export function isTimeZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return zone.length <= 64;
  } catch {
    return false;
  }
}

function localParts(at: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hourCycle: 'h23',
    weekday: 'short',
  }).formatToParts(at);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? -1);
  const weekday = WEEKDAYS[parts.find((p) => p.type === 'weekday')?.value ?? ''] ?? 0;
  return { hour, weekday };
}

/**
 * The first whole hour after `now` that is the chosen hour (and weekday) in the person's time zone. Walks
 * hour by hour, so daylight saving and odd offsets come out right; at most eight days are looked at.
 */
export function nextDigestAt(now: Date, schedule: DigestSchedule): Date {
  const start = new Date(now);
  start.setUTCMinutes(0, 0, 0);
  for (let i = 1; i <= 24 * 8; i += 1) {
    const at = new Date(start.getTime() + i * 3_600_000);
    const local = localParts(at, schedule.timeZone);
    if (local.hour !== schedule.hour) continue;
    if (schedule.frequency === 'weekly' && local.weekday !== schedule.weekday) continue;
    return at;
  }
  throw new Error('DIGEST_SCHEDULE_IMPOSSIBLE');
}

export type DigestCounts = {
  waitingDecisions: number;
  overdue: number;
  dueSoon: number;
  unread: number;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** One message, counts only, and where to read it. */
export function digestText(frequency: DigestFrequency, counts: DigestCounts, link: string): string {
  const lines = [
    frequency === 'daily' ? 'Your day in Ensemus:' : 'Your week in Ensemus:',
    `${plural(counts.waitingDecisions, 'decision waits', 'decisions wait')} for you`,
    `${plural(counts.overdue, 'piece', 'pieces')} of your work overdue`,
    `${plural(counts.dueSoon, 'piece', 'pieces')} due in the next ${frequency === 'daily' ? 'day' : 'week'}`,
    `${plural(counts.unread, 'notice', 'notices')} not yet read`,
    link,
  ];
  return lines.join('\n');
}
