// Why an assistant's version is at its stage, said in the person's language. The application layer answers with a
// finished English sentence (packages/application/src/ai/track-record.ts), so its numbers are read back out of it.
import { phrases, type Text } from '../../lib/text';

const REASONS: readonly string[] = phrases([
  'People turned down {count} of its {total} requests.',
  'A person stopped {count} of its runs.',
  '{count} of the {total} ended runs needed before there is a record.',
  '{count} of {total} ended runs finished with an answer that passed its checks, and nobody turned down a request or stopped a run.',
  '{count} of {total} ended runs finished with an answer that passed its checks.',
  '{count} ended runs are needed before it can be steady.',
  'At least {count}% need to finish that way before it can be steady.',
]);

/** A sentence that matches none of these is shown as it came. */
export function trackRecordReason(reason: string, t: Text): string {
  const bare = reason.replaceAll(/\d+/g, '#');
  const found = REASONS.find((each) => each.replaceAll(/\{\w+\}/g, '#') === bare);
  if (!found) return reason;
  const numbers = reason.match(/\d+/g) ?? [];
  const names = [...found.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? '');
  return t(found, Object.fromEntries(names.map((name, at) => [name, numbers[at] ?? ''])));
}
