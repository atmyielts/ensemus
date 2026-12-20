// What the live parts of the workspace say and when they hold back. Pure, so each choice can be tested.

import { ENGLISH, type Text } from './text';

export type LiveCounts = { unread: number; waiting: number };
export type LiveWorkspaceState = LiveCounts & { stamp: string };

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

/** Reads one message, or nothing when it is not exactly that. */
export function readWorkspaceState(data: string): LiveWorkspaceState | null {
  try {
    const value = JSON.parse(data) as Partial<LiveWorkspaceState> | null;
    return value &&
      isCount(value.unread) &&
      isCount(value.waiting) &&
      typeof value.stamp === 'string'
      ? { unread: value.unread, waiting: value.waiting, stamp: value.stamp }
      : null;
  } catch {
    return null;
  }
}

const decisions = (count: number, t: Text) =>
  t.count(count, '1 decision is waiting for you.', '{count} decisions are waiting for you.');
const notices = (count: number, t: Text) =>
  t.count(count, '1 unread item in your inbox.', '{count} unread items in your inbox.');

/**
 * What a screen reader hears when the counts move. Only more to do is worth a word: a count going down is
 * usually this same person dealing with it, and they know.
 */
export function newsSentence(before: LiveCounts, after: LiveCounts, t: Text = ENGLISH): string {
  return [
    ...(after.waiting > before.waiting ? [decisions(after.waiting, t)] : []),
    ...(after.unread > before.unread ? [notices(after.unread, t)] : []),
  ].join(' ');
}

const TYPES_NOTHING = new Set(['submit', 'button', 'reset', 'hidden', 'image']);

/**
 * Whether changing the page now would get in someone's way: they are in a field, have a panel with a form
 * or a dialog open, or have written something they have not sent.
 */
export function isInTheMiddle(page: Document): boolean {
  const focused = page.activeElement;
  if (focused?.matches('textarea, select, [contenteditable="true"]')) return true;
  if (focused?.matches('input') && !TYPES_NOTHING.has((focused as HTMLInputElement).type))
    return true;
  if (page.querySelector('main details[open] form, [role="dialog"], dialog[open]')) return true;
  return [...page.querySelectorAll<HTMLTextAreaElement>('main textarea')].some(
    (field) => field.value !== field.defaultValue,
  );
}
