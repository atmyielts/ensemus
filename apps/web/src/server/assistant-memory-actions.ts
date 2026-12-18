'use server';

// Assistant memory (ADR-059). The person is resolved again from the session; the service and the database
// both check they may review facts.
import { AppError, canonicalId } from '@ensemus/application';
import { requestForgetFact } from '@ensemus/application/assistant-memory';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

export async function forgetFactAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `/o/${organizationId}/automation/memory?notice=requested`;
  try {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await requestForgetFact(database, context, {
      factId: idOf(form, 'factId'),
      reason: text(form, 'reason'),
    });
  } catch (error) {
    getRuntime().log.info('memory.forget_refused', { errorCode: errorCode(error) });
    target = `/o/${organizationId}/automation/memory?error=${error instanceof AppError ? error.code : 'INVALID_INPUT'}`;
  }
  redirect(target);
}
