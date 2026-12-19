'use server';

// Ready-made example companies (ADR-047). The service checks the role again and the database checks it a
// third time; these only carry the person's choice and send them back with the outcome.
import { AppError, canonicalId } from '@ensemus/application';
import { addStarter, removeStarter } from '@ensemus/application/starters';
import { errorCode } from '@ensemus/telemetry';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'UNEXPECTED');
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

export async function addStarterAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const back = `/o/${organizationId}/get-started/examples`;
  let target = `${back}?added=1`;
  try {
    await addStarter(database, context, { kind: text(form, 'kind') });
    revalidatePath(back);
  } catch (error) {
    if (!(error instanceof AppError))
      getRuntime().log.error('starter.add_failed', { errorCode: errorCode(error) });
    target = `${back}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function removeStarterAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const back = `/o/${organizationId}/get-started/examples`;
  let target: string;
  try {
    // The browser asks for the box to be ticked, and so does this.
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    const outcome = await removeStarter(database, context, idOf(form, 'id'));
    target = outcome.removed ? `${back}?removed=1` : `${back}?left=${outcome.leftAsItWas.length}`;
    revalidatePath(back);
  } catch (error) {
    if (!(error instanceof AppError))
      getRuntime().log.error('starter.remove_failed', { errorCode: errorCode(error) });
    target = `${back}?error=${codeOf(error)}`;
  }
  redirect(target);
}
