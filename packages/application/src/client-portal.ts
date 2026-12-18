// Client portal (ADR-065). Staff give a client's contact a secret link, and share pieces of work with that
// client one by one. Through the link the contact sees only the shared work (title, status, due date, kept
// fresh by the platform worker) and the conversation with the client about it, never internal comments,
// and can add to that conversation. The work's owner is told, and replies from the staff page.
import { createHash, randomBytes } from 'node:crypto';
import {
  clients,
  portalAccess,
  portalComments,
  portalShares,
  projects,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { withPortalTx } from '@ensemus/database/portal';
import { can } from '@ensemus/domain/policy';
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId, idSchema } from './ids';
import { passesRestoreLock, type RestoreLock } from './public-doors';
import { loadChangeable, loadReadable, notify } from './work';

export const NOTIFY_PORTAL_COMMENT = 'portal.client_commented';
const LINK_DAYS = 90;
const SHAREABLE = ['public', 'internal'];

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}
const body = z
  .string()
  .trim()
  .min(1)
  .max(2000)
  .refine((text) => !/[^\P{Cc}\n\t]/u.test(text));

/** The client the work belongs to, through its project. */
async function clientOfWork(
  tx: Parameters<Parameters<typeof withTenantTx>[2]>[0],
  workUnitId: string,
) {
  const [row] = await tx
    .select({ clientId: projects.clientId })
    .from(workUnits)
    .innerJoin(projects, eq(projects.id, workUnits.projectId))
    .where(eq(workUnits.id, workUnitId));
  return row?.clientId ?? null;
}

/** Makes a link for one contact of one client. Its owner or an owner/admin may. Returned once. */
export async function createPortalLink(
  database: AppDatabase,
  context: TenantContext,
  raw: { clientId: unknown; contactName: unknown },
): Promise<{ id: string; token: string }> {
  assertPerson(context);
  const parsed = z
    .object({ clientId: idSchema, contactName: z.string().trim().min(1).max(120) })
    .safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const token = randomBytes(32).toString('base64url');
  return withTenantTx(database, context, async (tx) => {
    const [client] = await tx
      .select({ id: clients.id, owner: clients.ownerMembershipId })
      .from(clients)
      .where(eq(clients.id, parsed.data.clientId));
    if (!client) throw new AppError('NOT_FOUND');
    if (client.owner !== context.membershipId && !can(context.role, 'client.manage'))
      throw new AppError('FORBIDDEN');
    const [row] = await tx
      .insert(portalAccess)
      .values({
        organizationId: context.organizationId,
        clientId: client.id,
        contactName: parsed.data.contactName,
        tokenSha256: createHash('sha256').update(token).digest('hex'),
        createdByMembershipId: context.membershipId,
        expiresAt: new Date(Date.now() + LINK_DAYS * 86_400_000),
      })
      .returning({ id: portalAccess.id });
    return { id: row!.id, token };
  });
}

export async function revokePortalLink(database: AppDatabase, context: TenantContext, id: string) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const [link] = await tx
      .select({ clientId: portalAccess.clientId, owner: clients.ownerMembershipId })
      .from(portalAccess)
      .innerJoin(clients, eq(clients.id, portalAccess.clientId))
      .where(and(eq(portalAccess.id, canonicalId(id)), isNull(portalAccess.revokedAt)));
    if (!link) throw new AppError('NOT_FOUND');
    if (link.owner !== context.membershipId && !can(context.role, 'client.manage'))
      throw new AppError('FORBIDDEN');
    await tx
      .update(portalAccess)
      .set({ revokedAt: new Date() })
      .where(eq(portalAccess.id, canonicalId(id)));
  });
}

/** Shares one piece of work with its client. Only someone who may change it; never confidential work. */
export async function sharePortalWork(
  database: AppDatabase,
  context: TenantContext,
  workUnitId: string,
) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const work = await loadChangeable(tx, context, canonicalId(workUnitId));
    if (!SHAREABLE.includes(work.classification)) throw new AppError('RESTRICTED_NOT_ALLOWED');
    const clientId = await clientOfWork(tx, work.id);
    if (!clientId) throw new AppError('INVALID_STATE');
    await tx
      .insert(portalShares)
      .values({
        organizationId: context.organizationId,
        workUnitId: work.id,
        clientId,
        title: work.title,
        status: work.status,
        dueAt: work.dueAt,
        sharedByMembershipId: context.membershipId,
      })
      .onConflictDoNothing();
  });
}

