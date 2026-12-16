// A project's page and what can be changed on it (UX-16). A project is seen by whoever can see its client,
// so moving one is a change to who can see it, and says so first in the same way a client's own page does.
import {
  clients,
  projects,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { audienceChange } from '@ensemus/domain/client-access';
import { can, type Classification } from '@ensemus/domain/policy';
import { and, eq, isNotNull, isNull, or } from 'drizzle-orm';
import { z } from 'zod';
import {
  activePeople,
  assertRead,
  audienceFacts,
  changeRefused,
  countWork,
  describeChange,
  idOr404,
  impactSchema,
  openWork,
  pageName,
  pagePerson,
  pageVersion,
  parseInput,
  readClient,
  recordChange,
  workLines,
  type AccessChange,
  type ClientRow,
} from './client-pages';
import { AppError } from './errors';
import { idSchema } from './ids';

/** Which archived ones a list holds. A picker never offers something put away. */
export type ArchivedFilter = 'exclude' | 'only' | 'include';

export function clientsFilter(archived: ArchivedFilter) {
  if (archived === 'include') return undefined;
  return archived === 'only' ? isNotNull(clients.archivedAt) : isNull(clients.archivedAt);
}

/** For a query with `clients` left joined. A project is put away when it is, or when its client is. */
export function projectsFilter(archived: ArchivedFilter) {
  if (archived === 'include') return undefined;
  return archived === 'only'
    ? or(isNotNull(projects.archivedAt), isNotNull(clients.archivedAt))
    : and(isNull(projects.archivedAt), isNull(clients.archivedAt));
}

type ProjectRow = typeof projects.$inferSelect;

async function readProject(tx: Tx, id: string, lock?: 'update') {
  const query = tx.select().from(projects).where(eq(projects.id, id));
  const [row] = await (lock ? query.for(lock) : query);
  if (!row) throw new AppError('NOT_FOUND');
  return row;
}

/** Taking a project away from a private client is that client's owner's decision (0209). */
const mayMoveFrom = (context: TenantContext, client: ClientRow | null) =>
  !client ||
  client.classification === 'public' ||
  client.classification === 'internal' ||
  client.ownerMembershipId === context.membershipId;

export async function getProjectPage(
  database: AppDatabase,
  context: TenantContext,
  projectId: string,
) {
  const id = idOr404(projectId);
  return withTenantTx(database, context, async (tx) => {
    const member = await pagePerson(tx, context);
    const project = await readProject(tx, id);
    const client = project.clientId ? await readClient(tx, project.clientId) : null;
    const facts = await audienceFacts(tx, client);
    const scope = eq(workUnits.projectId, id);
    const counts = await countWork(tx, context, scope);
    const canManage = can(member.role, 'project.manage');
    return {
      project: {
        id: project.id,
        name: project.name,
        version: project.version,
        archivedAt: project.archivedAt,
        createdAt: project.createdAt,
      },
      client: client
        ? {
            id: client.id,
            displayName: client.displayName,
            classification: client.classification as Classification,
            archivedAt: client.archivedAt,
          }
        : null,
      audienceSize: audienceChange(facts, facts, await activePeople(tx)).after,
      canManage,
      canMove: canManage && mayMoveFrom(context, client),
      workByStatus: counts.byStatus,
      openWork: counts.open,
      dueNext: await workLines(tx, context, and(scope, openWork, isNotNull(workUnits.dueAt)), 5),
      work: await workLines(tx, context, and(scope, openWork)),
    };
  });
}
export type ProjectPage = Awaited<ReturnType<typeof getProjectPage>>;

async function projectMove(
  tx: Tx,
  context: TenantContext,
  project: ProjectRow,
  clientId: string | null,
  lock = false,
): Promise<AccessChange> {
  let next: ClientRow | null = null;
  if (clientId) {
    const query = tx.select().from(clients).where(eq(clients.id, clientId));
    // The client's row comes before the project's here and in setClientArchived, so neither waits on the
    // other, and a client cannot be put away while a project is moving into it.
    const [row] = await (lock ? query.for('share') : query);
    if (!row) throw new AppError('NOT_FOUND', 'FOREIGN_REFERENCE');
    if (row.archivedAt && row.id !== project.clientId) throw new AppError('CLIENT_ARCHIVED');
    next = row;
  }
  const current = project.clientId ? await readClient(tx, project.clientId) : null;
  if (!mayMoveFrom(context, current)) throw new AppError('FORBIDDEN');
  return describeChange(
    tx,
    { ref: `project:${project.id}`, version: project.version, to: [clientId] },
    await audienceFacts(tx, current),
    await audienceFacts(tx, next),
  );
}

/** Who would gain or lose sight of a project by moving it to another client, or to none. */
export async function previewProjectMove(
  database: AppDatabase,
  context: TenantContext,
  raw: { projectId: string; clientId: string | null },
): Promise<AccessChange> {
  const projectId = idOr404(raw.projectId);
  const clientId = raw.clientId === null ? null : idOr404(raw.clientId);
  return withTenantTx(database, context, async (tx) => {
    await pagePerson(tx, context, 'project.manage');
    return projectMove(tx, context, await readProject(tx, projectId), clientId);
  });
}

const projectPatch = z
  .strictObject({
    projectId: idSchema,
    expectedVersion: pageVersion,
    name: pageName.optional(),
    clientId: idSchema.nullable().optional(),
    impact: impactSchema,
  })
  .refine((value) => value.name !== undefined || value.clientId !== undefined);

/** Renames a project or moves it. A move that changes who can see it needs the `impact` of its preview. */
export async function updateProject(
  database: AppDatabase,
  context: TenantContext,
  raw: {
    projectId: string;
    expectedVersion: number;
    name?: string;
    clientId?: string | null;
    impact?: string;
  },
): Promise<{ version: number }> {
  idOr404(raw.projectId);
  if (typeof raw.clientId === 'string') idOr404(raw.clientId);
  const input = parseInput(projectPatch, raw);
  try {
    return await withTenantTx(database, context, async (tx) => {
      await pagePerson(tx, context, 'project.manage');
      const seen = await readProject(tx, input.projectId);
      const clientId = input.clientId === undefined ? seen.clientId : input.clientId;
      const change =
        clientId === seen.clientId ? null : await projectMove(tx, context, seen, clientId, true);
      const project = await readProject(tx, input.projectId, 'update');
      if (project.version !== input.expectedVersion || project.clientId !== seen.clientId)
        throw new AppError('VERSION_CONFLICT');
      if (change) assertRead(change, input.impact);
      const version = project.version + 1;
      await tx
        .update(projects)
        .set({
          version,
          ...(change ? { clientId } : {}),
          ...(input.name !== undefined ? { name: input.name } : {}),
        })
        .where(eq(projects.id, project.id));
      const ref = `project:${project.id}`;
      if (input.name !== undefined && input.name !== project.name)
        await recordChange(tx, context, 'project.renamed', ref);
      if (change) await recordChange(tx, context, 'project.moved', ref);
      return { version };
    });
  } catch (error) {
    throw changeRefused(error);
  }
}

const archiveProjectInput = z.strictObject({
  projectId: idSchema,
  expectedVersion: pageVersion,
  archived: z.boolean(),
});

/** Puts a project away, or brings it back. The same refusal as a client, for the same reason. */
export async function setProjectArchived(
  database: AppDatabase,
  context: TenantContext,
  raw: { projectId: string; expectedVersion: number; archived: boolean },
): Promise<{ version: number }> {
  idOr404(raw.projectId);
  const input = parseInput(archiveProjectInput, raw);
  try {
    return await withTenantTx(database, context, async (tx) => {
      await pagePerson(tx, context, 'project.manage');
      const project = await readProject(tx, input.projectId, 'update');
      if (project.version !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');
      if ((project.archivedAt !== null) === input.archived) return { version: project.version };
      if (input.archived) {
        const { open } = await countWork(tx, context, eq(workUnits.projectId, project.id));
        if (open > 0) throw new AppError('PROJECT_HAS_OPEN_WORK');
      } else if (project.clientId && (await readClient(tx, project.clientId)).archivedAt) {
        throw new AppError('CLIENT_ARCHIVED');
      }
      const version = project.version + 1;
      await tx
        .update(projects)
        .set({ archivedAt: input.archived ? new Date() : null, version })
        .where(eq(projects.id, project.id));
      await recordChange(
        tx,
        context,
        input.archived ? 'project.archived' : 'project.restored',
        `project:${project.id}`,
      );
      return { version };
    });
  } catch (error) {
    throw changeRefused(error);
  }
}
