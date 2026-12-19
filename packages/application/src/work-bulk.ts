// One change to several pieces of work at once (ADR-045). There is no bulk authority: each piece goes
// through the same service, checks and version as changing it alone, in its own transaction, so a refusal
// for one never undoes or hides another. Only the owner and the due date change this way. A status carries
// evidence and reviews, so it still changes one piece at a time.
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId, idSchema } from './ids';
import { setOwner, updateWorkUnit } from './work';

export const MAX_BULK_WORK = 50;

export type BulkWorkChange =
  { kind: 'owner'; ownerMembershipId: string } | { kind: 'due'; dueAt: Date | null };

export type BulkWorkResult = {
  changed: string[];
  /** Each refusal is the same answer the piece would have given alone. */
  refused: { id: string; code: string }[];
};

const items = z
  .array(z.strictObject({ id: idSchema, expectedVersion: z.number().int().positive() }))
  .min(1)
  .max(MAX_BULK_WORK);

const change = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('owner'), ownerMembershipId: idSchema }),
  z.strictObject({ kind: z.literal('due'), dueAt: z.coerce.date().nullable() }),
]);

/**
 * Applies one step to each item in turn and keeps every answer. Anything but a refusal stops the batch:
 * an unexpected failure is not something to carry on past.
 */
export async function eachInTurn<T extends { id: string }>(
  list: readonly T[],
  step: (item: T) => Promise<unknown>,
): Promise<BulkWorkResult> {
  const result: BulkWorkResult = { changed: [], refused: [] };
  for (const item of list) {
    try {
      await step(item);
      result.changed.push(item.id);
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      result.refused.push({ id: item.id, code: error.code });
    }
  }
  return result;
}

export async function changeWorkInBulk(
  database: AppDatabase,
  context: TenantContext,
  raw: { items: unknown; change: unknown },
): Promise<BulkWorkResult> {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  const list = items.safeParse(raw.items);
  const wanted = change.safeParse(raw.change);
  if (!list.success || !wanted.success) throw new AppError('INVALID_INPUT');
  const ids = list.data.map((item) => canonicalId(item.id));
  if (new Set(ids).size !== ids.length) throw new AppError('INVALID_INPUT');
  const target = wanted.data;
  return eachInTurn(
    list.data.map((item) => ({ ...item, id: canonicalId(item.id) })),
    (item) =>
      target.kind === 'owner'
        ? setOwner(database, context, {
            id: item.id,
            expectedVersion: item.expectedVersion,
            ownerMembershipId: target.ownerMembershipId,
          })
        : updateWorkUnit(database, context, item.id, item.expectedVersion, {
            dueAt: target.dueAt,
          }),
  );
}
