'use server';

// A public endpoint, like every action. It resolves the person and tenant again from the session, and
// `setAssistantLimits` checks the owner and the second factor itself, so nothing in the form decides them.
import {
  AppError,
  auditRefusal,
  canonicalId,
  isAuditedRefusal,
  refusalCode,
} from '@ensemus/application';
import { setAssistantLimits } from '@ensemus/application/ai-assistant-limits';
import { errorCode } from '@ensemus/telemetry';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { expectedVersionFrom, limitsFromForm } from '@/lib/assistant-limits';
import { stepUpPath } from '@/lib/step-up';
import { redirectForSsoRefusal } from '@/server/interactive-refusal';
import { getRuntime } from '@/server/runtime';
import { requireTenant } from '@/server/tenant';

export async function setAssistantLimitsAction(form: FormData): Promise<never> {
  const given = form.get('organizationId');
  const organizationId = canonicalId(typeof given === 'string' ? given : '');
  const { context, database } = await requireTenant(organizationId);
  const here = `/o/${organizationId}/settings/agents/limits`;
  let target = `${here}?error=INVALID_INPUT`;
  try {
    const limits = limitsFromForm(form);
    const expectedVersion = expectedVersionFrom(form);
    if (limits && expectedVersion !== null) {
      const saved = await setAssistantLimits(database, context, { expectedVersion, limits });
      revalidatePath(here);
      target = `${here}?notice=${saved.changed ? 'saved' : 'same'}`;
    }
  } catch (error) {
    redirectForSsoRefusal(error);
    const { log } = getRuntime();
    if (isAuditedRefusal(error))
      await auditRefusal(database, context, { code: refusalCode(error), surface: 'web' }).catch(
        (failure: unknown) => log.error('audit.refusal_failed', { errorCode: errorCode(failure) }),
      );
    if (error instanceof AppError)
      target =
        error.code === 'MFA_REQUIRED'
          ? stepUpPath(organizationId, here)
          : `${here}?error=${error.code}`;
    else {
      log.error('action.failed', { errorCode: errorCode(error) });
      target = `${here}?error=UNEXPECTED`;
    }
  }
  redirect(target);
}
