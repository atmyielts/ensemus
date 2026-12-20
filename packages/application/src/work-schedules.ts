// Work that repeats (ADR-040). A schedule belongs to the person who saved it and acts only as them. What it
// will make is fixed when it is saved, so stopping one is the only thing anybody else can do to it. Changing
// one saves another and ends the first, in one step (ADR-072).
import {
  memberships,
  users,
  withTenantTx,
  workScheduleOccurrences,
  workSchedules,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { nextOccurrence, type Recurrence } from '@ensemus/domain/recurrence';
import { and, desc, eq, getTableColumns, ne, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { assertSchedulableAgentInTx } from './ai/run-control';
import { AppError } from './errors';
import { idSchema } from './ids';
import { recurrenceSchema } from './recurrence-input';
import { idFromRequest } from './request-id';
import { assertProjectTakesWork, auditAction, createWorkInput } from './work';

/** Enough for anyone's real routine, and a stop for a script that has gone wrong. */
export const MAX_LIVE_SCHEDULES = 100;
const LIST_LIMIT = 200;
const RECENT_OCCURRENCES = 20;

const work = createWorkInput.shape;
export const createWorkScheduleInput = z.strictObject({
  title: work.title,
  objective: work.objective,
  projectId: work.projectId,
  classification: work.classification,
  completionCriteria: work.completionCriteria,
  /** Whole days from the occurrence to the due date. 0 is the same day. */
  dueInDays: z.number().int().min(0).max(365).optional(),
  rule: recurrenceSchema,
  /** A published assistant to start on each piece, as this person (ADR-043). */
  agentVersionId: idSchema.optional(),
  requestKey: idSchema.optional(),
});

type ScheduleContent = z.output<typeof createWorkScheduleInput>;

const changeInput = z.strictObject({
  id: idSchema,
  expectedVersion: z.number().int().positive(),
  to: z.enum(['active', 'paused', 'ended']),
});

export type WorkScheduleRow = typeof workSchedules.$inferSelect;
export type WorkScheduleView = Omit<WorkScheduleRow, 'rule'> & {
  rule: Recurrence;
  personName: string;
  isMine: boolean;
};

export const workScheduleRef = (id: string) => `work_schedule:${id}`;

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

const columns = { ...getTableColumns(workSchedules), personName: users.name };

function toView(
  row: WorkScheduleRow & { personName: string },
  context: TenantContext,
): WorkScheduleView {
  return {
    ...row,
    rule: recurrenceSchema.parse(row.rule),
    isMine: row.createdByMembershipId === context.membershipId,
  };
}

/** The database decides who sees each one, so a schedule somebody may not see is simply not found. */
async function load(tx: Tx, context: TenantContext, id: string): Promise<WorkScheduleView> {
  if (!idSchema.safeParse(id).success) throw new AppError('NOT_FOUND');
  const [row] = await tx
    .select(columns)
    .from(workSchedules)
    .innerJoin(memberships, eq(memberships.id, workSchedules.createdByMembershipId))
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(workSchedules.id, id));
  if (!row) throw new AppError('NOT_FOUND');
  return toView(row, context);
}

/** Saves one. The first date is worked out now, so a rule that can never fall due is refused here. */
export async function createWorkSchedule(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof createWorkScheduleInput>,
  now = new Date(),
): Promise<WorkScheduleView> {
  const content = readContent(context, raw);
  return withTenantTx(database, context, async (tx) => {
    await lockOwnSchedules(tx, context);
    return saveInTx(tx, context, content, nextOccurrence(content.rule, now));
  });
}

/**
 * "Copy and change": saves a new one from what the old one held and ends the old, in one transaction, so
 * there is never a gap and never two. It needs everything that saving one and ending one need, and the new
 * one belongs to whoever saves it. A date that had come due and not been handled yet is kept for the new one.
 */
export async function replaceWorkSchedule(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof createWorkScheduleInput> & { id: string },
  now = new Date(),
): Promise<WorkScheduleView> {
  const { id: rawId, ...rest } = raw;
  const content = readContent(context, rest);
  const replaced = idSchema.safeParse(rawId);
  if (!replaced.success) throw new AppError('NOT_FOUND');
  const oldId = replaced.data;
  return withTenantTx(database, context, async (tx) => {
    await lockOwnSchedules(tx, context);
    // The worker holds this row while it makes what is due, so this waits and then sees the outcome.
    const [old] = await tx
      .select({
        status: workSchedules.status,
        version: workSchedules.version,
        nextDueAt: workSchedules.nextDueAt,
      })
      .from(workSchedules)
      .where(eq(workSchedules.id, oldId))
      .for('no key update');
    if (!old) throw new AppError('NOT_FOUND');
    if (old.status === 'ended') {
      // The same form sent twice: the first already did all of this.
      const [sent] = await tx
        .select({ id: workSchedules.id })
        .from(workSchedules)
        .where(eq(workSchedules.id, newScheduleId(context, content)));
      if (content.requestKey && sent) return load(tx, context, sent.id);
      throw new AppError('INVALID_STATE');
    }
    const waiting = old.status === 'active' && old.nextDueAt <= now;
    const from = waiting ? new Date(old.nextDueAt.getTime() - 1) : now;
    // Ended first, so it does not count towards how many one person may have.
    await tx
      .update(workSchedules)
      .set({ status: 'ended', stopCode: null, version: old.version + 1, updatedAt: sql`now()` })
      .where(eq(workSchedules.id, oldId));
    await auditAction(tx, context, 'work_schedule.ended', workScheduleRef(oldId), 'REPLACED');
    return saveInTx(tx, context, content, nextOccurrence(content.rule, from));
  });
}

/** What anyone saving one must pass, whether it is new or takes another's place. */
function readContent(context: TenantContext, raw: unknown): ScheduleContent {
  assertPerson(context);
  if (!can(context.role, 'work.create')) throw new AppError('FORBIDDEN');
  const parsed = createWorkScheduleInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  // Evidence from a connection is checked against what is connected when work is made, which is later.
  if (parsed.data.completionCriteria.some((criterion) => criterion.kind === 'external_receipt'))
    throw new AppError('INVALID_INPUT');
  return parsed.data;
}

function newScheduleId(context: TenantContext, { requestKey, ...content }: ScheduleContent) {
  return requestKey
    ? idFromRequest('work_schedule', context.membershipId, requestKey, content)
    : randomUUID();
}

/** One person's saves queue here, so the count cannot be passed by sending several at once. */
async function lockOwnSchedules(tx: Tx, context: TenantContext) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`work_schedules:${context.organizationId}:${context.membershipId}`},0))`,
  );
}

async function saveInTx(
  tx: Tx,
  context: TenantContext,
  content: ScheduleContent,
  nextDueAt: Date,
): Promise<WorkScheduleView> {
  const id = newScheduleId(context, content);
  const [live] = await tx
    .select({ count: sql<number>`count(*)::int` })
    .from(workSchedules)
    .where(
      and(
        eq(workSchedules.createdByMembershipId, context.membershipId),
        ne(workSchedules.status, 'ended'),
        ne(workSchedules.id, id),
      ),
    );
  if ((live?.count ?? 0) >= MAX_LIVE_SCHEDULES) throw new AppError('TOO_MANY_SCHEDULES');
  if (content.projectId && !(await assertProjectTakesWork(tx, content.projectId)))
    throw new AppError('INVALID_INPUT');
  if (content.agentVersionId) await assertSchedulableAgentInTx(tx, context, content.agentVersionId);
  const inserted = await tx
    .insert(workSchedules)
    .values({
      organizationId: context.organizationId,
      id,
      createdByMembershipId: context.membershipId,
      title: content.title,
      objective: content.objective || null,
      projectId: content.projectId ?? null,
      classification: content.classification,
      completionCriteria: content.completionCriteria,
      dueInDays: content.dueInDays ?? null,
      rule: content.rule,
      nextDueAt,
      agentVersionId: content.agentVersionId?.toLowerCase() ?? null,
    })
    .onConflictDoNothing();
  if (inserted.rowCount === 1)
    await auditAction(tx, context, 'work_schedule.created', workScheduleRef(id));
  return load(tx, context, id);
}

export function listWorkSchedules(
  database: AppDatabase,
  context: TenantContext,
): Promise<{ items: WorkScheduleView[]; isCut: boolean }> {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const rows = await tx
      .select(columns)
      .from(workSchedules)
      .innerJoin(memberships, eq(memberships.id, workSchedules.createdByMembershipId))
      .innerJoin(users, eq(users.id, memberships.userId))
      .orderBy(
        sql`array_position(array['paused','active','ended'], ${workSchedules.status})`,
        workSchedules.nextDueAt,
        workSchedules.id,
      )
      .limit(LIST_LIMIT + 1);
    return {
      items: rows.slice(0, LIST_LIMIT).map((row) => toView(row, context)),
      isCut: rows.length > LIST_LIMIT,
    };
  });
}

/** One schedule, and what its latest dates came to. The work itself is opened under its own rules. */
export function getWorkSchedule(database: AppDatabase, context: TenantContext, id: string) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const schedule = await load(tx, context, id);
    const occurrences = await tx
      .select({
        dueAt: workScheduleOccurrences.dueAt,
        outcome: workScheduleOccurrences.outcome,
        workUnitId: workScheduleOccurrences.workUnitId,
        stopCode: workScheduleOccurrences.stopCode,
        missed: workScheduleOccurrences.missed,
        agentRunId: workScheduleOccurrences.agentRunId,
        runStopCode: workScheduleOccurrences.runStopCode,
      })
      .from(workScheduleOccurrences)
      .where(eq(workScheduleOccurrences.scheduleId, id))
      .orderBy(desc(workScheduleOccurrences.dueAt))
      .limit(RECENT_OCCURRENCES);
    return { schedule, occurrences };
  });
}

/**
 * Pauses, starts again or ends one. Starting again picks the next date from now, so nothing that passed
 * while it was paused is made up, and only its own person may do it.
 */
export async function changeWorkSchedule(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof changeInput>,
  now = new Date(),
): Promise<WorkScheduleView> {
  assertPerson(context);
  const parsed = changeInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const { id, expectedVersion, to } = parsed.data;
  return withTenantTx(database, context, async (tx) => {
    const schedule = await load(tx, context, id);
    if (to === 'active' && !schedule.isMine) throw new AppError('FORBIDDEN');
    if (schedule.version !== expectedVersion) throw new AppError('VERSION_CONFLICT');
    if (schedule.status === 'ended' || schedule.status === to) throw new AppError('INVALID_STATE');
    if (to === 'active' && schedule.projectId) {
      if (!(await assertProjectTakesWork(tx, schedule.projectId)))
        throw new AppError('INVALID_INPUT');
    }
    const changed = await tx
      .update(workSchedules)
      .set({
        status: to,
        stopCode: null,
        version: expectedVersion + 1,
        updatedAt: sql`now()`,
        ...(to === 'active' ? { nextDueAt: nextOccurrence(schedule.rule, now) } : {}),
      })
      .where(and(eq(workSchedules.id, id), eq(workSchedules.version, expectedVersion)));
    if (changed.rowCount !== 1) throw new AppError('VERSION_CONFLICT');
    await auditAction(
      tx,
      context,
      to === 'active'
        ? 'work_schedule.resumed'
        : to === 'paused'
          ? 'work_schedule.paused'
          : 'work_schedule.ended',
      workScheduleRef(id),
    );
    return load(tx, context, id);
  });
}
