'use server';

// Your own assistant (ADR-079). A public endpoint like every action: the person and company are resolved again
// from the session, and the service checks everything a run start, an edit or a decision checks anywhere else.
import {
  AppError,
  auditRefusal,
  canonicalId,
  createWorkUnit,
  decideApproval,
  getApproval,
  isAuditedRefusal,
  refusalCode,
  updateWorkUnit,
} from '@ensemus/application';
import {
  askMyAssistant,
  editAssistantEmail,
  finishMyConversation,
  replyToMyAssistant,
  setAssistantSettings,
  setMyAssistant,
} from '@ensemus/application/personal-assistant';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { audienceClass, titleOfRequest } from '@ensemus/domain/personal-assistant';
import { errorCode } from '@ensemus/telemetry';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { stepUpPath } from '@/lib/step-up';
import { redirectForSsoRefusal } from './interactive-refusal';
import { getText } from './language';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

type Tenant = { context: TenantContext; database: AppDatabase };

/** Carries one change out and leaves, with a known error code and never a raw message. */
async function act(tenant: Tenant, back: string, change: () => Promise<string | void>) {
  let target: string;
  try {
    target = (await change()) ?? back;
  } catch (error) {
    if (isAuditedRefusal(error))
      await auditRefusal(tenant.database, tenant.context, {
        code: refusalCode(error),
        surface: 'web',
      }).catch((failure: unknown) =>
        getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(failure) }),
      );
    redirectForSsoRefusal(error);
    const code = error instanceof AppError ? error.code : 'UNEXPECTED';
    if (!(error instanceof AppError))
      getRuntime().log.error('action.failed', { errorCode: errorCode(error) });
    target =
      code === 'RESTORE_PENDING'
        ? '/restoring'
        : code === 'MFA_REQUIRED'
          ? stepUpPath(tenant.context.organizationId, back)
          : `${back}?error=${code}`;
  }
  revalidatePath(`/o/${tenant.context.organizationId}`, 'layout');
  redirect(target);
}

async function tenantOf(form: FormData) {
  const organizationId = idOf(form, 'organizationId');
  const { context, database } = await requireTenant(organizationId);
  return { context, database, base: `/o/${organizationId}` };
}

export async function askAssistantAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  // From Home or from the conversations page: each shows its own error.
  const back = text(form, 'from') === 'assistant' ? `${base}/assistant` : base;
  await act({ context, database }, back, async () => {
    const { workUnitId } = await askMyAssistant(database, context, {
      message: text(form, 'message'),
      audience: text(form, 'audience') === 'private' ? 'private' : 'company',
      requestKey: idOf(form, 'requestKey'),
    });
    return `${base}/assistant/${workUnitId}`;
  });
}

/** Nobody can answer yet, so what was asked for is kept as the person's own work, ready to be done. */
export async function saveRequestAsWorkAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  const back = text(form, 'from') === 'assistant' ? `${base}/assistant` : base;
  await act({ context, database }, back, async () => {
    const message = text(form, 'message').trim();
    const title = titleOfRequest(message);
    const work = await createWorkUnit(database, context, {
      title,
      // A short request is its own title, and saying it twice on one page helps nobody.
      ...(message === title ? {} : { objective: message }),
      classification: audienceClass(text(form, 'audience') === 'private' ? 'private' : 'company'),
      requestKey: idOf(form, 'requestKey'),
    });
    return `${base}/work/${work.id}`;
  });
}

export async function replyAssistantAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  const workUnitId = idOf(form, 'workUnitId');
  await act({ context, database }, `${base}/assistant/${workUnitId}`, async () => {
    await replyToMyAssistant(database, context, { workUnitId, message: text(form, 'message') });
  });
}

export async function finishConversationAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  const workUnitId = idOf(form, 'workUnitId');
  await act({ context, database }, `${base}/assistant/${workUnitId}`, () =>
    finishMyConversation(database, context, workUnitId),
  );
}

/** The title only. The service refuses it while the work can no longer be changed, or has changed since. */
export async function renameConversationAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  const workUnitId = idOf(form, 'workUnitId');
  await act({ context, database }, `${base}/assistant/${workUnitId}`, async () => {
    const version = Number.parseInt(text(form, 'version'), 10);
    await updateWorkUnit(database, context, workUnitId, version, { title: text(form, 'title') });
  });
}

/** Approve or reject, from the card. Rejecting ends the work for good, so the form has to say it is meant. */
export async function decideDraftAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  const back = `${base}/assistant/${idOf(form, 'workUnitId')}`;
  const approvalId = idOf(form, 'approvalId');
  const approve = text(form, 'decision') === 'approve';
  const t = await getText();
  await act({ context, database }, back, async () => {
    if (!approve) {
      await getApproval(database, context, approvalId);
      if (text(form, 'confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    }
    await decideApproval(database, context, {
      approvalId,
      decision: approve ? 'approve' : 'deny',
      // The hash of what this card showed. A draft that has changed since is refused.
      shownHash: text(form, 'shownHash'),
      ...(approve ? {} : { reason: t('Rejected from the conversation') }),
    });
  });
}

export async function editDraftAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  const back = `${base}/assistant/${idOf(form, 'workUnitId')}`;
  await act({ context, database }, back, async () => {
    await editAssistantEmail(database, context, {
      externalActionId: idOf(form, 'externalActionId'),
      expectedVersion: Number.parseInt(text(form, 'version'), 10),
      to: text(form, 'to')
        .split(/[,;\s]+/)
        .filter(Boolean),
      subject: text(form, 'subject'),
      body: text(form, 'body'),
    });
  });
}

export async function saveMyAssistantAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  await act({ context, database }, `${base}/assistant`, async () => {
    await setMyAssistant(database, context, {
      name: text(form, 'name'),
      notes: text(form, 'notes'),
    });
    return `${base}/assistant?saved=1`;
  });
}

export async function saveAssistantSettingsAction(form: FormData) {
  const { context, database, base } = await tenantOf(form);
  const back = `${base}/settings/assistant`;
  await act({ context, database }, back, async () => {
    await setAssistantSettings(database, context, {
      definitionId: idOf(form, 'definitionId') || null,
      selfApproveEmail: form.get('selfApproveEmail') === 'on',
      voiceTyping: form.get('voiceTyping') === 'on',
    });
    return `${back}?saved=1`;
  });
}
