// What somebody whose access was turned off could still have used, put away before they come back (ADR-072).
// Each of these asks at the time of use whether its person is still a member, so turning access off only made
// them wait. Without this, bringing the person back would bring all of them back as well.
import {
  agentRuns,
  apiKeys,
  automationRules,
  sharedInboxes,
  workSchedules,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { stopRunForServiceInTx, stopRunInTx } from './ai/run-control';
import { AppError } from './errors';
import { auditAction } from './work';

/** The words the rules and shared inbox pages already show when a person's own went quiet. */
const PERSON_LEFT = 'PERSON_LEFT';

/**
 * Revokes their API keys, stops the assistants they started, and pauses the rules, shared inboxes and
 * repeating work that act as them. Nothing is deleted: a person can turn a rule, an inbox or repeating work on
 * again. The database shows an administrator nobody else's restricted schedule or work, so those are left.
 *
 * When a directory brings them back there is no person behind it, and no administrator's rows are open to it.
 * One database function puts away that one person's instead, restricted repeating work too (0930).
 */
export async function putAwayFormerAuthority(
  tx: Tx,
  context: TenantContext,
  membershipId: string,
): Promise<void> {
  const byDirectory = context.actorType === 'service';
  const runs = await tx
    .select({ id: agentRuns.id })
    .from(agentRuns)
    .where(and(eq(agentRuns.initiatorMembershipId, membershipId), isNull(agentRuns.endedAt)))
    .orderBy(agentRuns.id);
  for (const run of runs) {
    try {
      if (byDirectory) await stopRunForServiceInTx(tx, context, run.id);
      else await stopRunInTx(tx, context, run.id);
    } catch (error) {
      // It ended in the meantime, or its work is not theirs to see. Either way nothing was written.
      if (
        error instanceof AppError &&
        (error.code === 'AGENT_RUN_NOT_CONTROLLABLE' || error.code === 'NOT_FOUND')
      )
        continue;
      throw error;
    }
  }

  const away = byDirectory
    ? await putAwayForDirectory(tx, membershipId)
    : await putAwayForPerson(tx, membershipId);
  for (const { kind, id } of away)
    await auditAction(tx, context, AUDITED[kind], `${kind}:${id}`, PERSON_LEFT);
}

const AUDITED = {
  api_key: 'api_key.revoked',
  automation_rule: 'automation_rule.paused',
  shared_inbox: 'shared_inbox.paused',
  work_schedule: 'work_schedule.paused',
} as const;
type PutAway = { kind: keyof typeof AUDITED; id: string };

async function putAwayForDirectory(tx: Tx, membershipId: string): Promise<PutAway[]> {
  const { rows } = await tx.execute<PutAway>(
    sql`select kind, id from work.put_away_returning_person(${membershipId}::uuid)`,
  );
  return rows;
}

async function putAwayForPerson(tx: Tx, membershipId: string): Promise<PutAway[]> {
  const keys = await tx
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.membershipId, membershipId), isNull(apiKeys.revokedAt)))
    .returning({ id: apiKeys.id });

  const paused = { status: 'paused', stopCode: PERSON_LEFT, updatedAt: new Date() };
  const rules = await tx
    .update(automationRules)
    .set({ ...paused, version: sql`${automationRules.version} + 1` })
    .where(
      and(
        eq(automationRules.createdByMembershipId, membershipId),
        eq(automationRules.status, 'active'),
      ),
    )
    .returning({ id: automationRules.id });

  const inboxes = await tx
    .update(sharedInboxes)
    .set({ ...paused, version: sql`${sharedInboxes.version} + 1` })
    .where(
      and(eq(sharedInboxes.ownerMembershipId, membershipId), eq(sharedInboxes.status, 'active')),
    )
    .returning({ id: sharedInboxes.id });

  // Only the worker may record a reason on a schedule (0860), so the audit entry carries it here.
  const schedules = await tx
    .update(workSchedules)
    .set({
      status: 'paused',
      stopCode: null,
      version: sql`${workSchedules.version} + 1`,
      updatedAt: sql`now()`,
    })
    .where(
      and(
        eq(workSchedules.createdByMembershipId, membershipId),
        eq(workSchedules.status, 'active'),
      ),
    )
    .returning({ id: workSchedules.id });

  return [
    ...keys.map(({ id }): PutAway => ({ kind: 'api_key', id })),
    ...rules.map(({ id }): PutAway => ({ kind: 'automation_rule', id })),
    ...inboxes.map(({ id }): PutAway => ({ kind: 'shared_inbox', id })),
    ...schedules.map(({ id }): PutAway => ({ kind: 'work_schedule', id })),
  ];
}
