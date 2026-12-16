'use server';

// Putting an assistant or workflow draft away, and bringing it back. Each resolves the person and tenant
// again from the session, and the service decides whether they may author drafts and read this one.
import { AppError } from '@ensemus/application';
import { archiveAgentDraft, restoreAgentDraft } from '@ensemus/application/agent-drafts';
import { archiveProcessDraft, restoreProcessDraft } from '@ensemus/application/process-specs';
import { finishAction, formId, formInt, formText } from './action-outcome';
import { requireTenant } from './tenant';

const MOVES = {
  agent: { path: 'agents', archive: archiveAgentDraft, restore: restoreAgentDraft },
  workflow: { path: 'workflows', archive: archiveProcessDraft, restore: restoreProcessDraft },
};

async function move(form: FormData, to: 'archive' | 'restore') {
  const org = formId(form, 'organizationId');
  const tenant = await requireTenant(org);
  const kind = formText(form, 'kind') === 'workflow' ? MOVES.workflow : MOVES.agent;
  const draftId = formId(form, 'draftId');
  const expectedVersion = formInt(form, 'version');
  // Back to the draft either way: an archived one says so there, beside the button that undoes it.
  await finishAction(tenant, { back: `/o/${org}/studio/${kind.path}/${draftId}` }, async () => {
    if (!Number.isSafeInteger(expectedVersion)) throw new AppError('INVALID_INPUT');
    await kind[to](tenant.database, tenant.context, { draftId, expectedVersion });
  });
}

export async function archiveDraftAction(form: FormData) {
  await move(form, 'archive');
}

export async function restoreDraftAction(form: FormData) {
  await move(form, 'restore');
}
