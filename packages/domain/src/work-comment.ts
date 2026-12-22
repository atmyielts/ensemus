// Comments on a piece of work. Pure rules, so the page, the service and the tests agree on them.
import { canDeleteFile, type WorkState } from './work-unit';

/** The database holds the same two limits (0820). */
export const MAX_COMMENT_LENGTH = 4000;
export const MAX_COMMENT_MENTIONS = 20;

/** Someone was named in a comment. The target is the work, whose own page checks access when it opens. */
export const NOTIFY_WORK_MENTIONED = 'work.mentioned';
/** A colleague's comment on work somebody else gave them. */
export const NOTIFY_WORK_ANSWERED = 'work.answered';

export const WORK_COMMENT_ADDED = 'work.comment_added';
export const WORK_COMMENT_EDITED = 'work.comment_edited';
export const WORK_COMMENT_DELETED = 'work.comment_deleted';

/** Also the ledger's target type, so a deleted comment stays deleted after a restore (ADR-026). */
export const TOMBSTONE_WORK_COMMENT = 'work_comment';

/**
 * Whether a comment may be changed or removed by the person who wrote it. The same rule as a file: what
 * finished or paused work holds is its record, and stopped work can still have things taken off it.
 */
export function canChangeComment(state: WorkState): boolean {
  return canDeleteFile(state);
}

const isWordCharacter = (value: string | undefined) =>
  value !== undefined && /[\p{L}\p{N}_]/u.test(value);

/**
 * The people a comment names by writing @ and their full name. The longest name wins, so "@Ana Maria
 * Silva" is not also "@Ana Maria". A name two people share picks nobody: guessing would tell the wrong
 * one, and the list of people beside the comment can name exactly one of them.
 */
export function mentionedIn(
  body: string,
  people: readonly { membershipId: string; name: string }[],
): string[] {
  const byName = new Map<string, string[]>();
  for (const person of people) {
    const name = person.name.trim().toLowerCase();
    if (name) byName.set(name, [...(byName.get(name) ?? []), person.membershipId]);
  }
  const names = [...byName.keys()].sort((a, b) => b.length - a.length);
  const text = body.toLowerCase();
  const found = new Set<string>();
  for (let at = text.indexOf('@'); at !== -1; at = text.indexOf('@', at + 1)) {
    // An address, such as ana@example.invalid, is not a mention.
    if (isWordCharacter(text[at - 1])) continue;
    const name = names.find(
      (candidate) =>
        text.startsWith(candidate, at + 1) && !isWordCharacter(text[at + 1 + candidate.length]),
    );
    const matches = name ? byName.get(name) : undefined;
    if (matches?.length === 1) found.add(matches[0]!);
  }
  return [...found];
}