export async function unsharePortalWork(
  database: AppDatabase,
  context: TenantContext,
  workUnitId: string,
) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const work = await loadChangeable(tx, context, canonicalId(workUnitId));
    await tx.delete(portalShares).where(eq(portalShares.workUnitId, work.id));
  });
}

export type StaffPortalView = {
  links: Array<{
    id: string;
    clientName: string;
    contactName: string;
    expiresAt: Date;
    revokedAt: Date | null;
  }>;
  shares: Array<{
    workUnitId: string;
    title: string;
    clientName: string;
    comments: Array<{ id: string; fromClient: boolean; body: string; createdAt: Date }>;
  }>;
  clients: Array<{ id: string; name: string }>;
};

/** For staff: links they may see, shared work they can read, and its client conversation. */
export async function getStaffPortal(
  database: AppDatabase,
  context: TenantContext,
): Promise<StaffPortalView> {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const clientRows = await tx
      .select({ id: clients.id, name: clients.displayName })
      .from(clients)
      .orderBy(asc(clients.displayName))
      .limit(500);
    const nameOf = (id: string) => clientRows.find((c) => c.id === id)?.name ?? 'a client';
    const links = await tx
      .select()
      .from(portalAccess)
      .orderBy(desc(portalAccess.createdAt))
      .limit(100);
    const shares = await tx
      .select()
      .from(portalShares)
      .orderBy(desc(portalShares.refreshedAt))
      .limit(100);
    const comments = shares.length
      ? await tx
          .select()
          .from(portalComments)
          .where(
            inArray(
              portalComments.workUnitId,
              shares.map((s) => s.workUnitId),
            ),
          )
          .orderBy(asc(portalComments.createdAt))
      : [];
    return {
      clients: clientRows,
      links: links.map((l) => ({
        id: l.id,
        clientName: nameOf(l.clientId),
        contactName: l.contactName,
        expiresAt: l.expiresAt,
        revokedAt: l.revokedAt,
      })),
      shares: shares.map((s) => ({
        workUnitId: s.workUnitId,
        title: s.title,
        clientName: nameOf(s.clientId),
        comments: comments
          .filter((c) => c.workUnitId === s.workUnitId)
          .map((c) => ({
            id: c.id,
            fromClient: c.accessId !== null,
            body: c.body,
            createdAt: c.createdAt,
          })),
      })),
    };
  });
}

/** A member's reply in the client conversation, on shared work they can read. */
export async function replyToClient(
  database: AppDatabase,
  context: TenantContext,
  input: { workUnitId: string; body: string },
) {
  assertPerson(context);
  const text = body.safeParse(input.body);
  if (!text.success) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const work = await loadReadable(tx, context, canonicalId(input.workUnitId));
    const [share] = await tx
      .select()
      .from(portalShares)
      .where(eq(portalShares.workUnitId, work.id));
    if (!share) throw new AppError('NOT_FOUND');
    await tx.insert(portalComments).values({
      organizationId: context.organizationId,
      workUnitId: work.id,
      authorMembershipId: context.membershipId,
      body: text.data,
    });
  });
}

export type PortalView = {
  contactName: string;
  work: Array<{
    id: string;
    title: string;
    status: string;
    dueAt: Date | null;
    comments: Array<{ fromClient: boolean; body: string; createdAt: Date }>;
  }>;
};

const hashOf = (token: string) => createHash('sha256').update(token).digest('hex');

