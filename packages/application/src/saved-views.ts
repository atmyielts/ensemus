// A person's own saved work filters (ADR-045). Each holds the work list's query and nothing the list found,
// so opening one reads the list again under the reader's current rules. Only its person sees, saves or
// removes one, at the web tier, and the database holds that too (0864).
import {
  savedWorkViews,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { and, asc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId, idSchema } from './ids';

export const MAX_SAVED_VIEWS = 20;

export type SavedWorkView = { id: string; name: string; query: string; createdAt: Date };

const viewName = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .refine((text) => !/\p{Cc}/u.test(text));

/** The query as the address carries it: already encoded, never a whole address, and never a place in a list. */
export const savedViewQuery = z
  .string()
  .max(600)
  .regex(/^[A-Za-z0-9=&%._~+-]*$/)
  .refine((text) => !new URLSearchParams(text).has('cursor'));

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

function inOwnTx<T>(database: AppDatabase, context: TenantContext, fn: (tx: Tx) => Promise<T>) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    // One person's saves queue here, so the limit cannot be passed by saving several at once.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`saved_work_views:${context.organizationId}:${context.membershipId}`},0))`,
    );
    return fn(tx);
  });
}

const view = {
  id: savedWorkViews.id,
  name: savedWorkViews.name,
  query: savedWorkViews.query,
  createdAt: savedWorkViews.createdAt,
};

/** Their own, by name. */
export function listMySavedViews(
  database: AppDatabase,
  context: TenantContext,
): Promise<SavedWorkView[]> {
  assertPerson(context);
  return withTenantTx(database, context, (tx) =>
    tx
      .select(view)
      .from(savedWorkViews)
      .where(eq(savedWorkViews.membershipId, context.membershipId))
      .orderBy(asc(savedWorkViews.name))
      .limit(MAX_SAVED_VIEWS),
  );
}

/** Saves the filter under a name. The same name again replaces it, so saving twice never makes two. */
export async function saveWorkView(
  database: AppDatabase,
  context: TenantContext,
  raw: { name: unknown; query: unknown },
): Promise<SavedWorkView> {
  const name = viewName.safeParse(raw.name);
  const query = savedViewQuery.safeParse(raw.query);
  if (!name.success || !query.success) throw new AppError('INVALID_INPUT');
  return inOwnTx(database, context, async (tx) => {
    const replaced = await tx
      .delete(savedWorkViews)
      .where(
        and(
          eq(savedWorkViews.membershipId, context.membershipId),
          eq(savedWorkViews.name, name.data),
        ),
      );
    if (replaced.rowCount === 0) {
      const [mine] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(savedWorkViews)
        .where(eq(savedWorkViews.membershipId, context.membershipId));
      if ((mine?.count ?? 0) >= MAX_SAVED_VIEWS) throw new AppError('TOO_MANY_SAVED_VIEWS');
    }
    const [saved] = await tx
      .insert(savedWorkViews)
      .values({
        organizationId: context.organizationId,
        membershipId: context.membershipId,
        name: name.data,
        query: query.data,
      })
      .returning(view);
    if (!saved) throw new Error('The insert returned nothing');
    return saved;
  });
}

/** Removes one of their own. Someone else's is not found, the same as one that never was. */
export async function removeSavedView(
  database: AppDatabase,
  context: TenantContext,
  id: string,
): Promise<void> {
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) throw new AppError('NOT_FOUND');
  await inOwnTx(database, context, async (tx) => {
    const removed = await tx
      .delete(savedWorkViews)
      .where(
        and(
          eq(savedWorkViews.id, canonicalId(parsed.data)),
          eq(savedWorkViews.membershipId, context.membershipId),
        ),
      );
    if (removed.rowCount === 0) throw new AppError('NOT_FOUND');
  });
}
