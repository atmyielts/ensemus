import 'server-only';
import {
  deleteTeam,
  getClientPage,
  getPersonPage,
  getProjectPage,
  getTeamPage,
  idSchema,
  listClients,
  listProjects,
  previewClientChange,
  previewProjectMove,
  renameTeam,
  setClientArchived,
  setMemberManager,
  setProjectArchived,
  updateClient,
  updateProject,
  type AccessChange,
  type ClientPage,
  type NamedPerson,
  type PersonPage,
  type ProjectPage,
  type TeamPage,
  type WorkLine,
} from '@ensemus/application';
import { z } from 'zod';
import { apiRoute, etag, organizationParams, readIfMatch, readJson, readQuery } from './api';

// Clients, projects, people and teams over the API, by the same services as their pages. A client this
// person cannot see answers NOT_FOUND everywhere, exactly as one that never existed does.

const clientParams = z.object({ organizationId: idSchema, clientId: idSchema });
const projectParams = z.object({ organizationId: idSchema, projectId: idSchema });
const memberParams = z.object({ organizationId: idSchema, membershipId: idSchema });
const teamParams = z.object({ organizationId: idSchema, teamId: idSchema });

const personDto = (person: NamedPerson) => ({
  membership_id: person.membershipId,
  name: person.name,
});
const workDto = (line: WorkLine) => ({
  id: line.id,
  title: line.title,
  status: line.status,
  due_at: line.dueAt?.toISOString() ?? null,
  owner_membership_id: line.ownerMembershipId,
  project_id: line.projectId,
});
const changeDto = (change: AccessChange) => ({
  version: change.version,
  gains: change.gains.map(personDto),
  loses: change.loses.map(personDto),
  audience_after: change.after,
  impact: change.impact,
});
const clientDto = (page: ClientPage) => ({
  id: page.client.id,
  display_name: page.client.displayName,
  classification: page.client.classification,
  version: page.client.version,
  archived_at: page.client.archivedAt?.toISOString() ?? null,
  owner: page.owner ? personDto(page.owner) : null,
  audience_size: page.audienceSize,
  can_manage: page.canManage,
  can_assign_owner: page.canAssignOwner,
  projects: page.projects.map((project) => ({
    id: project.id,
    name: project.name,
    archived_at: project.archivedAt?.toISOString() ?? null,
    open_work: project.openWork,
  })),
  open_work: page.openWork,
  work: page.work.map(workDto),
  linked_sources: page.sources,
  linked_people: page.people,
  linked_teams: page.teams,
});
const projectDto = (page: ProjectPage) => ({
  id: page.project.id,
  name: page.project.name,
  version: page.project.version,
  archived_at: page.project.archivedAt?.toISOString() ?? null,
  client: page.client
    ? {
        id: page.client.id,
        display_name: page.client.displayName,
        archived_at: page.client.archivedAt?.toISOString() ?? null,
      }
    : null,
  audience_size: page.audienceSize,
  can_manage: page.canManage,
  can_move: page.canMove,
  work_by_status: page.workByStatus,
  open_work: page.openWork,
  due_next: page.dueNext.map(workDto),
  work: page.work.map(workDto),
});
const memberDto = (page: PersonPage) => ({
  membership_id: page.membershipId,
  name: page.name,
  email: page.email,
  role: page.role,
  status: page.status,
  manager: page.manager ? personDto(page.manager) : null,
  reports: page.reports.map(personDto),
  teams: page.teams,
  clients: page.clients.map((client) => ({ id: client.id, display_name: client.displayName })),
  open_work: page.openWork,
  work: page.work.map(workDto),
  waiting_decisions: page.decisions.map((row) => ({
    approval_id: row.id,
    work_unit_id: row.workUnitId,
    expires_at: row.expiresAt.toISOString(),
  })),
});
const teamDto = (page: TeamPage) => ({
  id: page.id,
  name: page.name,
  parent: page.parent,
  teams_inside: page.teamsInside,
  member_count: page.memberCount,
  members_hidden: page.membersHidden,
  members: page.members.map(personDto),
  mirrored: page.mirrored,
  deletion: page.deletion
    ? {
        members: page.deletion.members,
        shared_documents: page.deletion.sharedDocuments,
        facts: page.deletion.facts,
        impact: page.deletion.impact,
      }
    : null,
});

const archivedQuery = z.object({
  archived: z.enum(['exclude', 'only', 'include']).default('exclude'),
});
const impact = z
  .string()
  .regex(/^[0-9a-f]{64}$/)
  .optional();
const name = z.string().trim().min(1).max(200);
const classification = z.enum(['public', 'internal', 'confidential', 'restricted']);

/** Archiving stands alone, so one request is one decision with one entry in the record. */
const archivesAlone = (body: { archived?: boolean | undefined }) =>
  body.archived === undefined || Object.keys(body).length === 1;
const notEmpty = (body: object) => Object.keys(body).some((key) => key !== 'impact');

// --- Clients
export const clientsGET = apiRoute(organizationParams, async ({ request, context, database }) => {
  const rows = await listClients(database, context, readQuery(request, archivedQuery));
  return Response.json({
    items: rows.map((row) => ({
      id: row.id,
      display_name: row.displayName,
      classification: row.classification,
      owner_membership_id: row.ownerMembershipId,
      archived_at: row.archivedAt?.toISOString() ?? null,
    })),
  });
});

