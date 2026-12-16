// A client's page and what can be changed on it (UX-16, KNOW-04). Projects are in project-pages.ts.
//
// Reading goes through the row security 0209 and 0211 put on both tables, so a client somebody may not see
// is simply not there: the same NOT_FOUND as one that never existed, and no name, count or error that says
// otherwise. Nothing here widens or narrows who can see a client without first saying who gains or loses
// sight of it, and being told that the person read it.
import { createHash } from 'node:crypto';
import {
  appendAudit,
  clientReaders,
  clients,
  memberships,
  projects,
  users,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { audienceChange, type ClientAudienceFacts } from '@ensemus/domain/client-access';
import { can, type Capability, type Classification } from '@ensemus/domain/policy';
import { WORK_STATES, type WorkState } from '@ensemus/domain/work-unit';
import { and, asc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { AppError, busyFromDatabase, pgCode } from './errors';
import { idSchema } from './ids';
import { traverseGraph } from './knowledge/graph';
import { notify, visibleTo } from './work';

/** Work nobody has to do anything more about. Everything else is open. */
const CLOSED_WORK_STATES: readonly WorkState[] = ['completed', 'failed', 'cancelled'];
export const OPEN_WORK_STATES: readonly WorkState[] = WORK_STATES.filter(
  (state) => !CLOSED_WORK_STATES.includes(state),
);

const SHOWN_WORK = 20;
export const pageName = z.string().trim().min(1).max(200);
export const pageVersion = z.number().int().positive();
export const impactSchema = z
  .string()
  .regex(/^[0-9a-f]{64}$/)
  .optional();
const classification = z.enum(['public', 'internal', 'confidential', 'restricted']);

export type NamedPerson = { membershipId: string; name: string };
export type WorkLine = {
  id: string;
  title: string;
  status: string;
  dueAt: Date | null;
  ownerMembershipId: string;
  ownerName: string | null;
  projectId: string | null;
  projectName: string | null;
};
export type AccessChange = {
  version: number;
  /** People who can see it after this, and cannot now. */
  gains: NamedPerson[];
  /** People who can see it now, and will not after this. */
  loses: NamedPerson[];
  /** How many people can see it once this is done. */
  after: number;
  /** Stands for exactly this change to exactly these people. Sent back to say they were read. */
  impact: string;
};

export function idOr404(value: string) {
  const parsed = idSchema.safeParse(value);
  if (!parsed.success) throw new AppError('NOT_FOUND');
  return parsed.data;
}

export function parseInput<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return parsed.data;
}

/** The person asking, read now. A workflow or an assistant never opens or changes one of these pages. */
export async function pagePerson(tx: Tx, context: TenantContext, capability?: Capability) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  const [member] = await tx
    .select()
    .from(memberships)
    .where(and(eq(memberships.id, context.membershipId), eq(memberships.status, 'active')));
  if (!member || (capability && !can(member.role, capability))) throw new AppError('FORBIDDEN');
  return member;
}

export function activePeople(tx: Tx) {
  return tx
    .select({ membershipId: memberships.id, role: memberships.role, name: users.name })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.status, 'active'))
    .orderBy(asc(users.name), asc(memberships.id));
}

export type ClientRow = typeof clients.$inferSelect;

export async function readClient(tx: Tx, id: string, lock?: 'update') {
  const query = tx.select().from(clients).where(eq(clients.id, id));
  const [row] = await (lock ? query.for(lock) : query);
  if (!row) throw new AppError('NOT_FOUND');
  return row;
}

async function factsOf(tx: Tx, client: ClientRow): Promise<NonNullable<ClientAudienceFacts>> {
  const readers = await tx
    .select({ id: clientReaders.membershipId })
    .from(clientReaders)
    .where(eq(clientReaders.clientId, client.id));
  return {
    classification: client.classification as Classification,
    ownerMembershipId: client.ownerMembershipId,
    readerMembershipIds: readers.map(({ id }) => id),
  };
}

