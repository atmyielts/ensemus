'use server';

// Shared inboxes (ADR-054). Each action resolves the person again from the session; the service and the
// database both check they are an owner or admin.
import { AppError, canonicalId } from '@ensemus/application';
import {
  createSharedInbox,
  removeSharedInbox,
  setSharedInboxActive,
} from '@ensemus/application/shared-inboxes';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { inWords } from './language';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/inboxes`;
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));
const optionalIdOf = (form: FormData, name: string) =>
  text(form, name) ? idOf(form, name) : undefined;

export type InboxFormState = { code?: string; message?: string; intakeToken?: string };

export async function createSharedInboxAction(
  organizationId: string,
  _previous: InboxFormState,
  form: FormData,
): Promise<InboxFormState> {
  const { context, database } = await requireTenant(organizationId);
  try {
    const approver = optionalIdOf(form, 'approverMembershipId');
    const connection = optionalIdOf(form, 'replyConnectionId');
    const { intakeToken } = await createSharedInbox(database, context, {
      name: text(form, 'name'),
      addressLabel: text(form, 'addressLabel'),
      ownerMembershipId: idOf(form, 'ownerMembershipId'),
      ...(approver ? { approverMembershipId: approver } : {}),
      ...(connection ? { replyConnectionId: connection } : {}),
      signature: text(form, 'signature'),
    });
    return { intakeToken };
  } catch (error) {
    getRuntime().log.info('inbox.create_refused', { errorCode: errorCode(error) });
    return inWords({ code: codeOf(error) });
  }
}

export async function setSharedInboxActiveAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=saved`;
  try {
    await setSharedInboxActive(database, context, {
      id: idOf(form, 'id'),
      version: Number(text(form, 'version')),
      active: text(form, 'active') === 'yes',
    });
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function removeSharedInboxAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  let target = `${page(organizationId)}?notice=removed`;
  try {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await removeSharedInbox(database, context, idOf(form, 'id'));
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}
