'use server';

// API keys and webhooks (ADR-057). Each action resolves the person again from the session; the service
// and the database both check they are an owner or admin. Secrets are shown once and never again.
import { AppError, canonicalId } from '@ensemus/application';
import {
  createApiKey,
  createWebhookSubscription,
  removeWebhookSubscription,
  revokeApiKey,
  setWebhookSubscriptionActive,
} from '@ensemus/application/api-keys-and-webhooks';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { inWords } from './language';
import { getRuntime, sealSigningSecret } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/developers`;
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

export type SecretState = { code?: string; message?: string; secret?: string };

export async function createApiKeyAction(
  organizationId: string,
  _previous: SecretState,
  form: FormData,
): Promise<SecretState> {
  const { context, database } = await requireTenant(organizationId);
  try {
    const days = text(form, 'expiresInDays');
    const canWrite = form.get('canWrite') === 'yes';
    const { key } = await createApiKey(database, context, {
      name: text(form, 'name'),
      // A key that writes is its maker's own, whoever was picked in the list. The form says so.
      membershipId: canWrite ? context.membershipId : idOf(form, 'membershipId'),
      ...(days ? { expiresInDays: days } : {}),
      canWrite,
    });
    return { secret: key };
  } catch (error) {
    getRuntime().log.info('developers.key_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error) });
  }
}

export async function createWebhookAction(
  organizationId: string,
  _previous: SecretState,
  form: FormData,
): Promise<SecretState> {
  const { context, database } = await requireTenant(organizationId);
  try {
    const { signingSecret } = await createWebhookSubscription(
      database,
      context,
      {
        name: text(form, 'name'),
        url: text(form, 'url'),
        eventTypes: form.getAll('eventTypes').filter((v): v is string => typeof v === 'string'),
      },
      sealSigningSecret,
    );
    return { secret: signingSecret };
  } catch (error) {
    getRuntime().log.info('developers.webhook_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error) });
  }
}

async function act(organizationId: string, work: () => Promise<unknown>) {
  let target = `${page(organizationId)}?notice=saved`;
  try {
    await work();
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function revokeApiKeyAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, async () => {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await revokeApiKey(database, context, idOf(form, 'id'));
  });
}

export async function setWebhookActiveAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () =>
    setWebhookSubscriptionActive(database, context, {
      id: idOf(form, 'id'),
      version: Number(text(form, 'version')),
      active: text(form, 'active') === 'yes',
    }),
  );
}

export async function removeWebhookAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, async () => {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeWebhookSubscription(database, context, idOf(form, 'id'));
  });
}
