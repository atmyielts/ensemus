'use server';

// The forms on a client's, project's, person's and team's own page. Each one resolves the person and tenant
// again from the session, and its service re-checks permission. Nothing here trusts a hidden field for more
// than saying which page it was sent from.
import {
  AppError,
  auditRefusal,
  canonicalId,
  deleteTeam,
  isAuditedRefusal,
  refusalCode,
  refusalFromDatabase,
  renameOrganization,
  renameTeam,
  setClientArchived,
  setMemberManager,
  setProjectArchived,
  updateClient,
  updateProject,
} from '@ensemus/application';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import type { RenameFormState } from '@/lib/form-state';
import { stepUpPath } from '@/lib/step-up';
import { redirectForSsoRefusal } from './interactive-refusal';
import { getRuntime } from './runtime';
import { inWords } from './language';
import { requireTenant } from './tenant';

type Tenant = Awaited<ReturnType<typeof requireTenant>>;

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));
const orgOf = (form: FormData) => idOf(form, 'organizationId');
/** A version that is not a number is refused by the service, as any other mistyped input is. */
const versionOf = (form: FormData) => Number(text(form, 'version'));
const impactOf = (form: FormData) => {
  const impact = text(form, 'impact');
  return impact ? { impact } : {};
};

/** Ticking the box is the review. Browsers ask for it, and so does this. */
function assertConfirmed(form: FormData) {
  if (text(form, 'confirm') !== 'yes') throw new AppError('INVALID_INPUT');
}

/** Any failure as a code a page has words for. Nothing else about it reaches the person. */
async function codeFor(tenant: Tenant, back: string, error: unknown): Promise<string> {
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
    if (error.code === 'MFA_REQUIRED') redirect(stepUpPath(tenant.context.organizationId, back));
    return error.code;
  }
  const refused = refusalFromDatabase(error);
  if (refused) return refused.code;
  getRuntime().log.error('action.failed', { errorCode: errorCode(error) });
  return 'UNEXPECTED';
}

/** Goes to `done`, or back to `page` with the same choice still made and why it was refused. */
async function decide(
  form: FormData,
  page: (org: string) => string,
  effect: (tenant: Tenant) => Promise<unknown>,
  options: { keep?: Record<string, string>; done?: (org: string) => string } = {},
): Promise<never> {
  const org = orgOf(form);
  const tenant = await requireTenant(org);
  const back = page(org);
  let target = options.done?.(org) ?? back;
  try {
    await effect(tenant);
  } catch (error) {
    const code = await codeFor(tenant, back, error);
    target = `${back}?${new URLSearchParams({ ...options.keep, error: code }).toString()}`;
  }
  redirect(target);
}

/** A refused name comes back in the field, with the reason beside it. */
async function rename(
  form: FormData,
  page: (org: string) => string,
  effect: (tenant: Tenant, name: string) => Promise<unknown>,
): Promise<RenameFormState> {
  const org = orgOf(form);
  const tenant = await requireTenant(org);
  const name = text(form, 'name');
  try {
    await effect(tenant, name);
  } catch (error) {
    return inWords({ code: await codeFor(tenant, page(org), error), value: name });
  }
  redirect(page(org));
}

const clientPage = (form: FormData) => (org: string) => `/o/${org}/clients/${idOf(form, 'id')}`;
const projectPage = (form: FormData) => (org: string) => `/o/${org}/projects/${idOf(form, 'id')}`;
const personPage = (form: FormData) => (org: string) => `/o/${org}/people/${idOf(form, 'id')}`;
const teamPage = (form: FormData) => (org: string) => `/o/${org}/people/teams/${idOf(form, 'id')}`;

// --- Clients
export async function renameClientAction(
  _previous: RenameFormState,
  form: FormData,
): Promise<RenameFormState> {
  return rename(form, clientPage(form), ({ database, context }, displayName) =>
    updateClient(database, context, {
      clientId: idOf(form, 'id'),
      expectedVersion: versionOf(form),
      displayName,
    }),
  );
}

