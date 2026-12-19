// A rule as plain form fields, and back, for "Copy and change" (ADR-072). The service reads what comes back
// as strictly as any other rule, so nothing here decides what a rule may say.
import type { RuleAction, RuleDefinition } from '@ensemus/domain/automation-rules';

/** As many things as one rule may do, so the form never hides one a rule already has. */
export const RULE_STEPS = 5;

export const TRIGGER_WORDS = [
  { value: 'overdue', label: 'Work is overdue' },
  { value: 'due_soon', label: 'Work is due soon' },
  { value: 'status_changed', label: 'Work changes status' },
  { value: 'owner_changed', label: 'Work gets a new owner' },
  { value: 'email_received', label: 'An email arrives in a shared inbox' },
  { value: 'webhook', label: 'Its web address is called' },
] as const;

export const ACTION_WORDS = [
  { value: 'alert', label: 'Alert someone' },
  { value: 'reassign', label: 'Give the work to someone' },
  { value: 'comment', label: 'Add a comment' },
  { value: 'move_due', label: 'Move the due date later' },
  { value: 'create_work', label: 'Create work' },
] as const;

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
