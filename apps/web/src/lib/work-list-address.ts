// The work list's filters, order and view live in the address, so a view can be bookmarked or sent to
// someone. An address is untrusted: anything here that is not one of the choices is simply not a filter.
import { WORK_STATES, type WorkState } from '@ensemus/domain/work-unit';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MONTH = /^(20\d{2})-(0[1-9]|1[0-2])$/;

export const WORK_VIEWS = ['mine', 'given', 'list', 'board', 'calendar'] as const;
export type WorkView = (typeof WORK_VIEWS)[number];
export const WORK_SORTS = ['newest', 'due', 'status'] as const;
export type WorkSortChoice = (typeof WORK_SORTS)[number];
export const WORK_DUES = ['overdue', 'week'] as const;
export type WorkDueChoice = (typeof WORK_DUES)[number];

export type WorkListAddress = {
  view: WorkView;
  sort: WorkSortChoice;
  status?: WorkState;
  /** `me`, or one person's membership. */
  owner?: string;
  client?: string;
  project?: string;
  due?: WorkDueChoice;
  q?: string;
  cursor?: string;
  month?: string;
};

/** `?layout=` is another way to write `?view=`, and a table is the list. Links keep writing `view`. */
const LAYOUTS: Readonly<Record<string, WorkView>> = {
  table: 'list',
  board: 'board',
  calendar: 'calendar',
};

type Raw = Record<string, string | string[] | undefined>;
const LIST_ONLY = ['status', 'owner', 'client', 'project', 'due', 'q', 'sort', 'cursor', 'month'];

/** One person's own tasks, which have no filters. */
export const isOwn = ({ view }: Pick<WorkListAddress, 'view'>) =>
  view === 'mine' || view === 'given';

export function readWorkListAddress(raw: Raw): WorkListAddress {
  const one = (name: string) => {
    const value = raw[name];
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
  };
  const choice = <T extends string>(name: string, choices: readonly T[]) =>
    choices.find((item) => item === one(name));
  const id = (name: string) => {
    const value = one(name);
    return value && UUID.test(value) ? value.toLowerCase() : undefined;
  };
  const month = one('month');
  const asked = one('layout') ?? '';
  const layout = Object.hasOwn(LAYOUTS, asked) ? LAYOUTS[asked] : undefined;
  // Work opens on somebody's own tasks (ADR-084). An address that asks anything of the list is the list.
  const asksList = LIST_ONLY.some((name) => one(name) !== undefined);
  const address: WorkListAddress = {
    view: choice('view', WORK_VIEWS) ?? layout ?? (asksList ? 'list' : 'mine'),
    sort: choice('sort', WORK_SORTS) ?? 'newest',
  };
  const found = {
    status: choice('status', WORK_STATES),
    owner: one('owner') === 'me' ? 'me' : id('owner'),
    client: id('client'),
    project: id('project'),
    due: choice('due', WORK_DUES),
    q: one('q')?.slice(0, 200),
    cursor: one('cursor'),
    month: month && MONTH.test(month) ? month : undefined,
  };
  return Object.assign(
    address,
    Object.fromEntries(Object.entries(found).filter(([, value]) => value !== undefined)),
  );
}

/** Whether anything narrows the list. Its order and view do not. */
export const isFiltered = (address: WorkListAddress) =>
  Boolean(
    address.status ||
    address.owner ||
    address.client ||
    address.project ||
    address.due ||
    address.q,
  );

/**
 * The address of the same list with something changed. A place in a list belongs to one order and one set
 * of filters, and a month to the calendar, so neither is carried into anything else.
 */
export function workListHref(
  base: string,
  address: WorkListAddress,
  change: { [Key in keyof WorkListAddress]?: WorkListAddress[Key] | undefined } = {},
): string {
  const { cursor: _cursor, ...kept } = address;
  const next = { ...kept, ...change };
  if (next.view !== 'calendar') delete next.month;
  // One person's own tasks have no filters, so none is carried into an address that would not use them.
  if (next.view === 'mine') return `${base}/work`;
  if (next.view === 'given') return `${base}/work?view=given`;
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(next)) {
    const isDefault =
      (name === 'view' && value === 'list') || (name === 'sort' && value === 'newest');
    if (value && !isDefault) query.set(name, value);
  }
  const text = query.toString();
  return `${base}/work?${text || 'view=list'}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export type CalendarMonth = {
  /** `2026-12`. */
  key: string;
  previous: string;
  next: string;
  from: Date;
  to: Date;
  weeks: readonly (readonly { date: Date; key: string; inMonth: boolean }[])[];
};

const monthKey = (date: Date) => date.toISOString().slice(0, 7);

/** Whole weeks, Monday first, around one month. Due dates are whole UTC days, so the days here are too. */
export function calendarMonth(month: string | undefined, now: Date): CalendarMonth {
  const key = month && MONTH.test(month) ? month : monthKey(now);
  const first = new Date(`${key}-01T00:00:00.000Z`);
  const nextMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 1));
  const from = new Date(first.getTime() - ((first.getUTCDay() + 6) % 7) * DAY_MS);
  const weekCount = Math.ceil((nextMonth.getTime() - from.getTime()) / (7 * DAY_MS));
  return {
    key,
    previous: monthKey(new Date(first.getTime() - DAY_MS)),
    next: monthKey(nextMonth),
    from,
    to: new Date(from.getTime() + weekCount * 7 * DAY_MS),
    weeks: Array.from({ length: weekCount }, (_, week) =>
      Array.from({ length: 7 }, (__, day) => {
        const date = new Date(from.getTime() + (week * 7 + day) * DAY_MS);
        return {
          date,
          key: date.toISOString().slice(0, 10),
          inMonth: date >= first && date < nextMonth,
        };
      }),
    ),
  };
}