export async function changeClientVisibilityAction(form: FormData) {
  const classification = text(form, 'classification');
  await decide(
    form,
    clientPage(form),
    async ({ database, context }) => {
      assertConfirmed(form);
      await updateClient(database, context, {
        clientId: idOf(form, 'id'),
        expectedVersion: versionOf(form),
        classification,
        ...impactOf(form),
      });
    },
    { keep: { see: classification } },
  );
}

export async function changeClientOwnerAction(form: FormData) {
  const ownerMembershipId = idOf(form, 'ownerMembershipId');
  await decide(
    form,
    clientPage(form),
    async ({ database, context }) => {
      assertConfirmed(form);
      await updateClient(database, context, {
        clientId: idOf(form, 'id'),
        expectedVersion: versionOf(form),
        ownerMembershipId,
        ...impactOf(form),
      });
    },
    { keep: { owner: ownerMembershipId } },
  );
}

export async function archiveClientAction(form: FormData) {
  await decide(form, clientPage(form), ({ database, context }) =>
    setClientArchived(database, context, {
      clientId: idOf(form, 'id'),
      expectedVersion: versionOf(form),
      archived: text(form, 'archived') === 'yes',
    }),
  );
}

// --- Projects
export async function renameProjectAction(
  _previous: RenameFormState,
  form: FormData,
): Promise<RenameFormState> {
  return rename(form, projectPage(form), ({ database, context }, name) =>
    updateProject(database, context, {
      projectId: idOf(form, 'id'),
      expectedVersion: versionOf(form),
      name,
    }),
  );
}

export async function moveProjectAction(form: FormData) {
  const clientId = idOf(form, 'clientId');
  await decide(
    form,
    projectPage(form),
    async ({ database, context }) => {
      assertConfirmed(form);
      await updateProject(database, context, {
        projectId: idOf(form, 'id'),
        expectedVersion: versionOf(form),
        clientId: clientId || null,
        ...impactOf(form),
      });
    },
    { keep: { move: clientId || 'none' } },
  );
}

export async function archiveProjectAction(form: FormData) {
  await decide(form, projectPage(form), ({ database, context }) =>
    setProjectArchived(database, context, {
      projectId: idOf(form, 'id'),
      expectedVersion: versionOf(form),
      archived: text(form, 'archived') === 'yes',
    }),
  );
}

// --- The company itself
export async function renameOrganizationAction(
  _previous: RenameFormState,
  form: FormData,
): Promise<RenameFormState> {
  return rename(
    form,
    (org) => `/o/${org}/settings`,
    ({ database, context }, name) =>
      renameOrganization(database, context, { name, expectedName: text(form, 'version') }),
  );
}

// --- People and teams
export async function setManagerAction(form: FormData) {
  await decide(form, personPage(form), ({ database, context }) =>
    setMemberManager(database, context, {
      membershipId: idOf(form, 'id'),
      managerMembershipId: idOf(form, 'managerMembershipId') || null,
      expectedManagerId: idOf(form, 'expectedManagerId') || null,
    }),
  );
}

export async function renameTeamAction(
  _previous: RenameFormState,
  form: FormData,
): Promise<RenameFormState> {
  return rename(form, teamPage(form), ({ database, context }, name) =>
    renameTeam(database, context, {
      teamId: idOf(form, 'id'),
      name,
      expectedName: text(form, 'version'),
    }),
  );
}

export async function deleteTeamAction(form: FormData) {
  await decide(
    form,
    teamPage(form),
    async ({ database, context }) => {
      assertConfirmed(form);
      await deleteTeam(database, context, {
        teamId: idOf(form, 'id'),
        impact: text(form, 'impact'),
      });
    },
    { done: (org) => `/o/${org}/people?show=teams` },
  );
}
