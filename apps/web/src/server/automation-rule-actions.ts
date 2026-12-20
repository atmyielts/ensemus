'use server';

// Rules (ADR-053). Each action resolves the person again from the session; the service and the database
// both check they are an owner or admin.
import { AppError, canonicalId } from '@ensemus/application';
import {
  createRule,
  draftRule,
  listRuleMembers,
  removeRule,
  replaceRule,
  setRuleActive,
} from '@ensemus/application/automation-rules';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { RULE_STEPS, ruleDefinitionOf, ruleSummary, type RuleDraft } from '@/lib/rule-words';
import { getText, inWords } from './language';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/rules`;
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

export type RuleFormState = {
  code?: string;
  message?: string;
  draft?: string;
  /** The draft in plain words, for the person to check. */
  summary?: string;
  hookToken?: string;
  reason?: string;
};

/** Reads a sentence into a draft, shown back for the person to check and save. */
export async function draftRuleAction(
  organizationId: string,
  _previous: RuleFormState,
  form: FormData,
): Promise<RuleFormState> {
  const { context, database } = await requireTenant(organizationId);
  try {
    const result = await draftRule(database, context, text(form, 'words'));
    if (!result.ok) return { reason: result.reason };
    const draft = JSON.stringify({ name: result.name, ...result.definition });
    const t = await getText();
    const people = await listRuleMembers(database, context);
    const nameOf = (id: string) => people.find((one) => one.membershipId === id)?.name;
    return { draft, summary: ruleSummary(result.definition, nameOf, t, true) };
  } catch (error) {
    return inWords({ code: codeOf(error) });
  }
}

/** Saves a checked draft. A webhook rule's address is shown once. */
export async function saveRuleAction(
  organizationId: string,
  _previous: RuleFormState,
  form: FormData,
): Promise<RuleFormState> {
  const { context, database } = await requireTenant(organizationId);
  try {
    const draft = JSON.parse(text(form, 'draft')) as Record<string, unknown>;
    const { hookToken } = await createRule(database, context, {
      name: text(form, 'name') || draft.name,
      definition: draft,
      sourceText: text(form, 'words'),
    });
    return hookToken ? { hookToken } : { draft: '' };
  } catch (error) {
    getRuntime().log.info('rules.save_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error) });
  }
}

export type ReplaceRuleState = {
  code?: string;
  message?: string;
  hookToken?: string;
  values?: RuleDraft;
  /** Changes with each refusal, so the form starts again from what came back. */
  revision?: number;
};

/** What the form said, kept whole so a refusal gives it back. The service decides what a rule may say. */
function valuesOf(form: FormData): RuleDraft {
  const field = (name: string) => text(form, name).slice(0, 1001);
  return {
    name: field('name'),
    trigger: field('trigger'),
    days: field('days'),
    to: field('to'),
    emailCategory: field('emailCategory'),
    projectId: field('projectId'),
    classification: field('classification'),
    steps: Array.from({ length: RULE_STEPS }, (_, index) => ({
      kind: field(`kind${index}`),
      who: field(`who${index}`),
      text: field(`text${index}`),
      days: field(`days${index}`),
    })),
  };
}

export type NewRuleState = ReplaceRuleState & { start?: RuleStart };
/** A rule waits for its person, unless they chose to start it now. */
export type RuleStart = 'ask' | 'now';

/** A new rule from the form. "Ask me first" saves it paused, and nothing happens until someone turns it on. */
export async function createRuleAction(
  organizationId: string,
  previous: NewRuleState,
  form: FormData,
): Promise<NewRuleState> {
  const { context, database } = await requireTenant(organizationId);
  const values = valuesOf(form);
  const start: RuleStart = text(form, 'start') === 'now' ? 'now' : 'ask';
  try {
    const { hookToken } = await createRule(
      database,
      context,
      { name: values.name, definition: ruleDefinitionOf(values) },
      { startPaused: start === 'ask' },
    );
    if (hookToken) return { hookToken, start };
  } catch (error) {
    getRuntime().log.info('rules.save_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error), values, start, revision: (previous.revision ?? 0) + 1 });
  }
  redirect(`${page(organizationId)}?notice=${start === 'ask' ? 'waiting' : 'started'}`);
}

/** "Copy and change": the new rule is saved and the old one removed in one step (ADR-072). */
export async function replaceRuleAction(
  organizationId: string,
  previous: ReplaceRuleState,
  form: FormData,
): Promise<ReplaceRuleState> {
  const { context, database } = await requireTenant(organizationId);
  const values = valuesOf(form);
  try {
    const { hookToken } = await replaceRule(database, context, {
      id: idOf(form, 'id'),
      version: Number(text(form, 'version')),
      name: values.name,
      definition: ruleDefinitionOf(values),
    });
    if (hookToken) return { hookToken };
  } catch (error) {
    getRuntime().log.info('rules.replace_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error), values, revision: (previous.revision ?? 0) + 1 });
  }
  redirect(`${page(organizationId)}?notice=changed`);
}

export async function setRuleActiveAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=saved`;
  try {
    await setRuleActive(database, context, {
      id: idOf(form, 'id'),
      version: Number(text(form, 'version')),
      active: text(form, 'active') === 'yes',
    });
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function removeRuleAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=removed`;
  try {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeRule(database, context, idOf(form, 'id'));
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}
