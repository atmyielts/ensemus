// A rule as plain form fields, and back, for "Copy and change" (ADR-072). The service reads what comes back
// as strictly as any other rule, so nothing here decides what a rule may say.
import type { RuleAction, RuleDefinition } from '@ensemus/domain/automation-rules';
import { ENGLISH, phrases, type Text } from './text';
import { WORK_STATUS_LABEL } from './work-view';

/** As many things as one rule may do, so the form never hides one a rule already has. */
export const RULE_STEPS = 5;

export const TRIGGER_WORDS = phrases([
  { value: 'overdue', label: 'Work is overdue' },
  { value: 'due_soon', label: 'Work is due soon' },
  { value: 'status_changed', label: 'Work changes status' },
  { value: 'owner_changed', label: 'Work gets a new owner' },
  { value: 'email_received', label: 'An email arrives in a shared inbox' },
  { value: 'webhook', label: 'Its web address is called' },
] as const);

export const ACTION_WORDS = phrases([
  { value: 'alert', label: 'Alert someone' },
  { value: 'reassign', label: 'Give the work to someone' },
  { value: 'comment', label: 'Add a comment' },
  { value: 'move_due', label: 'Move the due date later' },
  { value: 'create_work', label: 'Create work' },
] as const);

export type RuleStep = { kind: string; who: string; text: string; days: string };
export type RuleDraft = {
  name: string;
  trigger: string;
  days: string;
  to: string;
  emailCategory: string;
  projectId: string;
  classification: string;
  steps: RuleStep[];
};

export const EMPTY_STEP: RuleStep = { kind: '', who: 'owner', text: '', days: '1' };

function stepOf(action: RuleAction): RuleStep {
  switch (action.kind) {
    case 'reassign':
      return { ...EMPTY_STEP, kind: 'reassign', who: action.membershipId };
    case 'alert':
      return {
        ...EMPTY_STEP,
        kind: 'alert',
        who: action.to === 'member' ? action.membershipId : action.to,
      };
    case 'comment':
      return { ...EMPTY_STEP, kind: 'comment', text: action.body };
    case 'move_due':
      return { ...EMPTY_STEP, kind: 'move_due', days: String(action.days) };
    case 'create_work':
      return { ...EMPTY_STEP, kind: 'create_work', text: action.title };
  }
}

export function ruleDraftOf(
  name: string,
  { trigger, conditions, actions }: RuleDefinition,
): RuleDraft {
  return {
    name,
    trigger: trigger.kind,
    days: 'days' in trigger ? String(trigger.days) : '1',
    to: trigger.kind === 'status_changed' ? (trigger.to ?? '') : '',
    emailCategory: conditions.emailCategory ?? '',
    projectId: conditions.projectId ?? '',
    classification: conditions.classification ?? '',
    steps: actions.map(stepOf),
  };
}

/** Digits only, so a half-typed or empty box is refused and never read as another number. */
const whole = (value: string) => (/^\d{1,3}$/.test(value.trim()) ? Number(value) : null);

function actionOf({ kind, who, text, days }: RuleStep): Record<string, unknown> {
  if (kind === 'reassign') return { kind, membershipId: who };
  if (kind === 'alert')
    return who === 'owner' || who === 'rule_owner'
      ? { kind, to: who }
      : { kind, to: 'member', membershipId: who };
  if (kind === 'comment') return { kind, body: text };
  if (kind === 'move_due') return { kind, days: whole(days) };
  if (kind === 'create_work') return { kind, title: text };
  return { kind };
}

/** What the form says, in the shape the service checks. A step left on "Nothing more" is left out. */
export function ruleDefinitionOf(draft: RuleDraft): Record<string, unknown> {
  const { trigger } = draft;
  return {
    trigger: {
      kind: trigger,
      ...(trigger === 'overdue' || trigger === 'due_soon' ? { days: whole(draft.days) } : {}),
      ...(trigger === 'status_changed' ? { to: draft.to || null } : {}),
    },
    conditions: {
      ...(draft.projectId ? { projectId: draft.projectId } : {}),
      ...(draft.classification ? { classification: draft.classification } : {}),
      ...(trigger === 'email_received' && draft.emailCategory
        ? { emailCategory: draft.emailCategory }
        : {}),
    },
    actions: draft.steps.filter((step) => step.kind !== '').map(actionOf),
  };
}

const EMAIL_KINDS: Readonly<Record<string, string>> = phrases({
  invoice: 'When a shared inbox files an email as invoice',
  order: 'When a shared inbox files an email as order',
  complaint: 'When a shared inbox files an email as complaint',
  question: 'When a shared inbox files an email as question',
  other: 'When a shared inbox files an email as other',
});

function ruleWhen({ trigger, conditions }: RuleDefinition, t: Text): string {
  switch (trigger.kind) {
    case 'overdue':
      return trigger.days === 0
        ? t('When work is overdue')
        : t.count(trigger.days, 'When work is 1 day overdue', 'When work is {count} days overdue');
    case 'due_soon':
      return t.count(
        trigger.days,
        'When work is due within 1 day',
        'When work is due within {count} days',
      );
    case 'status_changed':
      return trigger.to
        ? t('When work becomes “{status}”', { status: t(WORK_STATUS_LABEL[trigger.to]) })
        : t('When work changes status');
    case 'owner_changed':
      return t('When work gets a new owner');
    case 'email_received':
      return t(
        EMAIL_KINDS[conditions.emailCategory ?? ''] ?? 'When an email arrives in a shared inbox',
      );
    case 'webhook':
      return t('When its web address is called');
  }
}

function ruleDoes(action: RuleAction, nameOf: (id: string) => string | undefined, t: Text): string {
  switch (action.kind) {
    case 'reassign': {
      const name = nameOf(action.membershipId);
      return name ? t('give it to {name}', { name }) : t('give it to someone who is not here now');
    }
    case 'alert': {
      if (action.to === 'owner') return t('alert its owner');
      if (action.to === 'rule_owner') return t('alert whoever saved this rule');
      const name = nameOf(action.membershipId);
      return name ? t('alert {name}', { name }) : t('alert someone who is not here now');
    }
    case 'comment':
      return t('add a comment');
    case 'move_due':
      return t.count(
        action.days,
        'move the due date 1 day later',
        'move the due date {count} days later',
      );
    case 'create_work':
      return t('make work titled "{title}"', { title: action.title });
  }
}

/**
 * What a rule does, in one line, in the language chosen. The service says the same in English, so this is asked
 * only for the others. With `inFull`, what a comment says follows, for someone about to save the rule.
 */
export function ruleSummary(
  definition: RuleDefinition,
  nameOf: (id: string) => string | undefined,
  t: Text = ENGLISH,
  inFull = false,
): string {
  const does = definition.actions.map((action) => ruleDoes(action, nameOf, t)).join(', ');
  const comments = inFull
    ? definition.actions.flatMap((action) =>
        action.kind === 'comment' ? [`\n${t('The comment: {text}', { text: action.body })}`] : [],
      )
    : [];
  return `${ruleWhen(definition, t)}: ${does}.${comments.join('')}`;
}
