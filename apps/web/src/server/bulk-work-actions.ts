'use server';

// One change to several pieces of work (ADR-045). Each piece is changed by the same service as on its own
// page, so this action holds no authority of its own; it only reads the form and reports what happened.
import { AppError } from '@ensemus/application';
import { changeWorkInBulk, MAX_BULK_WORK } from '@ensemus/application/work-bulk';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { bulkWorkHref } from '@/lib/saved-view-query';
import { readWorkListAddress } from '@/lib/work-list-address';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};

/** `id:version`, as each box on the bulk page carries it. Anything else is not an item. */
function itemsOf(form: FormData) {
  return form
    .getAll('item')
    .slice(0, MAX_BULK_WORK + 1)
    .flatMap((value) => {
      const [id, version] = typeof value === 'string' ? value.split(':') : [];
      return id && version && /^\d{1,12}$/.test(version)
        ? [{ id, expectedVersion: Number(version) }]
        : [];
    });
}

function changeOf(form: FormData) {
  const kind = text(form, 'kind');
  if (kind === 'owner') return { kind, ownerMembershipId: text(form, 'owner') };
  if (kind === 'due') {
    const due = text(form, 'due');
    return { kind, dueAt: due ? due : null };
  }
  return { kind };
}

export async function bulkChangeWorkAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const address = readWorkListAddress(Object.fromEntries(new URLSearchParams(text(form, 'query'))));
  let target: string;
  try {
    const kind = text(form, 'kind');
    // A due date left empty clears it only when the person said so.
    if (kind === 'due' && !text(form, 'due') && text(form, 'clear') !== 'yes')
      throw new AppError('INVALID_INPUT');
    const result = await changeWorkInBulk(database, context, {
      items: itemsOf(form),
      change: changeOf(form),
    });
    target = bulkWorkHref(base, address, {
      changed: String(result.changed.length),
      refused: String(result.refused.length),
      ...(result.refused[0] ? { code: result.refused[0].code } : {}),
    });
  } catch (error) {
    getRuntime().log.info('work.bulk_change_refused', { errorCode: errorCode(error) });
    target = bulkWorkHref(base, address, {
      error: error instanceof AppError ? error.code : 'INVALID_INPUT',
    });
  }
  redirect(target);
}
