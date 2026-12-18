// Assistant memory (ADR-059). What assistants remember about a company is its verified facts (ADR-029):
// people propose and review them, and assistants are given only verified ones. This adds forgetting. A
// person who may review facts asks for one to go, with a reason; the platform worker deletes it through
// the one path allowed to delete a fact, where a legal hold still stops it, and the request records what
// came of it. Until then, the fact stays as it is.
import {
  knowledgeFacts,
  memoryForgetRequests,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { and, asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { idSchema } from './ids';
import { listFacts, type FactView } from './knowledge/facts';

function assertReviewer(context: TenantContext) {
  if (
    context.actorType !== 'user' ||
    !can(context.role, 'knowledge.review_fact') ||
    !can(context.role, 'member.manage')
  )
    throw new AppError('FORBIDDEN');
}

export type MemoryView = {
  facts: readonly FactView[];
  next: string | null;
  requests: Array<{
    id: string;
    factId: string;
    reason: string;
    status: string;
    resultCode: string | null;
    requestedAt: Date;
  }>;
};

/** The verified facts assistants are given, and the latest requests to forget one. */
export async function getAssistantMemory(
  database: AppDatabase,
  context: TenantContext,
  after?: string,
): Promise<MemoryView> {
  assertReviewer(context);
  const page = await listFacts(database, context, {
    trustState: 'verified',
    limit: 50,
    ...(after ? { after } : {}),
  });
  const requests = await withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: memoryForgetRequests.id,
        factId: memoryForgetRequests.factId,
        reason: memoryForgetRequests.reason,
        status: memoryForgetRequests.status,
        resultCode: memoryForgetRequests.resultCode,
        requestedAt: memoryForgetRequests.requestedAt,
      })
      .from(memoryForgetRequests)
      .orderBy(desc(memoryForgetRequests.requestedAt))
      .limit(30),
  );
  return { facts: page.items, next: page.next, requests };
}

const forgetInput = z.strictObject({
  factId: idSchema,
  reason: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((text) => !/\p{Cc}/u.test(text)),
});

/** Asks for one fact to be forgotten. The person must be able to see it now. */
export async function requestForgetFact(
  database: AppDatabase,
  context: TenantContext,
  raw: { factId: unknown; reason: unknown },
): Promise<{ id: string }> {
  assertReviewer(context);
  const parsed = forgetInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const [fact] = await tx
      .select({ id: knowledgeFacts.id })
      .from(knowledgeFacts)
      .where(eq(knowledgeFacts.id, parsed.data.factId));
    if (!fact) throw new AppError('NOT_FOUND');
    const [row] = await tx
      .insert(memoryForgetRequests)
      .values({
        organizationId: context.organizationId,
        factId: fact.id,
        reason: parsed.data.reason,
        requestedByMembershipId: context.membershipId,
      })
      .onConflictDoNothing()
      .returning({ id: memoryForgetRequests.id });
    if (!row) throw new AppError('ALREADY_REQUESTED');
    return { id: row.id };
  });
}

function refusalOf(error: unknown): string {
  const code =
    (error as { code?: string; cause?: { code?: string } })?.code ??
    (error as { cause?: { code?: string } })?.cause?.code;
  if (code === '23503') return 'STILL_REFERENCED';
  if (code === '42501' || code === 'EN850') return 'HELD';
  return 'FAILED';
}

/** The platform worker's half: each open request, settled once. */
export async function runMemoryForgets(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const pending = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(memoryForgetRequests)
      .where(eq(memoryForgetRequests.status, 'pending'))
      .orderBy(asc(memoryForgetRequests.requestedAt))
      .limit(50),
  );
  for (const request of pending) {
    let status: 'forgotten' | 'refused' = 'forgotten';
    let code = 'FORGOTTEN';
    try {
      const removed = await withTenantTx(database, service, (tx) =>
        tx
          .delete(knowledgeFacts)
          .where(eq(knowledgeFacts.id, request.factId))
          .returning({ id: knowledgeFacts.id }),
      );
      if (removed.length === 0) code = 'ALREADY_GONE';
    } catch (error) {
      status = 'refused';
      code = refusalOf(error);
    }
    await withTenantTx(database, service, (tx) =>
      tx
        .update(memoryForgetRequests)
        .set({ status, resultCode: code, settledAt: now })
        .where(
          and(eq(memoryForgetRequests.id, request.id), eq(memoryForgetRequests.status, 'pending')),
        ),
    );
  }
  return pending.length;
}
