// Ready-made example companies (ADR-047). Adding one makes its clients, project and work in one
// transaction, so a failure leaves nothing behind. Removing one goes piece by piece through the same rules
// as doing it by hand: open work is cancelled, then the project and clients are archived. Nothing is deleted.
import {
  clients,
  projects,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { starterSets } from '@ensemus/database/product';
import { STARTER_KINDS, STARTER_SETS, type StarterKind } from '@ensemus/domain/starters';
import { isTerminal, type WorkState } from '@ensemus/domain/work-unit';
import { and, eq, inArray, isNull } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { setClientArchived } from './client-pages';
import { AppError, pgCode } from './errors';
import { canonicalId, idSchema } from './ids';
import { setProjectArchived } from './project-pages';
import { auditAction, createWorkUnitInTx, transitionWorkUnit } from './work';

const DAY = 86_400_000;

function assertManager(context: TenantContext) {
  if (context.actorType !== 'user' || (context.role !== 'owner' && context.role !== 'admin'))
    throw new AppError('FORBIDDEN');
}

export type StarterView = {
  id: string;
  kind: StarterKind;
  projectId: string;
  installedAt: Date;
};

/** The example companies in this organization now, not ones removed. */
export async function listStarters(
  database: AppDatabase,
  context: TenantContext,
): Promise<StarterView[]> {
  assertManager(context);
  const rows = await withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: starterSets.id,
        kind: starterSets.kind,
        projectId: starterSets.projectId,
        installedAt: starterSets.installedAt,
      })
      .from(starterSets)
      .where(isNull(starterSets.removedAt)),
  );
  return rows.filter((row): row is StarterView =>
    (STARTER_KINDS as readonly string[]).includes(row.kind),
  );
}

export async function addStarter(
  database: AppDatabase,
  context: TenantContext,
  raw: { kind: unknown; now?: Date },
): Promise<{ id: string; projectId: string }> {
  assertManager(context);
  const kind = z.enum(STARTER_KINDS).safeParse(raw.kind);
  if (!kind.success) throw new AppError('INVALID_INPUT');
  const set = STARTER_SETS[kind.data];
  const now = raw.now ?? new Date();
  try {
    return await withTenantTx(database, context, async (tx) => {
      const clientIds: string[] = [];
      for (const displayName of set.clients) {
        const id = randomUUID();
        await tx.insert(clients).values({
          organizationId: context.organizationId,
          id,
          displayName,
          classification: 'internal',
          ownerMembershipId: context.membershipId,
        });
        clientIds.push(id);
      }
      const projectId = randomUUID();
      await tx.insert(projects).values({
        organizationId: context.organizationId,
        id: projectId,
        name: set.project,
        clientId: clientIds[0]!,
      });
      const workIds: string[] = [];
      for (const work of set.work) {
        const made = await createWorkUnitInTx(tx, context, {
          title: work.title,
          objective: work.objective,
          projectId,
          classification: 'internal',
          dueAt: new Date(now.getTime() + work.dueInDays * DAY),
          completionCriteria: work.criteria.map((criterion) => ({ kind: criterion })),
        });
        workIds.push(made.id);
      }
      const [row] = await tx
        .insert(starterSets)
        .values({
          organizationId: context.organizationId,
          kind: kind.data,
          installedByMembershipId: context.membershipId,
          projectId,
          clientIds,
          workIds,
        })
        .returning({ id: starterSets.id });
      await auditAction(tx, context, 'starter.added', `starter:${row!.id}`);
      return { id: row!.id, projectId };
    });
  } catch (error) {
    if (pgCode(error) === '23505') throw new AppError('STARTER_ALREADY_ADDED');
    throw error;
  }
}

export type StarterRemoval = {
  removed: boolean;
  /** Example work, a project or a client left as it was, and the reason, for a person to look at. */
  leftAsItWas: { what: 'work' | 'project' | 'client'; id: string; code: string }[];
};

/**
 * Cancels the example work still open, then archives the example project and clients. Each goes through
 * the rules a person would meet doing it by hand; anything those refuse is left and reported, and the set
 * stays until a later try finishes it. Work someone completed is left completed.
 */
export async function removeStarter(
  database: AppDatabase,
  context: TenantContext,
  rawId: string,
): Promise<StarterRemoval> {
  assertManager(context);
  const parsed = idSchema.safeParse(rawId);
  if (!parsed.success) throw new AppError('NOT_FOUND');
  const id = canonicalId(parsed.data);
  const [set] = await withTenantTx(database, context, (tx) =>
    tx
      .select()
      .from(starterSets)
      .where(and(eq(starterSets.id, id), isNull(starterSets.removedAt))),
  );
  if (!set) throw new AppError('NOT_FOUND');
  const leftAsItWas: StarterRemoval['leftAsItWas'] = [];
  const note = (what: 'work' | 'project' | 'client', itemId: string, error: unknown) => {
    if (!(error instanceof AppError)) throw error;
    leftAsItWas.push({ what, id: itemId, code: error.code });
  };

  const works = await withTenantTx(database, context, (tx) =>
    tx
      .select({ id: workUnits.id, status: workUnits.status, version: workUnits.version })
      .from(workUnits)
      .where(inArray(workUnits.id, set.workIds)),
  );
  for (const work of works) {
    if (isTerminal(work.status as WorkState)) continue;
    await transitionWorkUnit(database, context, {
      id: work.id,
      expectedVersion: work.version,
      to: 'cancelled',
      reason: 'Example company removed.',
    }).catch((error: unknown) => note('work', work.id, error));
  }

  const [project] = await withTenantTx(database, context, (tx) =>
    tx
      .select({ version: projects.version, archivedAt: projects.archivedAt })
      .from(projects)
      .where(eq(projects.id, set.projectId)),
  );
  if (project && project.archivedAt === null)
    await setProjectArchived(database, context, {
      projectId: set.projectId,
      expectedVersion: project.version,
      archived: true,
    }).catch((error: unknown) => note('project', set.projectId, error));

  const kept = await withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: clients.id,
        version: clients.accessVersion,
        archivedAt: clients.archivedAt,
      })
      .from(clients)
      .where(inArray(clients.id, set.clientIds)),
  );
  for (const client of kept) {
    if (client.archivedAt !== null) continue;
    await setClientArchived(database, context, {
      clientId: client.id,
      expectedVersion: client.version,
      archived: true,
    }).catch((error: unknown) => note('client', client.id, error));
  }

  if (leftAsItWas.length > 0) return { removed: false, leftAsItWas };
  await withTenantTx(database, context, async (tx) => {
    const done = await tx
      .update(starterSets)
      .set({ removedAt: new Date(), removedByMembershipId: context.membershipId })
      .where(and(eq(starterSets.id, id), isNull(starterSets.removedAt)))
      .returning({ id: starterSets.id });
    if (done.length > 0) await auditAction(tx, context, 'starter.removed', `starter:${id}`);
  });
  return { removed: true, leftAsItWas };
}
