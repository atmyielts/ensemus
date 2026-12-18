'use server';

// Saved example tasks (ADR-056). Each action resolves the person again from the session; the service and
// the database both check they are an owner or admin.
import { AppError, canonicalId } from '@ensemus/application';
import {
  removeAssistantExample,
  requestExampleTrial,
  saveAssistantExample,
} from '@ensemus/application/assistant-examples';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));
const page = (organizationId: string, draftId: string) =>
  `/o/${organizationId}/automation/examples/${draftId}`;

export async function saveAssistantExampleAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const draftId = idOf(form, 'draftId');
  let target = `${page(organizationId, draftId)}?notice=saved`;
  try {
    const steps = [0, 1, 2]
      .map((i) => ({ toolId: text(form, `tool${i}`), dataClass: text(form, `class${i}`) }))
      .filter((step) => step.toolId);
    await saveAssistantExample(database, context, {
      draftId,
      example: {
        name: text(form, 'name'),
        task: text(form, 'task'),
        steps,
        expect: text(form, 'expect'),
        citesEvidence: form.get('citesEvidence') === 'yes',
      },
    });
  } catch (error) {
    getRuntime().log.info('examples.save_refused', { errorCode: errorCode(error) });
    target = `${page(organizationId, draftId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function removeAssistantExampleAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const draftId = idOf(form, 'draftId');
  let target = `${page(organizationId, draftId)}?notice=removed`;
  try {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeAssistantExample(database, context, idOf(form, 'id'));
  } catch (error) {
    target = `${page(organizationId, draftId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function requestExampleTrialAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const draftId = idOf(form, 'draftId');
  let target = `${page(organizationId, draftId)}?notice=requested`;
  try {
    await requestExampleTrial(database, context, draftId);
  } catch (error) {
    target = `${page(organizationId, draftId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}
