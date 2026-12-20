'use server';

// A public endpoint like every action: the person and tenant are resolved again from the session, and the
// service checks everything a run start checks (ADR-046).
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
import { sendAssistantMessage } from '@ensemus/application/ai-run-control';
import { errorCode } from '@ensemus/telemetry';
import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { getRuntime } from '@/server/runtime';
import { requireTenant } from '@/server/tenant';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

const place = z.object({ organizationId: idSchema, workUnitId: idSchema });

/**
 * Says something to an assistant. One rendered form sends one message, however many times it is
 * submitted, so a double click starts one run and spends nothing more.
 */
export async function sendMessageAction(form: FormData) {
  const parsed = place.safeParse({
    organizationId: idOf(form, 'organizationId'),
    workUnitId: idOf(form, 'workUnitId'),
  });
  if (!parsed.success) notFound();
  const { organizationId, workUnitId } = parsed.data;
  const { context, database } = await requireTenant(organizationId);
  const back = `/o/${organizationId}/work/${workUnitId}/chat`;
  let target = `${back}?sent=1`;
  try {
    const agentVersionId = idOf(form, 'agentVersionId');
    const message = text(form, 'message');
    const outcome = await runIdempotent(
      database,
      context,
      {
        key: text(form, 'requestKey'),
        // The words themselves are hashed, so a resent form with other words is refused, not merged.
        requestHash: requestHash([
          'sendMessageAction',
          workUnitId,
          agentVersionId,
          createHash('sha256').update(message).digest('hex'),
        ]),
      },
      (joined) => sendAssistantMessage(joined, context, { workUnitId, agentVersionId, message }),
      (run) => ({ status: 202, body: { id: run.id } }),
    );
    if (outcome.kind === 'conflict') throw new AppError('INVALID_INPUT');
    revalidatePath(back);
  } catch (error) {
    if (isAuditedRefusal(error)) {
      await auditRefusal(database, context, { code: refusalCode(error), surface: 'web' }).catch(
        (failure: unknown) =>
          getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(failure) }),
      );
    }
    if (error instanceof AppError && error.code === 'RESTORE_PENDING') target = '/restoring';
    else if (error instanceof AppError) target = `${back}?error=${error.code}`;
    else {
      getRuntime().log.error('action.failed', { errorCode: errorCode(error) });
      target = `${back}?error=UNEXPECTED`;
    }
  }
  redirect(target);
}
