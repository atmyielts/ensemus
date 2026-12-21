'use server';

// Client portal (ADR-065). Staff actions resolve the person again from the session. The client's own action
// has no session: the link's secret is its only authority, and it can only add a comment on work shared
// with that link's client.
import { AppError, canonicalId } from '@ensemus/application';
import {
  createPortalLink,
  replyToClient,
  revokePortalLink,
  sharePortalWork,
  unsharePortalWork,
} from '@ensemus/application/client-portal';
import { redirect } from 'next/navigation';
import { pickedWork } from '@/lib/picked-work';
import { inWords } from './language';
import { commentThroughPortal } from './portal-door';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/portal`;
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');

export type PortalLinkState = { code?: string; message?: string; link?: string };

export async function createPortalLinkAction(
  organizationId: string,
  _previous: PortalLinkState,
  form: FormData,
): Promise<PortalLinkState> {
  const { context, database } = await requireTenant(organizationId);
  try {
    const { token } = await createPortalLink(database, context, {
      clientId: idOf(form, 'clientId'),
      contactName: text(form, 'contactName'),
    });
    return { link: `${getRuntime().config.publicUrl}/portal/${token}` };
  } catch (error) {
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

export async function revokePortalLinkAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, async () => {
    if (form.get('confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await revokePortalLink(database, context, idOf(form, 'id'));
  });
}

export async function sharePortalWorkAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () =>
    sharePortalWork(database, context, canonicalId(pickedWork(form))),
  );
}

export async function unsharePortalWorkAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () => unsharePortalWork(database, context, idOf(form, 'workUnitId')));
}

export async function replyToClientAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () =>
    replyToClient(database, context, {
      workUnitId: idOf(form, 'workUnitId'),
      body: text(form, 'body'),
    }),
  );
}

/** The client's own comment, from their link. */
export async function clientCommentAction(token: string, form: FormData) {
  const ok = await commentThroughPortal(token, {
    workUnitId: idOf(form, 'workUnitId'),
    body: text(form, 'body'),
  });
  redirect(`/portal/${encodeURIComponent(token)}?${ok ? 'sent=1' : 'refused=1'}`);
}
