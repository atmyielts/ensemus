// Words both sharing pages use. Some values are shown in English exactly as they are stored, with the first letter
// raised by the style, so English keeps the value and the other languages get words for it.
import { phrases, type Text } from '@/lib/text';

export const ITEM_KINDS = phrases({
  work_summary: 'Work summary',
  artifact: 'File',
  status_update: 'Status update',
} as const);

const STORED: Readonly<Record<string, string>> = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
  pending: 'Waiting for an answer',
  accepted: 'Accepted',
  rejected: 'Declined',
  queued: 'Waiting to be sent',
  delivered: 'Delivered',
  refused: 'Not sent',
  withdrawn: 'Withdrawn',
});

export const storedWords = (value: string, t: Text) =>
  t.language === 'en' ? value : t(STORED[value] ?? value);

/** Raises the first letter of a stored value. Translated words have their own, and only where they need one. */
export const storedClass = (t: Text) => (t.language === 'en' ? 'capitalize' : undefined);
