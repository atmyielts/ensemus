'use server';

// Personal digests (ADR-063). Each action resolves the person again from the session; it changes only
// their own.
import { AppError, canonicalId } from '@ensemus/application';
import { removeMyDigest, saveMyDigest } from '@ensemus/application/digests';
import { redirect } from 'next/navigation';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/digests`;
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

export async function saveDigestAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=saved`;
  try {
    const channel = text(form, 'channel') === 'telegram' ? 'telegram' : 'email';
    await saveMyDigest(database, context, {
      channel,
      ...(channel === 'telegram' ? { alertChannelId: idOf(form, 'alertChannelId') } : {}),
      frequency: text(form, 'frequency') === 'weekly' ? 'weekly' : 'daily',
      hour: text(form, 'hour'),
      ...(text(form, 'weekday') ? { weekday: text(form, 'weekday') } : {}),
      timeZone: text(form, 'timeZone'),
    });
  } catch (error) {
    target = `${page(organizationId)}?error=${error instanceof AppError ? error.code : 'INVALID_INPUT'}`;
  }
  redirect(target);
}

export async function removeDigestAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=removed`;
  try {
    await removeMyDigest(database, context, text(form, 'channel'));
  } catch (error) {
    target = `${page(organizationId)}?error=${error instanceof AppError ? error.code : 'INVALID_INPUT'}`;
  }
  redirect(target);
}