/** A project with no client can be seen by everyone here, which is what `null` stands for. */
export const audienceFacts = async (
  tx: Tx,
  client: ClientRow | null,
): Promise<ClientAudienceFacts> => (client ? factsOf(tx, client) : null);

export async function describeChange(
  tx: Tx,
  subject: { ref: string; version: number; to: unknown },
  before: ClientAudienceFacts,
  after: ClientAudienceFacts,
): Promise<AccessChange> {
  const people = await activePeople(tx);
  const change = audienceChange(before, after, people);
  const named = (ids: readonly string[]) =>
    people
      .filter(({ membershipId }) => ids.includes(membershipId))
      .map(({ membershipId, name }) => ({ membershipId, name }));
  return {
    version: subject.version,
    gains: named(change.gains),
    loses: named(change.loses),
    after: change.after,
    impact: createHash('sha256')
      .update(JSON.stringify([subject, change.gains, change.loses]))
      .digest('hex'),
  };
}

/** Nobody gains or loses sight of something without the person deciding it having read who. */
export function assertRead(change: AccessChange, seen: string | undefined) {
  if (change.gains.length === 0 && change.loses.length === 0) return;
  if (seen === undefined) throw new AppError('ACCESS_CHANGE_UNCONFIRMED');
  // The people changed since the page was shown, so what was read is no longer what would happen.
  if (seen !== change.impact) throw new AppError('VERSION_CONFLICT');
}

/** A policy or a guard refused the row itself. The person could see it, so they are told no, not 404. */
export function changeRefused(error: unknown) {
  const busy = busyFromDatabase(error);
  if (busy) return busy;
  if (pgCode(error) === '42501') return new AppError('FORBIDDEN');
  return error;
}

export function recordChange(
  tx: Tx,
  context: TenantContext,
  action: string,
  targetRef: string,
  safeReason?: string,
) {
  return appendAudit(tx, {
    organizationId: context.organizationId,
    actorType: 'user',
    actorId: context.membershipId,
    action,
    targetRef,
    decision: 'allow',
    ...(safeReason ? { safeReason } : {}),
  });
}

// --- Work shown on these pages. Always by the work's own access rule, never by the client's.
export const openWork = inArray(workUnits.status, [...OPEN_WORK_STATES]);

/** What is due soonest first, then what moved last. */
const dueFirst = [
  sql`${workUnits.dueAt} asc nulls last`,
  sql`${workUnits.updatedAt} desc`,
  sql`${workUnits.id}`,
];

export function workLines(
  tx: Tx,
  context: TenantContext,
  scope: SQL | undefined,
  limit = SHOWN_WORK,
): Promise<WorkLine[]> {
  return tx
    .select({
      id: workUnits.id,
      title: workUnits.title,
      status: workUnits.status,
      dueAt: workUnits.dueAt,
      ownerMembershipId: workUnits.ownerMembershipId,
      ownerName: users.name,
      // Null where the reader cannot see the project, whatever the work itself says.
      projectId: projects.id,
      projectName: projects.name,
    })
    .from(workUnits)
    .leftJoin(projects, eq(projects.id, workUnits.projectId))
    .leftJoin(memberships, eq(memberships.id, workUnits.ownerMembershipId))
    .leftJoin(users, eq(users.id, memberships.userId))
    .where(and(visibleTo(context), scope))
    .orderBy(...dueFirst)
    .limit(limit);
}

export async function countWork(tx: Tx, context: TenantContext, scope: SQL | undefined) {
  const rows = await tx
    .select({ status: workUnits.status, n: sql<number>`count(*)::int` })
    .from(workUnits)
    .where(and(visibleTo(context), scope))
    .groupBy(workUnits.status);
  const counts = new Map(rows.map((row) => [row.status, row.n]));
  const byStatus = WORK_STATES.flatMap((status) => {
    const count = counts.get(status) ?? 0;
    return count ? [{ status, count }] : [];
  });
  return {
    byStatus,
    open: byStatus
      .filter(({ status }) => OPEN_WORK_STATES.includes(status))
      .reduce((total, { count }) => total + count, 0),
  };
}

