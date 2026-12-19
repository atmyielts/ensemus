'use server';

// Repeating work (ADR-040). Each action resolves the person again from the session, and the service checks
// what they may do. Nothing here trusts a hidden field for who is asking.
import {
  AppError,
  auditRefusal,
  canonicalId,
  changeWorkSchedule,
  createWorkSchedule,
  idSchema,
  isAuditedRefusal,
  refusalCode,
  refusalFromDatabase,
  replaceWorkSchedule,
} from '@ensemus/application';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import type { ScheduleDraft, ScheduleFormState } from '@/lib/schedule-words';
import { redirectForSsoRefusal } from './interactive-refusal';
import { inWords } from './language';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const text = (form: FormData, name: string, limit = 64) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.slice(0, limit) : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));
const texts = (form: FormData, name: string) =>
  form
    .getAll(name)
    .filter((value): value is string => typeof value === 'string')
    .slice(0, 10);
/** Digits only, so a half-typed or empty box is refused and never read as another number. */
const whole = (value: string) => (/^\d{1,9}$/.test(value) ? Number(value) : Number.NaN);

async function codeOf(
  tenant: { context: TenantContext; database: AppDatabase },
  error: unknown,
): Promise<string> {
  if (isAuditedRefusal(error))
    await auditRefusal(tenant.database, tenant.context, {
      code: refusalCode(error),
      surface: 'web',
    }).catch((failure: unknown) =>
      getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(failure) }),
    );
  redirectForSsoRefusal(error);
  if (error instanceof AppError) {
    if (error.code === 'RESTORE_PENDING') redirect('/restoring');
    return error.code;
  }
  const refused = refusalFromDatabase(error);
  if (refused) return refused.code;
  getRuntime().log.error('action.failed', { errorCode: errorCode(error) });
  return 'UNEXPECTED';
}

function ruleOf(values: ScheduleDraft) {
  const shared = {
    every: whole(values.every),
    startsOn: values.startsOn,
    at: values.at.slice(0, 5),
    timeZone: values.timeZone,
  };
  if (values.frequency === 'weekly')
    return { ...shared, frequency: 'weekly' as const, weekdays: values.weekdays.map(whole) };
  if (values.frequency === 'monthly')
    return { ...shared, frequency: 'monthly' as const, monthDay: whole(values.monthDay) };
  if (values.frequency === 'daily') return { ...shared, frequency: 'daily' as const };
  throw new AppError('INVALID_INPUT');
}

/** Saves a new one. With `replaces`, the one it was copied from ends in the same step (ADR-072). */
export async function createScheduleFormAction(
  previous: ScheduleFormState,
  form: FormData,
): Promise<ScheduleFormState> {
  const organizationId = idOf(form, 'organizationId');
  const tenant = await requireTenant(organizationId);
  const values: ScheduleDraft = {
    title: text(form, 'title', 301),
    objective: text(form, 'objective', 10_001),
    projectId: idOf(form, 'projectId'),
    agentVersionId: idOf(form, 'agentVersionId'),
    classification: text(form, 'classification'),
    criteria: texts(form, 'criteria'),
    frequency: text(form, 'frequency'),
    every: text(form, 'every'),
    weekdays: texts(form, 'weekdays'),
    monthDay: text(form, 'monthDay'),
    startsOn: text(form, 'startsOn'),
    at: text(form, 'at'),
    timeZone: text(form, 'timeZone'),
    dueInDays: text(form, 'dueInDays').trim(),
  };
  const revision = (previous.revision ?? 0) + 1;
  // Named here so the person hears which one it is, with everything they typed still in place.
  if (!values.title.trim())
    return inWords({ code: 'INVALID_INPUT', field: 'title', values, revision });
  if (values.frequency === 'weekly' && values.weekdays.length === 0)
    return inWords({ code: 'INVALID_INPUT', field: 'weekdays', values, revision });
  const key = idSchema.safeParse(idOf(form, 'requestKey'));
  const replaces = idOf(form, 'replaces');
  let id: string;
  try {
    const content = {
      title: values.title,
      classification: values.classification as 'internal',
      completionCriteria: values.criteria.map((kind) => ({ kind })) as Array<{
        kind: 'artifact_exists';
      }>,
      rule: ruleOf(values),
      ...(values.objective.trim() ? { objective: values.objective } : {}),
      ...(values.projectId ? { projectId: values.projectId } : {}),
      ...(values.agentVersionId ? { agentVersionId: values.agentVersionId } : {}),
      ...(values.dueInDays ? { dueInDays: whole(values.dueInDays) } : {}),
      ...(key.success ? { requestKey: key.data } : {}),
    };
    const schedule = replaces
      ? await replaceWorkSchedule(tenant.database, tenant.context, { ...content, id: replaces })
      : await createWorkSchedule(tenant.database, tenant.context, content);
    id = schedule.id;
  } catch (error) {
    return inWords({ code: await codeOf(tenant, error), values, revision });
  }
  redirect(`/o/${organizationId}/work/repeating/${id}`);
}

export async function changeScheduleAction(form: FormData): Promise<void> {
  const organizationId = idOf(form, 'organizationId');
  const id = idOf(form, 'id');
  const tenant = await requireTenant(organizationId);
  const to = text(form, 'to');
  let target = `/o/${organizationId}/work/repeating/${id}`;
  try {
    // Ending cannot be undone, so it has to be meant. The browser checks the box, and so does this.
    if (to === 'ended' && text(form, 'confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await changeWorkSchedule(tenant.database, tenant.context, {
      id,
      expectedVersion: whole(text(form, 'version')),
      to: to as 'active',
    });
  } catch (error) {
    target += `?error=${await codeOf(tenant, error)}`;
  }
  redirect(target);
}