/** What a link shows: only work shared with its client, and the client conversation. Null for a dead link. */
export async function readPortal(
  database: AppDatabase,
  token: string,
  lock: RestoreLock,
): Promise<PortalView | null> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const find = () =>
    withPortalTx(database, hashOf(token), 'read', async (_tx, scope) => scope.organizationId);
  if (!(await passesRestoreLock(find, lock))) return null;
  return withPortalTx(database, hashOf(token), 'read', async (tx, scope) => {
    const shares = await tx
      .select()
      .from(portalShares)
      .where(eq(portalShares.clientId, scope.clientId))
      .orderBy(desc(portalShares.refreshedAt))
      .limit(100);
    const comments = shares.length
      ? await tx
          .select()
          .from(portalComments)
          .where(
            inArray(
              portalComments.workUnitId,
              shares.map((s) => s.workUnitId),
            ),
          )
          .orderBy(asc(portalComments.createdAt))
      : [];
    return {
      contactName: scope.contactName,
      work: shares.map((s) => ({
        id: s.workUnitId,
        title: s.title,
        status: s.status,
        dueAt: s.dueAt,
        comments: comments
          .filter((c) => c.workUnitId === s.workUnitId)
          .map((c) => ({ fromClient: c.accessId !== null, body: c.body, createdAt: c.createdAt })),
      })),
    };
  });
}

/** A contact's comment on work shared with their client. */
export async function commentAsClient(
  database: AppDatabase,
  token: string,
  input: { workUnitId: string; body: string },
  lock: RestoreLock,
): Promise<boolean> {
  const text = body.safeParse(input.body);
  const work = idSchema.safeParse(input.workUnitId);
  if (!text.success || !work.success || !/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const find = () =>
    withPortalTx(database, hashOf(token), 'write', async (_tx, scope) => scope.organizationId);
  if (!(await passesRestoreLock(find, lock))) return false;
  const done = await withPortalTx(database, hashOf(token), 'write', async (tx, scope) => {
    const [share] = await tx
      .select({ id: portalShares.workUnitId })
      .from(portalShares)
      .where(
        and(eq(portalShares.workUnitId, work.data), eq(portalShares.clientId, scope.clientId)),
      );
    if (!share) return false;
    await tx.insert(portalComments).values({
      organizationId: scope.organizationId,
      workUnitId: share.id,
      accessId: scope.accessId,
      body: text.data,
    });
    return true;
  });
  return done === true;
}

/**
 * The platform worker's half: snapshots are refreshed from the work, removed when the work is no longer
 * public or internal, and the owner of each piece of work is told of new client comments, once.
 */
export async function runPortalUpkeep(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  return withTenantTx(database, service, async (tx) => {
    let changed = 0;
    const shares = await tx
      .select({ share: portalShares, work: workUnits })
      .from(portalShares)
      .innerJoin(workUnits, eq(workUnits.id, portalShares.workUnitId))
      .limit(500);
    for (const { share, work } of shares) {
      if (!SHAREABLE.includes(work.classification)) {
        await tx.delete(portalShares).where(eq(portalShares.workUnitId, share.workUnitId));
        changed += 1;
      } else if (
        share.title !== work.title ||
        share.status !== work.status ||
        share.dueAt?.getTime() !== work.dueAt?.getTime()
      ) {
        await tx
          .update(portalShares)
          .set({ title: work.title, status: work.status, dueAt: work.dueAt, refreshedAt: now })
          .where(eq(portalShares.workUnitId, share.workUnitId));
        changed += 1;
      }
    }
    const fresh = await tx
      .select({
        id: portalComments.id,
        workUnitId: portalComments.workUnitId,
        owner: workUnits.ownerMembershipId,
      })
      .from(portalComments)
      .innerJoin(workUnits, eq(workUnits.id, portalComments.workUnitId))
      .where(and(isNull(portalComments.noticedAt), sql`${portalComments.accessId} is not null`))
      .limit(200);
    for (const comment of fresh) {
      await notify(
        tx,
        service,
        [comment.owner],
        NOTIFY_PORTAL_COMMENT,
        `work_unit:${comment.workUnitId}`,
      );
      await tx
        .update(portalComments)
        .set({ noticedAt: now })
        .where(eq(portalComments.id, comment.id));
      changed += 1;
    }
    return changed;
  });
}
