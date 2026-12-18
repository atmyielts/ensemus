// Handing work from one assistant to the next (ADR-061). An owner or admin plans "when A finishes, offer the
// work to B". The platform worker only writes the offer, to the person who started A's run. They accept it
// at the web tier, which starts B through the ordinary run start, as them: B must be published, they must be
// allowed to run it on that work, and every step B takes needs the same approvals as any run.
import {
  agentDefinitions,
  agentPublications,
  agentRuns,
  agentVersions,
  assistantHandoffs,
  handoffOffers,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { and, asc, desc, eq, gt, inArray, isNull, lte, or } from 'drizzle-orm';
import { startAgentRun } from './ai/run-control';
import { AppError } from './errors';
import { canonicalId, idSchema } from './ids';
import { notify } from './work';

export const NOTIFY_HANDOFF_OFFERED = 'handoff.offered';
export const MAX_HANDOFFS = 20;

function assertAdmin(context: TenantContext) {
  if (context.actorType !== 'user' || !can(context.role, 'member.manage'))
    throw new AppError('FORBIDDEN');
}

export type HandoffsView = {
  plans: Array<{ id: string; fromName: string; toName: string }>;
  assistants: Array<{ id: string; name: string }>;
  offers: Array<{
    id: string;
    workUnitId: string;
    workTitle: string;
    toName: string;
    createdAt: Date;
  }>;
};

export async function getHandoffs(
  database: AppDatabase,
  context: TenantContext,
): Promise<HandoffsView> {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  return withTenantTx(database, context, async (tx) => {
    const assistants = await tx
      .select({ id: agentDefinitions.id, name: agentDefinitions.name })
      .from(agentDefinitions)
      .orderBy(asc(agentDefinitions.name));
    const nameOf = (id: string) => assistants.find((a) => a.id === id)?.name ?? 'an assistant';
    const plans = await tx
      .select()
      .from(assistantHandoffs)
      .orderBy(desc(assistantHandoffs.createdAt));
    const offers = await tx
      .select({
        id: handoffOffers.id,
        workUnitId: handoffOffers.workUnitId,
        handoffId: handoffOffers.handoffId,
        createdAt: handoffOffers.createdAt,
        workTitle: workUnits.title,
      })
      .from(handoffOffers)
      .innerJoin(workUnits, eq(workUnits.id, handoffOffers.workUnitId))
      .where(
        and(
          eq(handoffOffers.recipientMembershipId, context.membershipId),
          eq(handoffOffers.status, 'pending'),
        ),
      )
      .orderBy(desc(handoffOffers.createdAt))
      .limit(30);
    return {
      assistants,
      plans: plans.map((p) => ({
        id: p.id,
        fromName: nameOf(p.fromDefinitionId),
        toName: nameOf(p.toDefinitionId),
      })),
      offers: offers.map((o) => ({
        id: o.id,
        workUnitId: o.workUnitId,
        workTitle: o.workTitle,
        createdAt: o.createdAt,
        toName: nameOf(plans.find((p) => p.id === o.handoffId)?.toDefinitionId ?? ''),
      })),
    };
  });
}

export async function createHandoff(
  database: AppDatabase,
  context: TenantContext,
  raw: { fromDefinitionId: unknown; toDefinitionId: unknown },
): Promise<{ id: string }> {
  assertAdmin(context);
  const from = idSchema.safeParse(raw.fromDefinitionId);
  const to = idSchema.safeParse(raw.toDefinitionId);
  if (!from.success || !to.success || from.data === to.data) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const found = await tx
      .select({ id: agentDefinitions.id })
      .from(agentDefinitions)
      .where(inArray(agentDefinitions.id, [from.data, to.data]));
    if (found.length !== 2) throw new AppError('NOT_FOUND');
    const existing = await tx.select({ id: assistantHandoffs.id }).from(assistantHandoffs);
    if (existing.length >= MAX_HANDOFFS) throw new AppError('INVALID_STATE');
    const [row] = await tx
      .insert(assistantHandoffs)
      .values({
        organizationId: context.organizationId,
        fromDefinitionId: from.data,
        toDefinitionId: to.data,
        createdByMembershipId: context.membershipId,
      })
      .onConflictDoNothing()
      .returning({ id: assistantHandoffs.id });
    if (!row) throw new AppError('ALREADY_REQUESTED');
    return { id: row.id };
  });
}

export async function removeHandoff(database: AppDatabase, context: TenantContext, id: string) {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const done = await tx
      .delete(assistantHandoffs)
      .where(eq(assistantHandoffs.id, canonicalId(id)))
      .returning({ id: assistantHandoffs.id });
    if (done.length === 0) throw new AppError('NOT_FOUND');
  });
}

