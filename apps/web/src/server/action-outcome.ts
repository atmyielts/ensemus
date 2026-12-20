// What a Server Action does when its service refuses, for the action files that share it. Not itself an
// action: nothing here can be called from a browser.
import 'server-only';
import {
  AppError,
  auditRefusal,
  canonicalId,
  isAuditedRefusal,
  refusalCode,
  refusalFromDatabase,
} from '@ensemus/application';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { stepUpPath } from '@/lib/step-up';
import { redirectForSsoRefusal } from './interactive-refusal';
import { getRuntime } from './runtime';

export type ActionTenant = { context: TenantContext; database: AppDatabase };

export const formText = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
export const formId = (form: FormData, name: string) => canonicalId(formText(form, name));
export const formInt = (form: FormData, name: string) => Number.parseInt(formText(form, name), 10);

/**
 * Reduces any failure to a code a form can show, and leaves a record when the form asked for something
 * its sender may not do. `back` is where someone asked for a fresh code returns to.
 */
export async function refusalCodeFor(tenant: ActionTenant, error: unknown, back: string) {
  if (isAuditedRefusal(error))
    await auditRefusal(tenant.database, tenant.context, {
      code: refusalCode(error),
      surface: 'web',
    }).catch((failure: unknown) =>
      getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(failure) }),
    );
  redirectForSsoRefusal(error);
  const refused = error instanceof AppError ? error : refusalFromDatabase(error);
  if (!refused) {
    getRuntime().log.error('action.failed', { errorCode: errorCode(error) });
    return 'UNEXPECTED';
  }
  if (refused.code === 'RESTORE_PENDING') redirect('/restoring');
  if (refused.code === 'MFA_REQUIRED') redirect(stepUpPath(tenant.context.organizationId, back));
  return refused.code;
}

/** Does one thing and goes to `next`, or back with a known code when it is refused. */
export async function finishAction(
  tenant: ActionTenant,
  paths: { back: string; next?: string },
  action: () => Promise<unknown>,
): Promise<never> {
  let target = paths.next ?? paths.back;
  try {
    await action();
  } catch (error) {
    const code = await refusalCodeFor(tenant, error, paths.back);
    target = `${paths.back}${paths.back.includes('?') ? '&' : '?'}error=${code}`;
  }
  redirect(target);
}