const inClient = (clientId: string) =>
  sql`${workUnits.projectId} in (select p.id from work.projects p where p.client_id = ${clientId}::uuid)`;

export async function namePerson(tx: Tx, membershipId: string | null) {
  if (!membershipId) return null;
  const [row] = await tx
    .select({
      membershipId: memberships.id,
      name: users.name,
      status: memberships.status,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.id, membershipId));
  return row ?? null;
}

/**
 * Who may change a client. Its owner, always. When it has none, or its owner was disabled, an organization
 * owner or admin who can already see it may name a new one, and change nothing else until they have.
 */
async function clientRights(tx: Tx, context: TenantContext, client: ClientRow) {
  const member = await pagePerson(tx, context);
  const owner = await namePerson(tx, client.ownerMembershipId);
  const manages = can(member.role, 'client.manage');
  const canManage = manages && client.ownerMembershipId === member.id;
  const looksAfterEveryone = member.role === 'owner' || member.role === 'admin';
  return {
    owner,
    canManage,
    canAssignOwner: canManage || (manages && looksAfterEveryone && owner?.status !== 'active'),
  };
}

/** Everything a client's page says. Each part holds only what this person may see for itself. */
export async function getClientPage(
  database: AppDatabase,
  context: TenantContext,
  clientId: string,
) {
  const id = idOr404(clientId);
  const page = await withTenantTx(database, context, async (tx) => {
    await pagePerson(tx, context);
    const client = await readClient(tx, id);
    const rights = await clientRights(tx, context, client);
    const people = await activePeople(tx);
    const facts = await factsOf(tx, client);
    const ownProjects = await tx
      .select({ id: projects.id, name: projects.name, archivedAt: projects.archivedAt })
      .from(projects)
      .where(eq(projects.clientId, id))
      .orderBy(asc(projects.name), asc(projects.id));
    const openRows = await tx
      .select({ projectId: workUnits.projectId, n: sql<number>`count(*)::int` })
      .from(workUnits)
      .where(and(visibleTo(context), openWork, inClient(id)))
      .groupBy(workUnits.projectId);
    const openIn = new Map(openRows.map((row) => [row.projectId, row.n]));
    return {
      client: {
        id: client.id,
        displayName: client.displayName,
        classification: client.classification as Classification,
        version: client.accessVersion,
        archivedAt: client.archivedAt,
        createdAt: client.createdAt,
      },
      ...rights,
      /** How many people can see it. Which people were named is its owner's to see. */
      audienceSize: audienceChange(facts, facts, people).after,
      namedPeople: rights.canManage
        ? people
            .filter(
              ({ membershipId }) =>
                facts.readerMembershipIds.includes(membershipId) &&
                membershipId !== client.ownerMembershipId,
            )
            .map(({ membershipId, name }) => ({ membershipId, name }))
        : null,
      projects: ownProjects.map((project) => ({
        ...project,
        openWork: openIn.get(project.id) ?? 0,
      })),
      openWork: openRows.reduce((total, row) => total + row.n, 0),
      work: await workLines(tx, context, and(inClient(id), openWork)),
    };
  });
  // The graph filters both ends of every link by the reader's own access before anything is returned.
  const linked = await traverseGraph(database, context, {
    from: { type: 'client', id },
    nodeTypes: ['knowledge_source', 'membership', 'team'],
    depth: 1,
  });
  const ofType = (type: string) =>
    linked.nodes
      .filter((node) => node.type === type && node.depth === 1)
      .map(({ id: nodeId, label }) => ({ id: nodeId, label }));
  return {
    ...page,
    sources: ofType('knowledge_source'),
    people: ofType('membership'),
    teams: ofType('team'),
  };
}
export type ClientPage = Awaited<ReturnType<typeof getClientPage>>;

type ClientTarget = {
  classification?: Classification | undefined;
  ownerMembershipId?: string | undefined;
};

