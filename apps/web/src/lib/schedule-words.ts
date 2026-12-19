// How a repeat rule reads to a person, and what a form keeps of one after a refusal.
import type { Recurrence } from '@ensemus/domain/recurrence';
import { messageFor } from './messages';
import { ENGLISH, phrase, phrases, type Text } from './text';

export const WEEKDAY_NAMES = phrases([
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const);

// The days again, in the forms a sentence needs. The dictionary has all seven in one phrase, in this order, because
// they are only ever used together. Russian says «Каждую среду и пятницу» but «по средам и пятницам».
const firstOfEvery = (t: Text) =>
  t('Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday', undefined, 'every').split(
    ', ',
  );
const restOfEvery = (t: Text) =>
  t('Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday', undefined, 'and every').split(
    ', ',
  );
const onThese = (t: Text) =>
  t('Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday', undefined, 'on').split(', ');

/** What follows “Every” at the start of a sentence, such as “Monday and Friday”. Days count from Monday, 1. */
export function everyDay(weekdays: readonly number[], t: Text = ENGLISH): string {
  const [first, rest] = [firstOfEvery(t), restOfEvery(t)];
  return t.list(weekdays.map((day, at) => (at === 0 ? first : rest)[day - 1] ?? ''));
}

function ordinal(day: number) {
  const teen = day % 100 >= 11 && day % 100 <= 13;
  const ending = teen ? 'th' : (['th', 'st', 'nd', 'rd'][day % 10] ?? 'th');
  return `${day}${ending}`;
}

/** Such as “Every Monday and Friday at 09:00, Asia/Tashkent time”. */
export function describeRule(rule: Recurrence, t: Text = ENGLISH): string {
  const when = { time: rule.at, zone: rule.timeZone.replaceAll('_', ' ') };
  const { every } = rule;
  if (rule.frequency === 'daily')
    return every === 1
      ? t('Every day at {time}, {zone} time', when)
      : t.count(
          every,
          'Every {count} days at {time}, {zone} time',
          'Every {count} days at {time}, {zone} time',
          when,
        );
  if (rule.frequency === 'weekly') {
    if (every === 1)
      return t('Every {days} at {time}, {zone} time', {
        ...when,
        days: everyDay(rule.weekdays, t),
      });
    const names = onThese(t);
    return t.count(
      every,
      'Every {count} weeks on {days} at {time}, {zone} time',
      'Every {count} weeks on {days} at {time}, {zone} time',
      { ...when, days: t.list(rule.weekdays.map((day) => names[day - 1] ?? '')) },
    );
  }
  if (rule.monthDay === 31)
    return every === 1
      ? t('On the last day of every month at {time}, {zone} time', when)
      : t.count(
          every,
          'On the last day of every {count} months at {time}, {zone} time',
          'On the last day of every {count} months at {time}, {zone} time',
          when,
        );
  const day = t.language === 'en' ? ordinal(rule.monthDay) : rule.monthDay;
  return every === 1
    ? t('On the {day} of every month at {time}, {zone} time', { ...when, day })
    : t.count(
        every,
        'On the {day} of every {count} months at {time}, {zone} time',
        'On the {day} of every {count} months at {time}, {zone} time',
        { ...when, day },
      );
}

/** Why the platform paused one, or skipped a date. */
export function scheduleStopText(code: string): string {
  if (code === 'PERSON_LEFT')
    return phrase(
      'The person it belongs to is no longer an active member, so nobody was left for it to act as.',
    );
  if (code === 'FORBIDDEN')
    return phrase('The person it belongs to may no longer create this work.');
  return messageFor(code) ?? '';
}

/** Why the assistant named on repeating work did not start (ADR-043). The work itself was still made. */
export function scheduleRunStopText(code: string): string {
  if (code === 'FORBIDDEN') return phrase('The person it belongs to may no longer run assistants.');
  if (code === 'INVALID_STATE') return phrase('That assistant version is no longer published.');
  if (code === 'NOT_FOUND') return phrase('That assistant could not be found.');
  return messageFor(code) ?? '';
}

export type ScheduleDraft = {
  title: string;
  objective: string;
  projectId: string;
  agentVersionId: string;
  classification: string;
  criteria: string[];
  frequency: string;
  every: string;
  weekdays: string[];
  monthDay: string;
  startsOn: string;
  at: string;
  timeZone: string;
  dueInDays: string;
};

/** What a saved one held, as the form's own fields, for "Copy and change". */
export function scheduleDraftOf(schedule: {
  title: string;
  objective: string | null;
  projectId: string | null;
  agentVersionId: string | null;
  classification: string;
  completionCriteria: unknown;
  dueInDays: number | null;
  rule: Recurrence;
}): ScheduleDraft {
  const { rule } = schedule;
  const criteria = Array.isArray(schedule.completionCriteria) ? schedule.completionCriteria : [];
  return {
    title: schedule.title,
    objective: schedule.objective ?? '',
    projectId: schedule.projectId ?? '',
    agentVersionId: schedule.agentVersionId ?? '',
    classification: schedule.classification,
    criteria: criteria.map((one: { kind?: unknown }) => String(one.kind)),
    frequency: rule.frequency,
    every: String(rule.every),
    weekdays: rule.frequency === 'weekly' ? rule.weekdays.map(String) : [],
    monthDay: rule.frequency === 'monthly' ? String(rule.monthDay) : '',
    startsOn: rule.startsOn,
    at: rule.at,
    timeZone: rule.timeZone,
    dueInDays: schedule.dueInDays === null ? '' : String(schedule.dueInDays),
  };
}

export type ScheduleFormState = {
  code?: string;
  /** The refusal in the person's language, when that is not English. */
  message?: string;
  field?: 'title' | 'weekdays';
  values?: ScheduleDraft;
  /** Changes with each refusal, so the form starts again from what came back. */
  revision?: number;
};
