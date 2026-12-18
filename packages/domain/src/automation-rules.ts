// Rules that act on work by themselves (ADR-053). Pure: what a rule may say, how it is checked, how a plain
// sentence becomes a draft for a person to review, and which work a time trigger picks. No database here.
import { WORK_STATES, type WorkState } from './work-unit';

export const MAX_RULES = 50;
export const MAX_ACTIONS = 5;
/** One rule never acts on more than this many pieces of work in one pass. */
export const FIRINGS_PER_PASS = 50;
const DAY_MS = 86_400_000;

export type RuleTrigger =
  | { kind: 'overdue'; days: number }
  | { kind: 'due_soon'; days: number }
  | { kind: 'status_changed'; to: WorkState | null }
  | { kind: 'owner_changed' }
  | { kind: 'email_received' }
  | { kind: 'webhook' };

/** Who an alert goes to: the work's owner, the rule's own person, or one named member. */
export type AlertTarget =
  { to: 'owner' } | { to: 'rule_owner' } | { to: 'member'; membershipId: string };

export type RuleAction =
  | { kind: 'reassign'; membershipId: string }
  | ({ kind: 'alert' } & AlertTarget)
  | { kind: 'comment'; body: string }
  | { kind: 'move_due'; days: number }
  | { kind: 'create_work'; title: string };

export const EMAIL_CATEGORIES = ['invoice', 'order', 'complaint', 'question', 'other'] as const;
export type RuleConditions = {
  projectId?: string;
  classification?: 'public' | 'internal';
  /** For an email rule: only mail the triage assistant filed as this kind (ADR-054). */
  emailCategory?: (typeof EMAIL_CATEGORIES)[number];
};

export type RuleDefinition = {
  trigger: RuleTrigger;
  conditions: RuleConditions;
  actions: RuleAction[];
};

export const TRIGGER_KINDS = [
  'overdue',
  'due_soon',
  'status_changed',
  'owner_changed',
  'email_received',
  'webhook',
] as const;

