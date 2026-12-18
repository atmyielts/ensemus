// The worker's half of repeating work (ADR-040 D3, D4). Only the platform worker's login may do this, and the
// database holds it to that. Everything is made as the schedule's own person, with what they may do now.
import {
  memberships,
  organizations,
  TenantAccessDenied,
  withTenantTx,
  workScheduleOccurrences,
  workSchedules,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { createDelegatedContext } from '@ensemus/database/service';
import type { Classification } from '@ensemus/domain/policy';
import { dueOccurrence, localDay } from '@ensemus/domain/recurrence';
import { and, asc, eq, inArray, lte, sql } from 'drizzle-orm';
import { AppError } from './errors';
import { recurrenceSchema } from './recurrence-input';
import { startScheduledAgentRunInTx } from './ai/run-control';
import { auditAction, createScheduledWorkInTx, notify } from './work';
import { workScheduleRef, type WorkScheduleRow } from './work-schedules';

/** More than this at once waits for the next pass, so one company's morning cannot hold up its upkeep. */
const PASS_LIMIT = 200;
const PERSON_LEFT = 'PERSON_LEFT';
const DAY_MS = 86_400_000;
export const NOTIFY_WORK_SCHEDULE_PAUSED = 'work_schedule.paused';

type Due = NonNullable<ReturnType<typeof dueOccurrence>>;

/** Locked, and still due. Another worker, or a person pausing it, may have got here first. */
async function claim(tx: Tx, id: string, now: Date) {
  const [schedule] = await tx
    .select()
    .from(workSchedules)
    .where(
      and(
        eq(workSchedules.id, id),
        eq(workSchedules.status, 'active'),
        lte(workSchedules.nextDueAt, now),
      ),
    )
    .for('update', { skipLocked: true });
  if (!schedule) return null;
  // A company that is paused, or leaving, makes nothing (ADR-032 D5). Its dates wait where they are.
  const [company] = await tx
    .select({ lifecycle: organizations.lifecycle })
    .from(organizations)
    .where(eq(organizations.id, schedule.organizationId));
  if (company?.lifecycle !== 'active') return null;
  const due = dueOccurrence(recurrenceSchema.parse(schedule.rule), schedule.nextDueAt, now);
  return due ? { schedule, due } : null;
}

async function record(
  tx: Tx,
  context: TenantContext,
  schedule: WorkScheduleRow,
  due: Due,
  result: { workUnitId: string; agentRunId?: string; runStopCode?: string } | { stopCode: string },
) {
  const refused = 'stopCode' in result;
  // Work made, but its assistant could not start: the schedule waits for its person, as a refusal does.
  const runRefused = !refused && result.runStopCode !== undefined;
  await tx.insert(workScheduleOccurrences).values({
    organizationId: schedule.organizationId,
    scheduleId: schedule.id,
    dueAt: due.dueAt,
    missed: due.missed,
    ...(refused
      ? { outcome: 'skipped', stopCode: result.stopCode }
      : {
          outcome: 'created',
          workUnitId: result.workUnitId,
          agentRunId: result.agentRunId ?? null,
          runStopCode: result.runStopCode ?? null,
        }),
  });
  await tx
    .update(workSchedules)
    .set({
      nextDueAt: due.nextDueAt,
      version: schedule.version + 1,
      updatedAt: sql`now()`,
      ...(refused
        ? { status: 'paused', stopCode: result.stopCode }
        : runRefused
          ? { status: 'paused', stopCode: result.runStopCode }
          : {}),
    })
    .where(eq(workSchedules.id, schedule.id));
  await auditAction(
    tx,
    context,
    refused || runRefused ? 'work_schedule.paused' : 'work_schedule.fired',
    workScheduleRef(schedule.id),
    refused ? result.stopCode : runRefused ? result.runStopCode : undefined,
  );
}

async function fireAsPerson(
  database: AppDatabase,
  person: TenantContext,
  id: string,
  now: Date,
): Promise<boolean> {
  return withTenantTx(database, person, async (tx) => {
    const claimed = await claim(tx, id, now);
    if (!claimed) return false;
    const { schedule, due } = claimed;
    let workUnitId: string;
    try {
      workUnitId = await createScheduledWorkInTx(tx, person, {
        title: schedule.title,
        ...(schedule.objective ? { objective: schedule.objective } : {}),
        ...(schedule.projectId ? { projectId: schedule.projectId } : {}),
        classification: schedule.classification as Classification,
        completionCriteria: schedule.completionCriteria as [],
        ...(schedule.dueInDays === null
          ? {}
          : {
              dueAt: new Date(
                localDay(due.dueAt, recurrenceSchema.parse(schedule.rule).timeZone).getTime() +
                  schedule.dueInDays * DAY_MS,
              ),
            }),
      });
    } catch (error) {
      // A refusal comes before anything is written. Anything else undoes all of this, and the next pass
      // finds the schedule exactly as it was.
      if (!(error instanceof AppError)) throw error;
      await record(tx, person, schedule, due, { stopCode: error.code });
      await notify(
        tx,
        person,
        [schedule.createdByMembershipId],
        NOTIFY_WORK_SCHEDULE_PAUSED,
        workScheduleRef(schedule.id),
      );
      return false;
    }
    if (!schedule.agentVersionId) {
      await record(tx, person, schedule, due, { workUnitId });
      return true;
    }
    // Its assistant starts as the person, with what they may do now (ADR-043). A refusal undoes only the
    // run, keeps the work, and pauses the schedule until its person looks.
    let started: { agentRunId: string } | { runStopCode: string };
    try {
      started = await tx.transaction((attempt) =>
        startScheduledAgentRunInTx(attempt, person, { scheduleId: schedule.id, workUnitId }),
      );
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      started = { runStopCode: error.code };
    }
    await record(tx, person, schedule, due, { workUnitId, ...started });
    if ('runStopCode' in started)
      await notify(
        tx,
        person,
        [schedule.createdByMembershipId],
        NOTIFY_WORK_SCHEDULE_PAUSED,
        workScheduleRef(schedule.id),
      );
    return true;
  });
}

/** Nobody is left for it to act as. The owners can end it, but are not told of restricted work. */
async function pauseForDeparted(
  database: AppDatabase,
  service: TenantContext,
  id: string,
  now: Date,
) {
  await withTenantTx(database, service, async (tx) => {
    const claimed = await claim(tx, id, now);
    if (!claimed) return;
    const { schedule, due } = claimed;
    // Back since the first look. The next pass acts for them as usual.
    const [person] = await tx
      .select({ status: memberships.status })
      .from(memberships)
      .where(eq(memberships.id, schedule.createdByMembershipId));
    if (person?.status === 'active') return;
    await record(tx, service, schedule, due, { stopCode: PERSON_LEFT });
    if (schedule.classification === 'restricted') return;
    const owners = await tx
      .select({ id: memberships.id })
      .from(memberships)
      .where(and(eq(memberships.status, 'active'), inArray(memberships.role, ['owner'])));
    await notify(
      tx,
      service,
      owners.map((owner) => owner.id),
      NOTIFY_WORK_SCHEDULE_PAUSED,
      workScheduleRef(schedule.id),
    );
  });
}

/**
 * Makes every piece of repeating work that is due in one company. One that fails does not stop the others:
 * it stays due, and the first failure is thrown at the end so that it is seen.
 */
export async function fireDueWorkSchedules(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  const due = await withTenantTx(database, service, (tx) =>
    tx
      .select({ id: workSchedules.id, membershipId: workSchedules.createdByMembershipId })
      .from(workSchedules)
      .where(and(eq(workSchedules.status, 'active'), lte(workSchedules.nextDueAt, now)))
      .orderBy(asc(workSchedules.nextDueAt), asc(workSchedules.id))
      .limit(PASS_LIMIT),
  );
  let made = 0;
  const failures: unknown[] = [];
  for (const { id, membershipId } of due) {
    try {
      let person: TenantContext;
      try {
        person = await createDelegatedContext(database, service.organizationId, membershipId);
      } catch (error) {
        if (!(error instanceof TenantAccessDenied)) throw error;
        await pauseForDeparted(database, service, id, now);
        continue;
      }
      if (await fireAsPerson(database, person, id, now)) made += 1;
    } catch (error) {
      failures.push(error);
    }
  }
  if (failures.length > 0) throw failures[0];
  return made;
}
