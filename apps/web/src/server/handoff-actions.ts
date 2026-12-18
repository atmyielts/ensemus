'use server';

// Handoffs between assistants (ADR-061). Each action resolves the person again from the session. Accepting
// an offer starts the next run through the ordinary run start, as that person.
import { AppError, canonicalId } from '@ensemus/application';
import {
  acceptHandoffOffer,
  createHandoff,
  declineHandoffOffer,
  removeHandoff,
} from '@ensemus/application/assistant-handoffs';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/handoffs`;
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

async function act(organizationId: string, notice: string, work: () => Promise<unknown>) {
  let target = `${page(organizationId)}?notice=${notice}`;
  try {
    await work();
  } catch (error) {
    getRuntime().log.info('handoffs.refused', { errorCode: errorCode(error) });
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function createHandoffAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, 'saved', () =>
    createHandoff(database, context, {
      fromDefinitionId: idOf(form, 'fromDefinitionId'),
      toDefinitionId: idOf(form, 'toDefinitionId'),
    }),
  );
}

export async function removeHandoffAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, 'removed', async () => {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeHandoff(database, context, idOf(form, 'id'));
  });
}

export async function acceptHandoffAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, 'started', () =>
    acceptHandoffOffer(database, context, idOf(form, 'id')),
  );
}

export async function declineHandoffAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, 'declined', () =>
    declineHandoffOffer(database, context, idOf(form, 'id')),
  );
}
