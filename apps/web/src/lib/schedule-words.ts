// How a repeat rule reads to a person, and what a form keeps of one after a refusal.
import type { Recurrence } from '@ensemus/domain/recurrence';
import { messageFor } from './messages';

export const WEEKDAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

const listed = (words: readonly string[]) =>
  words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

function ordinal(day: number) {
  const teen = day % 100 >= 11 && day % 100 <= 13;
  const ending = teen ? 'th' : (['th', 'st', 'nd', 'rd'][day % 10] ?? 'th');
  return `${day}${ending}`;
}

/** Such as “Every Monday and Friday at 09:00, Asia/Tashkent time”. */
export function describeRule(rule: Recurrence): string {
  const when = `at ${rule.at}, ${rule.timeZone.replaceAll('_', ' ')} time`;
  if (rule.frequency === 'daily')
    return `${rule.every === 1 ? 'Every day' : `Every ${rule.every} days`} ${when}`;
  if (rule.frequency === 'weekly') {
    const days = listed(rule.weekdays.map((day) => WEEKDAY_NAMES[day - 1] ?? ''));
    return `${rule.every === 1 ? `Every ${days}` : `Every ${rule.every} weeks on ${days}`} ${when}`;
  }
  const day = rule.monthDay === 31 ? 'the last day' : `the ${ordinal(rule.monthDay)}`;
  return `On ${day} of ${rule.every === 1 ? 'every month' : `every ${rule.every} months`} ${when}`;
}

/** Why the platform paused one, or skipped a date. */
export function scheduleStopText(code: string): string {
  if (code === 'PERSON_LEFT')
    return 'The person it belongs to is no longer an active member, so nobody was left for it to act as.';
  if (code === 'FORBIDDEN') return 'The person it belongs to may no longer create this work.';
  return messageFor(code) ?? '';
}

/** Why the assistant named on repeating work did not start (ADR-043). The work itself was still made. */
export function scheduleRunStopText(code: string): string {
  if (code === 'FORBIDDEN') return 'The person it belongs to may no longer run assistants.';
  if (code === 'INVALID_STATE') return 'That assistant version is no longer published.';
  if (code === 'NOT_FOUND') return 'That assistant could not be found.';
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

export type ScheduleFormState = {
  code?: string;
  field?: 'title' | 'weekdays';
  values?: ScheduleDraft;
  /** Changes with each refusal, so the form starts again from what came back. */
  revision?: number;
};
