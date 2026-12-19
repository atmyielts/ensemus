'use server';

// Workflows from plain words (ADR-048). Public endpoints like every action: the person and tenant are
// resolved again from the session, and the services check everything again.
import {
  AppError,
  auditRefusal,
  canonicalId,
  idSchema,
  isAuditedRefusal,
  refusalCode,
  requestHash,
  runIdempotent,
} from '@ensemus/application';
import { requestDescribedProcess, useDescribedDraft } from '@ensemus/application/described-process';
import { errorCode } from '@ensemus/telemetry';
import { createHash } from 'node:crypto';
import { notFound, redirect } from 'next/navigation';
import { getRuntime, getStore } from '@/server/runtime';
import { requireStudio } from '@/server/studio-pages';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

async function refused(
  tenant: Awaited<ReturnType<typeof requireStudio>>,
  error: unknown,
  back: string,
): Promise<string> {
  if (isAuditedRefusal(error)) {
    await auditRefusal(tenant.database, tenant.context, {
      code: refusalCode(error),
      surface: 'web',
    }).catch((failure: unknown) =>
      getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(failure) }),
    );
  }
  if (error instanceof AppError && error.code === 'RESTORE_PENDING') return '/restoring';
  if (error instanceof AppError) return `${back}?error=${error.code}`;
  getRuntime().log.error('action.failed', { errorCode: errorCode(error) });
  return `${back}?error=UNEXPECTED`;
}

/** One rendered form asks once, however many times it is submitted. */
export async function describeWorkflowAction(form: FormData) {
  const organizationId = idSchema.safeParse(idOf(form, 'organizationId'));
  if (!organizationId.success) notFound();
  const tenant = await requireStudio(organizationId.data);
  const back = `/o/${organizationId.data}/studio/workflows/describe`;
  let target: string;
  try {
    const description = text(form, 'description');
    const agentVersionId = idOf(form, 'agentVersionId');
    const outcome = await runIdempotent(
      tenant.database,
      tenant.context,
      {
        key: text(form, 'requestKey'),
        requestHash: requestHash([
          'describeWorkflowAction',
          agentVersionId,
          createHash('sha256').update(description).digest('hex'),
        ]),
      },
      (joined) => requestDescribedProcess(joined, tenant.context, { description, agentVersionId }),
      (made) => ({ status: 202, body: { id: made.workUnitId } }),
    );
    if (outcome.kind === 'conflict') throw new AppError('INVALID_INPUT');
    const made = idSchema.safeParse((outcome.body as { id?: unknown } | null)?.id);
    if (!made.success) throw new AppError('INVALID_INPUT');
    target = `${back}/${made.data}`;
  } catch (error) {
    target = await refused(tenant, error, back);
  }
  redirect(target);
}

/** Makes the Studio draft from the saved file as it is now; nothing on the form is trusted for the graph. */
export async function useDescribedDraftAction(form: FormData) {
  const organizationId = idSchema.safeParse(idOf(form, 'organizationId'));
  const workUnitId = idSchema.safeParse(idOf(form, 'workUnitId'));
  if (!organizationId.success || !workUnitId.success) notFound();
  const tenant = await requireStudio(organizationId.data);
  const workflows = `/o/${organizationId.data}/studio/workflows`;
  const back = `${workflows}/describe/${workUnitId.data}`;
  let target: string;
  try {
    const { draftId } = await useDescribedDraft(tenant.database, getStore(), tenant.context, {
      workUnitId: workUnitId.data,
      artifactId: idOf(form, 'artifactId'),
      name: text(form, 'name'),
    });
    target = `${workflows}/${draftId}`;
  } catch (error) {
    target = await refused(tenant, error, back);
  }
  redirect(target);
}