/**
 * Accepts an offer made to the reader: starts the next assistant on the work through the ordinary run start,
 * as them, on the version published now. Refusals there (not published, no budget, may not run it, one
 * already running) come back to the person unchanged, and the offer stays open.
 */
export async function acceptHandoffOffer(
  database: AppDatabase,
  context: TenantContext,
  offerId: string,
): Promise<{ agentRunId: string }> {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  const id = canonicalId(offerId);
  const [offer] = await withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: handoffOffers.id,
        workUnitId: handoffOffers.workUnitId,
        toDefinitionId: assistantHandoffs.toDefinitionId,
      })
      .from(handoffOffers)
      .innerJoin(assistantHandoffs, eq(assistantHandoffs.id, handoffOffers.handoffId))
      .where(
        and(
          eq(handoffOffers.id, id),
          eq(handoffOffers.recipientMembershipId, context.membershipId),
          eq(handoffOffers.status, 'pending'),
        ),
      ),
  );
  if (!offer) throw new AppError('NOT_FOUND');
  const now = new Date();
  const [published] = await withTenantTx(database, context, (tx) =>
    tx
      .select({ versionId: agentPublications.versionId })
      .from(agentPublications)
      .where(
        and(
          eq(agentPublications.definitionId, offer.toDefinitionId),
          lte(agentPublications.activeFrom, now),
          or(isNull(agentPublications.activeUntil), gt(agentPublications.activeUntil, now)),
        ),
      )
      .orderBy(desc(agentPublications.activeFrom))
      .limit(1),
  );
  if (!published) throw new AppError('NOT_FOUND');
  const run = await startAgentRun(database, context, {
    work_unit_id: offer.workUnitId,
    agent_version_id: published.versionId,
  });
  await withTenantTx(database, context, (tx) =>
    tx
      .update(handoffOffers)
      .set({
        status: 'accepted',
        startedRunId: run.id,
        resultCode: 'STARTED',
        decidedAt: new Date(),
      })
      .where(and(eq(handoffOffers.id, offer.id), eq(handoffOffers.status, 'pending'))),
  );
  return { agentRunId: run.id };
}

export async function declineHandoffOffer(
  database: AppDatabase,
  context: TenantContext,
  offerId: string,
) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  return withTenantTx(database, context, async (tx) => {
    const done = await tx
      .update(handoffOffers)
      .set({ status: 'declined', resultCode: 'DECLINED', decidedAt: new Date() })
      .where(
        and(
          eq(handoffOffers.id, canonicalId(offerId)),
          eq(handoffOffers.recipientMembershipId, context.membershipId),
          eq(handoffOffers.status, 'pending'),
        ),
      )
      .returning({ id: handoffOffers.id });
    if (done.length === 0) throw new AppError('NOT_FOUND');
  });
}

/** The platform worker's half: an offer for each run of a planned assistant that finished well. */
export async function runHandoffOffers(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const plans = await withTenantTx(database, service, (tx) => tx.select().from(assistantHandoffs));
  let made = 0;
  for (const plan of plans) {
    await withTenantTx(database, service, async (tx) => {
      const finished = await tx
        .select({
          id: agentRuns.id,
          workUnitId: agentRuns.workUnitId,
          initiator: agentRuns.initiatorMembershipId,
          endedAt: agentRuns.endedAt,
        })
        .from(agentRuns)
        .innerJoin(agentVersions, eq(agentVersions.id, agentRuns.agentVersionId))
        .where(
          and(
            eq(agentVersions.definitionId, plan.fromDefinitionId),
            eq(agentRuns.status, 'completed'),
            isNull(agentRuns.parentRunId),
            gt(agentRuns.endedAt, plan.runsAfter),
            lte(agentRuns.endedAt, now),
          ),
        )
        .orderBy(asc(agentRuns.endedAt))
        .limit(100);
      if (finished.length === 0) return;
      for (const run of finished) {
        const [offer] = await tx
          .insert(handoffOffers)
          .values({
            organizationId: service.organizationId,
            handoffId: plan.id,
            fromRunId: run.id,
            workUnitId: run.workUnitId,
            recipientMembershipId: run.initiator,
          })
          .onConflictDoNothing()
          .returning({ id: handoffOffers.id });
        if (offer) {
          await notify(
            tx,
            service,
            [run.initiator],
            NOTIFY_HANDOFF_OFFERED,
            `work_unit:${run.workUnitId}`,
          );
          made += 1;
        }
      }
      await tx
        .update(assistantHandoffs)
        .set({ runsAfter: finished.at(-1)!.endedAt! })
        .where(eq(assistantHandoffs.id, plan.id));
    });
  }
  return made;
}
