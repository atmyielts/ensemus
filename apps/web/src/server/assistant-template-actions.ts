'use server';

// Ready-made department assistants (ADR-055). Each action resolves the person again from the session; the
// service and the database both check they are an owner or admin.
import { AppError } from '@ensemus/application';
import {
  installAssistantTemplate,
  removeAssistantTemplate,
} from '@ensemus/application/assistant-templates';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { webProductPorts } from './product-ports';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/assistants`;
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');
const keyOf = (form: FormData) => {
  const value = form.get('key');
  return typeof value === 'string' && /^[a-z][a-z0-9_]{1,63}$/.test(value) ? value : '';
};

export async function installAssistantTemplateAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=installed`;
  try {
    await installAssistantTemplate(database, context, webProductPorts(), keyOf(form));
  } catch (error) {
    getRuntime().log.info('assistants.install_refused', { errorCode: errorCode(error) });
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function removeAssistantTemplateAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=removed`;
  try {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeAssistantTemplate(database, context, keyOf(form));
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}