export const clientGET = apiRoute(clientParams, async ({ context, database, params }) => {
  const page = await getClientPage(database, context, params.clientId);
  return Response.json(clientDto(page), { headers: { ETag: etag(page.client.version) } });
});

const clientPatch = z
  .strictObject({
    display_name: name.optional(),
    classification: classification.optional(),
    owner_membership_id: idSchema.optional(),
    archived: z.boolean().optional(),
    impact,
  })
  .refine(notEmpty)
  .refine(archivesAlone);

export const clientPATCH = apiRoute(
  clientParams,
  async ({ request, context, database, params }) => {
    const expectedVersion = readIfMatch(request);
    const body = await readJson(request, clientPatch);
    const target = { clientId: params.clientId, expectedVersion };
    const { version } =
      body.archived !== undefined
        ? await setClientArchived(database, context, { ...target, archived: body.archived })
        : await updateClient(database, context, {
            ...target,
            ...(body.display_name !== undefined ? { displayName: body.display_name } : {}),
            ...(body.classification !== undefined ? { classification: body.classification } : {}),
            ...(body.owner_membership_id !== undefined
              ? { ownerMembershipId: body.owner_membership_id }
              : {}),
            ...(body.impact !== undefined ? { impact: body.impact } : {}),
          });
    return Response.json({ id: params.clientId, version }, { headers: { ETag: etag(version) } });
  },
);

const clientChangeQuery = z.object({
  classification: classification.optional(),
  owner_membership_id: idSchema.optional(),
});
export const clientAccessChangeGET = apiRoute(
  clientParams,
  async ({ request, context, database, params }) => {
    const query = readQuery(request, clientChangeQuery);
    return Response.json(
      changeDto(
        await previewClientChange(database, context, {
          clientId: params.clientId,
          ...(query.classification ? { classification: query.classification } : {}),
          ...(query.owner_membership_id ? { ownerMembershipId: query.owner_membership_id } : {}),
        }),
      ),
    );
  },
);

// --- Projects
export const projectsGET = apiRoute(organizationParams, async ({ request, context, database }) => {
  const rows = await listProjects(database, context, readQuery(request, archivedQuery));
  return Response.json({
    items: rows.map((row) => ({ id: row.id, name: row.name, client_id: row.clientId })),
  });
});

export const projectGET = apiRoute(projectParams, async ({ context, database, params }) => {
  const page = await getProjectPage(database, context, params.projectId);
  return Response.json(projectDto(page), { headers: { ETag: etag(page.project.version) } });
});

const projectPatch = z
  .strictObject({
    name: name.optional(),
    client_id: idSchema.nullable().optional(),
    archived: z.boolean().optional(),
    impact,
  })
  .refine(notEmpty)
  .refine(archivesAlone);

export const projectPATCH = apiRoute(
  projectParams,
  async ({ request, context, database, params }) => {
    const expectedVersion = readIfMatch(request);
    const body = await readJson(request, projectPatch);
    const target = { projectId: params.projectId, expectedVersion };
    const { version } =
      body.archived !== undefined
        ? await setProjectArchived(database, context, { ...target, archived: body.archived })
        : await updateProject(database, context, {
            ...target,
            ...(body.name !== undefined ? { name: body.name } : {}),
            ...(body.client_id !== undefined ? { clientId: body.client_id } : {}),
            ...(body.impact !== undefined ? { impact: body.impact } : {}),
          });
    return Response.json({ id: params.projectId, version }, { headers: { ETag: etag(version) } });
  },
);

export const projectAccessChangeGET = apiRoute(
  projectParams,
  async ({ request, context, database, params }) => {
    const query = readQuery(request, z.object({ client_id: idSchema.optional() }));
    return Response.json(
      changeDto(
        await previewProjectMove(database, context, {
          projectId: params.projectId,
          clientId: query.client_id ?? null,
        }),
      ),
    );
  },
);

// --- People and teams
export const memberGET = apiRoute(memberParams, async ({ context, database, params }) =>
  Response.json(memberDto(await getPersonPage(database, context, params.membershipId))),
);

const managerBody = z.strictObject({
  manager_membership_id: idSchema.nullable(),
  expected_manager_membership_id: idSchema.nullable(),
});
export const memberManagerPUT = apiRoute(
  memberParams,
  async ({ request, context, database, params }) => {
    const body = await readJson(request, managerBody);
    await setMemberManager(database, context, {
      membershipId: params.membershipId,
      managerMembershipId: body.manager_membership_id,
      expectedManagerId: body.expected_manager_membership_id,
    });
    return Response.json({
      membership_id: params.membershipId,
      manager_membership_id: body.manager_membership_id,
    });
  },
);

export const teamGET = apiRoute(teamParams, async ({ context, database, params }) =>
  Response.json(teamDto(await getTeamPage(database, context, params.teamId))),
);

const teamPatch = z.strictObject({ name, expected_name: z.string().max(500) });
export const teamPATCH = apiRoute(teamParams, async ({ request, context, database, params }) => {
  const body = await readJson(request, teamPatch);
  await renameTeam(database, context, {
    teamId: params.teamId,
    name: body.name,
    expectedName: body.expected_name,
  });
  return Response.json({ id: params.teamId, name: body.name });
});

export const teamDELETE = apiRoute(teamParams, async ({ request, context, database, params }) => {
  const query = readQuery(request, z.object({ impact: z.string().regex(/^[0-9a-f]{64}$/) }));
  await deleteTeam(database, context, { teamId: params.teamId, impact: query.impact });
  return new Response(null, { status: 204 });
});