/**
 * What the client would look like afterwards. Whoever hands a client over goes on seeing it, as a named
 * person the new owner can remove: handing something over is not a decision to lose it.
 */
function clientAfter(
  before: NonNullable<ClientAudienceFacts>,
  to: ClientTarget,
  actor: string,
): NonNullable<ClientAudienceFacts> {
  const handsOver =
    to.ownerMembershipId !== undefined &&
    to.ownerMembershipId !== before.ownerMembershipId &&
    before.ownerMembershipId === actor;
  return {
    classification: to.classification ?? before.classification,
    ownerMembershipId: to.ownerMembershipId ?? before.ownerMembershipId,
    readerMembershipIds: handsOver
      ? [...before.readerMembershipIds, actor]
      : before.readerMembershipIds,
  };
}

async function clientChange(
  tx: Tx,
  context: TenantContext,
  client: ClientRow,
  to: ClientTarget,
): Promise<AccessChange> {
  if (to.ownerMembershipId !== undefined) {
    const next = await namePerson(tx, to.ownerMembershipId);
    if (!next) throw new AppError('NOT_FOUND', 'FOREIGN_REFERENCE');
    if (next.status !== 'active' || !can(next.role, 'client.manage'))
      throw new AppError('INVALID_INPUT');
  }
  const before = await factsOf(tx, client);
  const subject = {
    ref: `client:${client.id}`,
    version: client.accessVersion,
    to: [to.classification ?? null, to.ownerMembershipId ?? null],
  };
  return describeChange(tx, subject, before, clientAfter(before, to, context.membershipId));
}

const clientTarget = z
  .strictObject({
    clientId: idSchema,
    classification: classification.optional(),
    ownerMembershipId: idSchema.optional(),
  })
  .refine((value) => value.classification !== undefined || value.ownerMembershipId !== undefined);

/** Who would gain or lose sight of a client. Asking changes nothing. */
export async function previewClientChange(
  database: AppDatabase,
  context: TenantContext,
  raw: { clientId: string; classification?: string; ownerMembershipId?: string },
): Promise<AccessChange> {
  idOr404(raw.clientId);
  const { clientId, ...to } = parseInput(clientTarget, raw);
  return withTenantTx(database, context, async (tx) => {
    const client = await readClient(tx, clientId);
    const rights = await clientRights(tx, context, client);
    if (to.classification !== undefined ? !rights.canManage : !rights.canAssignOwner)
      throw new AppError('FORBIDDEN');
    return clientChange(tx, context, client, to);
  });
}

const clientPatch = z
  .strictObject({
    clientId: idSchema,
    expectedVersion: pageVersion,
    displayName: pageName.optional(),
    classification: classification.optional(),
    ownerMembershipId: idSchema.optional(),
    impact: impactSchema,
  })
  .refine(
    (value) =>
      value.displayName !== undefined ||
      value.classification !== undefined ||
      value.ownerMembershipId !== undefined,
  );

/**
 * Renames a client, changes who can see it, or gives it a new owner. The last two say who gains or loses
 * sight of it, and go ahead only with the `impact` that `previewClientChange` gave for the same people.
 */
