'use server';

// Richer approvals (ADR-062). Each action resolves the person again from the session.
import { AppError, canonicalId } from '@ensemus/application';
import {
  allowSimilarForADay,
  cosignApproval,
  endAllowance,
  setTwoPersonTools,
} from '@ensemus/application/approval-policies';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/approvals`;
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

async function act(organizationId: string, work: () => Promise<unknown>) {
  let target = `${page(organizationId)}?notice=saved`;
  try {
    await work();
  } catch (error) {
    getRuntime().log.info('approval_rules.refused', { errorCode: errorCode(error) });
    target = `${page(organizationId)}?error=${error instanceof AppError ? error.code : 'INVALID_INPUT'}`;
  }
  redirect(target);
}

export async function setTwoPersonToolsAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const tools = [
    ...(form.get('outside') === 'yes' ? ['outside'] : []),
    ...text(form, 'tools').split(/[\s,]+/),
  ];
  await act(organizationId, () => setTwoPersonTools(database, context, tools));
}

export async function cosignAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () =>
    cosignApproval(database, context, {
      approvalId: idOf(form, 'approvalId'),
      shownHash: text(form, 'shownHash'),
    }),
  );
}

export async function allowSimilarAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () => allowSimilarForADay(database, context, idOf(form, 'approvalId')));
}

export async function endAllowanceAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () => endAllowance(database, context, idOf(form, 'id')));
}
