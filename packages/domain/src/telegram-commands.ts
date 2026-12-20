// Working from Telegram (ADR-052). Pure: which words are a command, what a reference code looks like, and
// every sentence the bot says. Nothing here reads a database or Telegram.
import { randomInt } from 'node:crypto';

export const TELEGRAM_COMMAND_KINDS = [
  'new',
  'list',
  'reply',
  'approve',
  'reject',
  'help',
  // Your own assistant (ADR-079 D7). `heard` is never typed: it is what a voice message was understood as.
  'ask',
  'heard',
  'yes',
] as const;
export type TelegramCommandKind = (typeof TELEGRAM_COMMAND_KINDS)[number];

/** Five characters a person can read back from a phone: no 0/O, 1/I/L. */
export const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const REF_LENGTH = 5;
/** A code answers for a day, then the person asks for /list again. */
export const REF_TTL_MS = 24 * 60 * 60 * 1000;
/** What /list shows at most, so one reply stays one message. */
export const LIST_LIMIT = 10;
export const MAX_COMMAND_BODY = 2000;
/** One person's chat cannot queue more than this in an hour. The rest are answered once and dropped. */
export const COMMANDS_PER_HOUR = 60;

export type TelegramCommand =
  | { kind: 'new'; title: string }
  | { kind: 'list' }
  | { kind: 'reply'; ref: string; body: string }
  | { kind: 'approve'; ref: string }
  | { kind: 'reject'; ref: string; reason: string }
  | { kind: 'help' }
  | { kind: 'ask'; body: string }
  | { kind: 'yes' };

const REF = new RegExp(`^[${REF_ALPHABET}]{${REF_LENGTH}}$`);

export function isRefCode(value: string): boolean {
  return REF.test(value);
}

export function newRefCode(): string {
  let code = '';
  for (let i = 0; i < REF_LENGTH; i += 1) code += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return code;
}

// Control characters other than a line break never reach a title or a comment.
const clean = (text: string) =>
  text
    .replace(/[^\P{Cc}\n]/gu, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();

/**
 * Reads one message. Commands may carry the bot's name (`/new@SomeBot`), as Telegram adds it in groups;
 * only private chats ever reach here. Anything else is null, and the bot answers with help.
 */
export function parseTelegramCommand(raw: string | undefined | null): TelegramCommand | null {
  if (typeof raw !== 'string') return null;
  const text = raw.slice(0, MAX_COMMAND_BODY + 40).trim();
  const match = /^\/([a-z]+)(?:@[A-Za-z0-9_]{1,64})?(?:\s+([\s\S]*))?$/i.exec(text);
  if (!match) return null;
  const word = match[1]!.toLowerCase();
  const rest = clean(match[2] ?? '');
  switch (word) {
    case 'new': {
      const title = rest.split('\n')[0]!.trim().slice(0, 200);
      return title ? { kind: 'new', title } : null;
    }
    case 'ask': {
      const body = rest.slice(0, MAX_COMMAND_BODY);
      return body ? { kind: 'ask', body } : null;
    }
    case 'yes':
      return { kind: 'yes' };
    case 'list':
      return { kind: 'list' };
    case 'help':
    case 'start':
      return { kind: 'help' };
    case 'reply':
    case 'approve':
    case 'reject': {
      const [first = '', ...others] = rest.split(/\s+/);
      const ref = first.toUpperCase();
      if (!isRefCode(ref)) return null;
      const body = clean(rest.slice(first.length)).slice(0, MAX_COMMAND_BODY);
      if (word === 'approve') return others.length === 0 ? { kind: 'approve', ref } : null;
      if (!body) return null;
      return word === 'reply'
        ? { kind: 'reply', ref, body }
        : { kind: 'reject', ref, reason: body };
    }
    default:
      return null;
  }
}

/** Why a command was not carried out, as a code the person sees in the reply and in the record. */
export const TELEGRAM_REFUSALS = [
  'NOT_ENABLED',
  'PERSON_LEFT',
  'REF_UNKNOWN',
  'REF_EXPIRED',
  'NOT_ALLOWED',
  'DECIDE_ON_WEB',
  'STALE',
  'NO_ASSISTANT',
  'NOTHING_HEARD',
  'FAILED',
] as const;
export type TelegramRefusal = (typeof TELEGRAM_REFUSALS)[number];

export const TELEGRAM_HELP = [
  'Commands:',
  '/ask <what you need> - ask your assistant',
  '/new <title> - new work for you',
  '/list - what waits for you, with codes',
  '/reply <code> <text> - comment on that work',
  '/approve <code> - approve that step',
  '/reject <code> <reason> - reject that step',
].join('\n');

export const TELEGRAM_NOT_ENABLED =
  'Commands are not turned on for this chat. Turn them on from your alerts page in Ensemus.';

const REFUSAL_TEXT: Record<TelegramRefusal, string> = {
  NOT_ENABLED: TELEGRAM_NOT_ENABLED,
  PERSON_LEFT: 'You are no longer a member there, so nothing was done.',
  REF_UNKNOWN: 'No item has that code. Send /list for current codes.',
  REF_EXPIRED: 'That code has expired. Send /list for current codes.',
  NOT_ALLOWED: 'You cannot do that. Nothing was changed.',
  DECIDE_ON_WEB: 'This step has to be decided in Ensemus itself. Open your inbox there.',
  NO_ASSISTANT: 'Your company’s assistants are not ready yet. Ask an owner or admin.',
  NOTHING_HEARD: 'There is no recent voice message to act on. Send it again, then /yes.',
  STALE: 'That step changed after you were shown it, or was already decided. Send /list again.',
  FAILED: 'That did not work. Nothing was changed. Try again in Ensemus.',
};

export function refusalText(code: TelegramRefusal): string {
  return REFUSAL_TEXT[code];
}

export type ListedItem =
  | { kind: 'approval'; ref: string; workTitle: string; step: string }
  | { kind: 'work'; ref: string; workTitle: string; dueOn: string | null };

/** The /list reply. Only sent when the company has allowed work titles in Telegram. */
export function listText(items: readonly ListedItem[]): string {
  if (items.length === 0) return 'Nothing waits for you right now.';
  const lines = items.map((item) =>
    item.kind === 'approval'
      ? `${item.ref} - decide: ${item.workTitle} (${item.step})`
      : `${item.ref} - ${item.workTitle}${item.dueOn ? `, due ${item.dueOn}` : ''}`,
  );
  return [...lines, '', 'Codes work for a day.'].join('\n');
}

export const DONE_TEXT = {
  new: 'Added to your work in Ensemus.',
  reply: 'Comment added.',
  approve: 'Approved.',
  reject: 'Rejected.',
  ask: 'Your assistant is working on it. The answer will be in Ensemus, and anything it wants to send waits for approval.',
} as const;

/** Said back to the person who spoke, so nothing is done on a misheard word. */
export const heardText = (words: string) =>
  `I heard:\n“${words}”\n\nSend /yes within 10 minutes to do it.`;

export const VOICE_NOT_HEARD =
  'I could not make that out. Try again, or write /ask and what you need.';
export const VOICE_TOO_LONG = 'That is too long. Keep a voice message under two minutes.';
export const VOICE_OFF = 'Voice messages are not turned on here. Write /ask and what you need.';
