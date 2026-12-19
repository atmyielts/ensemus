'use server';

// A person's own saved work filters (ADR-045). The query is rebuilt here from the list's own address, so
// what is saved is always one the list can read.
import { AppError, canonicalId } from '@ensemus/application';
import { removeSavedView, saveWorkView } from '@ensemus/application/saved-views';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { savedQueryOf, savedViewHref } from '@/lib/saved-view-query';
import { readWorkListAddress } from '@/lib/work-list-address';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

export async function saveWorkViewAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const query = savedQueryOf(
    readWorkListAddress(Object.fromEntries(new URLSearchParams(text(form, 'query')))),
  );
  let target = `${savedViewHref(base, query)}${query ? '&' : '?'}saved=1`;
  try {
    await saveWorkView(database, context, { name: text(form, 'name'), query });
  } catch (error) {
    getRuntime().log.info('work.saved_view_refused', { errorCode: errorCode(error) });
    target = `${savedViewHref(base, query)}${query ? '&' : '?'}error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function removeSavedViewAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `/o/${organizationId}/work`;
  try {
    // The browser asks for the box to be ticked, and so does this.
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeSavedView(database, context, idOf(form, 'id'));
  } catch (error) {
    target = `${target}?error=${codeOf(error)}`;
  }
  redirect(target);
}