/** Triggers about a piece of work that already exists. The others bring something new. */
export const WORK_TRIGGERS: ReadonlySet<RuleTrigger['kind']> = new Set([
  'overdue',
  'due_soon',
  'status_changed',
  'owner_changed',
]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const days = (value: unknown) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 365 ? value : null;
const cleanText = (value: unknown, max: number) => {
  if (typeof value !== 'string') return null;
  const text = value.replace(/\p{Cc}/gu, ' ').trim();
  return text.length > 0 && text.length <= max ? text : null;
};

function parseTrigger(raw: unknown): RuleTrigger | null {
  if (!isRecord(raw)) return null;
  switch (raw.kind) {
    case 'overdue':
    case 'due_soon': {
      const n = days(raw.days);
      return n === null ? null : { kind: raw.kind, days: n };
    }
    case 'status_changed': {
      if (raw.to === null || raw.to === undefined) return { kind: 'status_changed', to: null };
      return (WORK_STATES as readonly unknown[]).includes(raw.to)
        ? { kind: 'status_changed', to: raw.to as WorkState }
        : null;
    }
    case 'owner_changed':
    case 'email_received':
    case 'webhook':
      return { kind: raw.kind };
    default:
      return null;
  }
}

function parseAction(raw: unknown): RuleAction | null {
  if (!isRecord(raw)) return null;
  switch (raw.kind) {
    case 'reassign':
      return typeof raw.membershipId === 'string' && UUID.test(raw.membershipId)
        ? { kind: 'reassign', membershipId: raw.membershipId.toLowerCase() }
        : null;
    case 'alert':
      if (raw.to === 'owner' || raw.to === 'rule_owner') return { kind: 'alert', to: raw.to };
      return raw.to === 'member' &&
        typeof raw.membershipId === 'string' &&
        UUID.test(raw.membershipId)
        ? { kind: 'alert', to: 'member', membershipId: raw.membershipId.toLowerCase() }
        : null;
    case 'comment': {
      const body = cleanText(raw.body, 1000);
      return body ? { kind: 'comment', body } : null;
    }
    case 'move_due': {
      const n = days(raw.days);
      return n === null || n === 0 ? null : { kind: 'move_due', days: n };
    }
    case 'create_work': {
      const title = cleanText(raw.title, 200);
      return title ? { kind: 'create_work', title } : null;
    }
    default:
      return null;
  }
}

/**
 * A whole rule, checked. Work triggers act on the work; email and webhook triggers bring something new,
 * so they can only make work and say so. Null when anything is wrong.
 */
export function parseRuleDefinition(raw: unknown): RuleDefinition | null {
  if (!isRecord(raw)) return null;
  const trigger = parseTrigger(raw.trigger);
  if (!trigger || !Array.isArray(raw.actions)) return null;
  if (raw.actions.length === 0 || raw.actions.length > MAX_ACTIONS) return null;
  const actions: RuleAction[] = [];
  for (const item of raw.actions) {
    const action = parseAction(item);
    if (!action) return null;
    actions.push(action);
  }
  const onWork = WORK_TRIGGERS.has(trigger.kind);
  const makes = actions.filter((action) => action.kind === 'create_work').length;
  if (onWork && makes > 0) return null;
  if (
    !onWork &&
    (makes !== 1 || actions.some((a) => a.kind === 'reassign' || a.kind === 'move_due'))
  )
    return null;
  const conditions: RuleConditions = {};
  const rawConditions = isRecord(raw.conditions) ? raw.conditions : {};
  if (typeof rawConditions.projectId === 'string') {
    if (!UUID.test(rawConditions.projectId)) return null;
    conditions.projectId = rawConditions.projectId.toLowerCase();
  }
  if (rawConditions.classification === 'public' || rawConditions.classification === 'internal')
    conditions.classification = rawConditions.classification;
  else if (rawConditions.classification !== undefined) return null;
  if (rawConditions.emailCategory !== undefined) {
    if (
      trigger.kind !== 'email_received' ||
      !(EMAIL_CATEGORIES as readonly unknown[]).includes(rawConditions.emailCategory)
    )
      return null;
    conditions.emailCategory = rawConditions.emailCategory as (typeof EMAIL_CATEGORIES)[number];
  }
  return { trigger, conditions, actions };
}

/** The key that makes a rule act once per occurrence. A due date moved later arms it again. */
export function timeFireKey(trigger: RuleTrigger, dueAt: Date): string {
  return `${trigger.kind}:${dueAt.toISOString()}`;
}
export const eventFireKey = (eventId: string) => `event:${eventId}`;

/** The window a time trigger looks in: due before `before`, and, for due_soon, not yet due. */
export function timeWindow(
  trigger: RuleTrigger,
  now: Date,
): { after: Date | null; before: Date } | null {
  if (trigger.kind === 'overdue')
    return { after: null, before: new Date(now.getTime() - trigger.days * DAY_MS) };
  if (trigger.kind === 'due_soon')
    return { after: now, before: new Date(now.getTime() + trigger.days * DAY_MS) };
  return null;
}

/** Fills {title} and {from} in a title from what arrived. Never longer than a work title may be. */
export function fillTitle(template: string, values: { title?: string; from?: string }): string {
  const filled = template
    .replaceAll('{title}', values.title ?? '')
    .replaceAll('{from}', values.from ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  return (filled || 'New request').slice(0, 200);
}

// --- Plain words

export type Member = { membershipId: string; name: string; email?: string };
export type DraftResult =
  | { ok: true; definition: RuleDefinition; name: string }
  | { ok: false; reason: 'NO_TRIGGER' | 'NO_ACTION' | 'UNKNOWN_PERSON' | 'INVALID' };

const NUMBER_WORDS: Record<string, number> = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  ten: 10,
  fourteen: 14,
  thirty: 30,
};
const count = (word: string | undefined) =>
  word === undefined ? null : /^\d+$/.test(word) ? Number(word) : (NUMBER_WORDS[word] ?? null);

function findMember(phrase: string, members: readonly Member[]): Member | null {
  const wanted = phrase.trim().replace(/^@/, '').toLowerCase();
  if (!wanted) return null;
  const exact = members.filter(
    (m) => m.name.toLowerCase() === wanted || m.email?.toLowerCase() === wanted,
  );
  if (exact.length === 1) return exact[0]!;
  const first = members.filter((m) => m.name.toLowerCase().split(/\s+/)[0] === wanted);
  return first.length === 1 ? first[0]! : null;
}

const STATUS_WORDS: Record<string, WorkState> = {
  blocked: 'blocked',
  failed: 'failed',
  done: 'completed',
  completed: 'completed',
  finished: 'completed',
  cancelled: 'cancelled',
  canceled: 'cancelled',
  running: 'running',
  'waiting for approval': 'awaiting_approval',
};

/**
 * Reads a plain sentence into a draft rule, for a person to check before it is saved. A fixed phrase
 * reader, not a model: "If overdue 2 days, reassign to Aziz and alert", "When due in 3 days, alert the
 * owner", "When status changes to blocked, alert me", "When an email arrives, create work". Anything it
 * cannot read is refused with a reason, never guessed.
 */
export function draftRuleFromWords(text: string, members: readonly Member[]): DraftResult {
  const sentence = text.toLowerCase().replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
  if (!sentence || sentence.length > 300) return { ok: false, reason: 'INVALID' };
  const [head = '', ...rest] = sentence.split(/,|\bthen\b/);
  const tail = rest.join(',');

  let trigger: RuleTrigger | null = null;
  let m: RegExpExecArray | null;
  if ((m = /\boverdue(?: (?:by|for))? (\d+|[a-z]+) days?\b/.exec(head)))
    trigger = count(m[1]) === null ? null : { kind: 'overdue', days: count(m[1])! };
  else if (/\boverdue\b/.test(head)) trigger = { kind: 'overdue', days: 0 };
  else if ((m = /\bdue (?:in|within) (\d+|[a-z]+) days?\b/.exec(head)))
    trigger = count(m[1]) === null ? null : { kind: 'due_soon', days: count(m[1])! };
  else if (/\bdue tomorrow\b/.test(head)) trigger = { kind: 'due_soon', days: 1 };
  else if ((m = /\bstatus (?:changes|becomes|is set) to ([a-z ]+)$/.exec(head.trim()))) {
    const to = STATUS_WORDS[m[1]!.trim()];
    trigger = to ? { kind: 'status_changed', to } : null;
  } else if (/\bstatus changes\b/.test(head)) trigger = { kind: 'status_changed', to: null };
  else if (/\bowner changes\b|\breassigned\b/.test(head)) trigger = { kind: 'owner_changed' };
  else if (/\b(?:an? )?e-?mail (?:arrives|comes in|is received)\b/.test(head))
    trigger = { kind: 'email_received' };
  else if (/\bwebhook\b/.test(head)) trigger = { kind: 'webhook' };
  if (!trigger) return { ok: false, reason: 'NO_TRIGGER' };

  const actions: RuleAction[] = [];
  for (const part of tail
    .split(/\band\b|;/)
    .map((p) => p.trim())
    .filter(Boolean)) {
    if ((m = /^(?:re)?assign(?: it)? to (.+)$/.exec(part))) {
      const member = findMember(m[1]!, members);
      if (!member) return { ok: false, reason: 'UNKNOWN_PERSON' };
      actions.push({ kind: 'reassign', membershipId: member.membershipId });
    } else if ((m = /^(?:alert|notify|tell)(?: (.+))?$/.exec(part))) {
      const who = (m[1] ?? 'the owner').replace(/^the /, '').trim();
      if (who === 'owner' || who === 'them' || who === 'it')
        actions.push({ kind: 'alert', to: 'owner' });
      else if (who === 'me') actions.push({ kind: 'alert', to: 'rule_owner' });
      else {
        const member = findMember(who, members);
        if (!member) return { ok: false, reason: 'UNKNOWN_PERSON' };
        actions.push({ kind: 'alert', to: 'member', membershipId: member.membershipId });
      }
    } else if (
      (m = /^(?:move|push) (?:the )?due(?: date)? (?:by )?(\d+|[a-z]+) days?(?: later)?$/.exec(
        part,
      ))
    ) {
      const n = count(m[1]);
      if (!n) return { ok: false, reason: 'INVALID' };
      actions.push({ kind: 'move_due', days: n });
    } else if ((m = /^(?:add a )?comment:? (.+)$/.exec(part))) {
      actions.push({ kind: 'comment', body: m[1]!.slice(0, 1000) });
    } else if (/^(?:create|make|open) (?:a )?(?:piece of )?work\b/.test(part)) {
      actions.push({
        kind: 'create_work',
        title: trigger.kind === 'email_received' ? '{title}' : 'New request: {title}',
      });
    } else {
      return { ok: false, reason: 'NO_ACTION' };
    }
  }
  if (actions.length === 0) return { ok: false, reason: 'NO_ACTION' };
  const definition = parseRuleDefinition({ trigger, conditions: {}, actions });
  if (!definition) return { ok: false, reason: 'INVALID' };
  return { ok: true, definition, name: text.trim().slice(0, 80) };
}

/** What a rule does, in one line, for the rules page. */
export function describeRule(definition: RuleDefinition, nameOf: (id: string) => string): string {
  const t = definition.trigger;
  const when =
    t.kind === 'overdue'
      ? t.days === 0
        ? 'When work is overdue'
        : `When work is ${t.days} day${t.days === 1 ? '' : 's'} overdue`
      : t.kind === 'due_soon'
        ? `When work is due within ${t.days} day${t.days === 1 ? '' : 's'}`
        : t.kind === 'status_changed'
          ? t.to
            ? `When work becomes ${t.to.replace('_', ' ')}`
            : 'When work changes status'
          : t.kind === 'owner_changed'
            ? 'When work gets a new owner'
            : t.kind === 'email_received'
              ? definition.conditions.emailCategory
                ? `When a shared inbox files an email as ${definition.conditions.emailCategory}`
                : 'When an email arrives in a shared inbox'
              : 'When its web address is called';
  const what = definition.actions.map((a) => {
    switch (a.kind) {
      case 'reassign':
        return `give it to ${nameOf(a.membershipId)}`;
      case 'alert':
        return a.to === 'owner'
          ? 'alert its owner'
          : a.to === 'rule_owner'
            ? 'alert you'
            : `alert ${nameOf(a.membershipId)}`;
      case 'comment':
        return 'add a comment';
      case 'move_due':
        return `move the due date ${a.days} day${a.days === 1 ? '' : 's'} later`;
      case 'create_work':
        return `make work titled "${a.title}"`;
    }
  });
  return `${when}: ${what.join(', ')}.`;
}