export async function updateClient(
  database: AppDatabase,
  context: TenantContext,
  raw: {
    clientId: string;
    expectedVersion: number;
    displayName?: string;
    classification?: string;
    ownerMembershipId?: string;
    impact?: string;
  },
): Promise<{ version: number }> {
  idOr404(raw.clientId);
  const input = parseInput(clientPatch, raw);
  try {
    return await withTenantTx(database, context, async (tx) => {
      const client = await readClient(tx, input.clientId, 'update');
      const rights = await clientRights(tx, context, client);
      const onlyOwner = input.displayName === undefined && input.classification === undefined;
      if (onlyOwner ? !rights.canAssignOwner : !rights.canManage) throw new AppError('FORBIDDEN');
      if (client.accessVersion !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');
      if (input.classification !== undefined || input.ownerMembershipId !== undefined)
        assertRead(
          await clientChange(tx, context, client, {
            classification: input.classification,
            ownerMembershipId: input.ownerMembershipId,
          }),
          input.impact,
        );
      const newOwner =
        input.ownerMembershipId !== undefined &&
        input.ownerMembershipId !== client.ownerMembershipId
          ? input.ownerMembershipId
          : null;
      // Both of these are the owner's to write, so they come before the client stops being theirs.
      if (newOwner && rights.canManage) {
        await tx
          .insert(clientReaders)
          .values({
            organizationId: context.organizationId,
            clientId: client.id,
            membershipId: context.membershipId,
            grantedByMembershipId: context.membershipId,
          })
          .onConflictDoNothing();
        await tx
          .delete(clientReaders)
          .where(
            and(eq(clientReaders.clientId, client.id), eq(clientReaders.membershipId, newOwner)),
          );
      }
      const version = client.accessVersion + 1;
      const changed = await tx
        .update(clients)
        .set({
          accessVersion: version,
          ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
          ...(input.classification !== undefined ? { classification: input.classification } : {}),
          ...(newOwner ? { ownerMembershipId: newOwner } : {}),
        })
        .where(and(eq(clients.id, client.id), eq(clients.accessVersion, input.expectedVersion)))
        .returning({ id: clients.id });
      if (changed.length !== 1) throw new AppError('VERSION_CONFLICT');
      const ref = `client:${client.id}`;
      if (input.displayName !== undefined && input.displayName !== client.displayName)
        await recordChange(tx, context, 'client.renamed', ref);
      if (input.classification !== undefined && input.classification !== client.classification)
        await recordChange(
          tx,
          context,
          'client.visibility_changed',
          ref,
          input.classification.toUpperCase(),
        );
      if (newOwner) {
        await recordChange(
          tx,
          context,
          'client.owner_changed',
          ref,
          rights.canManage ? undefined : 'OWNER_UNAVAILABLE',
        );
        await notify(tx, context, [newOwner], 'client.assigned', ref);
      }
      return { version };
    });
  } catch (error) {
    throw changeRefused(error);
  }
}

const archiveClientInput = z.strictObject({
  clientId: idSchema,
  expectedVersion: pageVersion,
  archived: z.boolean(),
});

/**
 * Puts a client away, or brings it back. Refused while work under it that this person can see is open.
 * Work they cannot see is not counted, because saying it exists would be telling them. It carries on.
 */
export async function setClientArchived(
  database: AppDatabase,
  context: TenantContext,
  raw: { clientId: string; expectedVersion: number; archived: boolean },
): Promise<{ version: number }> {
  idOr404(raw.clientId);
  const input = parseInput(archiveClientInput, raw);
  try {
    return await withTenantTx(database, context, async (tx) => {
      const client = await readClient(tx, input.clientId, 'update');
      const rights = await clientRights(tx, context, client);
      if (!rights.canManage) throw new AppError('FORBIDDEN');
      if (client.accessVersion !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');
      if ((client.archivedAt !== null) === input.archived) return { version: client.accessVersion };
      if (input.archived) {
        // Anyone adding work locks its project first, so nothing can slip in behind this count.
        await tx
          .select({ id: projects.id })
          .from(projects)
          .where(eq(projects.clientId, client.id))
          .orderBy(asc(projects.id))
          .for('update');
        if ((await countWork(tx, context, inClient(client.id))).open > 0)
          throw new AppError('CLIENT_HAS_OPEN_WORK');
      }
      const version = client.accessVersion + 1;
      await tx
        .update(clients)
        .set({ archivedAt: input.archived ? new Date() : null, accessVersion: version })
        .where(eq(clients.id, client.id));
      await recordChange(
        tx,
        context,
        input.archived ? 'client.archived' : 'client.restored',
        `client:${client.id}`,
      );
      return { version };
    });
  } catch (error) {
    throw changeRefused(error);
  }
}
