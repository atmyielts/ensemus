// What is new for someone on Home since they were last there: work handed to them, and assistants that need
// them or have just finished. It names only work they can read now, whatever they could read then.
import {
  agentRuns,
  approvals,
  notifications,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { homeVisits } from '@ensemus/database/product';
import { and, desc, eq, gte, inArray, isNull, notInArray, or, sql } from 'drizzle-orm';
import { AppError, refusalFromDatabase } from './errors';
import { noticeWorkId, visibleTo } from './work';

/** Away for longer than this and it is a new visit, so "since" moves up to when the last one ended. */
const VISIT_GAP_MINUTES = 30;
const FIRST_VISIT_MS = 24 * 60 * 60 * 1000;
const LIST_SIZE = 5;

const RUN_ENDED = [
  'completed',
  'failed',
  'cancelled',
  'budget_exhausted',
  'policy_denied',
  'timed_out',
  'outcome_unverified',
] as const;

/**
 * Notes that this person is on Home and answers where their last visit ended. Opening Home again a moment
 * later, or leaving it open while it refreshes itself, is still the same visit. The first visit ever looks
 * back one day. A company that is read only cannot note it, which is no reason to show nothing.
 */
async function startOfNews(database: AppDatabase, context: TenantContext, now: Date) {
  const firstSince = new Date(now.getTime() - FIRST_VISIT_MS);
  try {
    const [visit] = await withTenantTx(database, context, (tx) =>
      tx
        .insert(homeVisits)
        .values({
          organizationId: context.organizationId,
          membershipId: context.membershipId,
          sinceAt: firstSince,
          seenAt: now,
        })
        .onConflictDoUpdate({
          target: [homeVisits.organizationId, homeVisits.membershipId],
          set: {
            sinceAt: sql`case when ${homeVisits.seenAt} < ${now.toISOString()}::timestamptz - make_interval(mins => ${VISIT_GAP_MINUTES}::int)
              then ${homeVisits.seenAt} else ${homeVisits.sinceAt} end`,
            // Two tabs can arrive out of order, and a visit never goes backwards.
            seenAt: sql`greatest(${homeVisits.seenAt}, ${now.toISOString()}::timestamptz)`,
          },
        })
        .returning({ since: homeVisits.sinceAt }),
    );
    return visit?.since ?? firstSince;
  } catch (error) {
    if (refusalFromDatabase(error)) return firstSince;
    throw error;
  }
}

export async function getHomeNews(database: AppDatabase, context: TenantContext, now = new Date()) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  const since = await startOfNews(database, context, now);
  const me = context.membershipId;
  return withTenantTx(database, context, async (tx) => {
    // The notice says it was handed over. The work says whether it is still theirs to read and to do.
    const handed = await tx
      .select({
        id: workUnits.id,
        title: workUnits.title,
        status: workUnits.status,
        dueAt: workUnits.dueAt,
        isOwner: sql<boolean>`${workUnits.ownerMembershipId} = ${me}::uuid`,
        at: sql<string>`max(${notifications.createdAt})::text`,
      })
      .from(notifications)
      .innerJoin(workUnits, eq(workUnits.id, noticeWorkId))
      .where(
        and(
          eq(notifications.recipientMembershipId, me),
          eq(notifications.kind, 'work.assigned'),
          gte(notifications.createdAt, since),
          notInArray(workUnits.status, ['completed', 'cancelled']),
          visibleTo(context),
        ),
      )
      .groupBy(
        workUnits.id,
        workUnits.title,
        workUnits.status,
        workUnits.dueAt,
        workUnits.ownerMembershipId,
      )
      .orderBy(desc(sql`max(${notifications.createdAt})`))
      .limit(LIST_SIZE);
    const needsMe = or(
      // Only the person who started a run can resume it.
      eq(agentRuns.status, 'paused'),
      and(
        eq(agentRuns.status, 'waiting_for_approval'),
        sql`exists (select 1 from ${approvals} where ${approvals.organizationId} = ${agentRuns.organizationId}
          and ${approvals.workUnitId} = ${agentRuns.workUnitId} and ${approvals.status} = 'pending'
          and ${approvals.approverMembershipId} = ${me}::uuid)`,
      ),
    );
    const assistants = await tx
      .select({
        id: agentRuns.id,
        workTitle: workUnits.title,
        status: agentRuns.status,
        endedAt: agentRuns.endedAt,
      })
      .from(agentRuns)
      .innerJoin(workUnits, eq(workUnits.id, agentRuns.workUnitId))
      .where(
        and(
          eq(agentRuns.initiatorMembershipId, me),
          // A run another assistant started is part of the run that asked for it.
          isNull(agentRuns.parentRunId),
          visibleTo(context),
          or(
            needsMe,
            and(inArray(agentRuns.status, [...RUN_ENDED]), gte(agentRuns.endedAt, since)),
          ),
        ),
      )
      .orderBy(sql`${agentRuns.endedAt} desc nulls first`, desc(agentRuns.createdAt))
      .limit(LIST_SIZE);
    return {
      since,
      handed: handed.map(({ at: _at, ...work }) => work),
      assistants: assistants.map((run) => ({ ...run, needsYou: run.endedAt === null })),
    };
  });
}
