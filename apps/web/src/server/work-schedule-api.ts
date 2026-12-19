import 'server-only';
import { changeWorkSchedule, idSchema, type WorkScheduleView } from '@ensemus/application';
import type { components } from '@ensemus/contracts/openapi';
import type { Recurrence } from '@ensemus/domain/recurrence';
import { z } from 'zod';
import { apiRoute, etag, organizationParams, readIfMatch } from './api';

// What the API takes and gives for repeating work (ADR-040, ADR-072). The service checks the dates and the
// limits; these only put its names into the API's own.

type WorkScheduleDto = components['schemas']['WorkSchedule'];
type OccurrenceDto = components['schemas']['WorkScheduleOccurrence'];

export const workScheduleParams = organizationParams.extend({ scheduleId: idSchema });

const repeat = {
  every: z.number().int().positive(),
  starts_on: z.string().max(10),
  at: z.string().max(5),
  time_zone: z.string().min(1).max(64),
};

export const createScheduleBody = z.strictObject({
  title: z.string().trim().min(1).max(300),
  objective: z.string().trim().min(1).max(10_000).optional(),
  project_id: idSchema.nullable().optional(),
  classification: z.enum(['public', 'internal', 'confidential', 'restricted']).optional(),
  completion_criteria: z
    .strictObject({
      artifact_exists: z.boolean().optional(),
      reviewer_approved: z.boolean().optional(),
    })
    .optional(),
  due_in_days: z.number().int().min(0).max(365).nullable().optional(),
  agent_version_id: idSchema.nullable().optional(),
  rule: z.discriminatedUnion('frequency', [
    z.strictObject({ ...repeat, frequency: z.literal('daily') }),
    z.strictObject({
      ...repeat,
      frequency: z.literal('weekly'),
      weekdays: z.array(z.number().int().min(1).max(7)).min(1).max(7),
    }),
    z.strictObject({
      ...repeat,
      frequency: z.literal('monthly'),
      month_day: z.number().int().min(1).max(31),
    }),
  ]),
});

type ScheduleBody = z.output<typeof createScheduleBody>;

function ruleFrom({ rule }: ScheduleBody): Recurrence {
  const shared = {
    every: rule.every,
    startsOn: rule.starts_on,
    at: rule.at,
    timeZone: rule.time_zone,
  };
  if (rule.frequency === 'weekly')
    return { ...shared, frequency: 'weekly', weekdays: rule.weekdays };
  if (rule.frequency === 'monthly')
    return { ...shared, frequency: 'monthly', monthDay: rule.month_day };
  return { ...shared, frequency: 'daily' };
}

const CRITERIA = ['artifact_exists', 'reviewer_approved'] as const;

/** The same, as the service takes it. */
export function newScheduleFrom(body: ScheduleBody) {
  return {
    title: body.title,
    rule: ruleFrom(body),
    completionCriteria: CRITERIA.filter((kind) => body.completion_criteria?.[kind]).map((kind) => ({
      kind,
    })),
    ...(body.objective ? { objective: body.objective } : {}),
    ...(body.project_id ? { projectId: body.project_id } : {}),
    ...(body.classification ? { classification: body.classification } : {}),
    ...(body.due_in_days != null ? { dueInDays: body.due_in_days } : {}),
    ...(body.agent_version_id ? { agentVersionId: body.agent_version_id } : {}),
  };
}

function ruleDto(rule: Recurrence): WorkScheduleDto['rule'] {
  const shared = {
    every: rule.every,
    starts_on: rule.startsOn,
    at: rule.at,
    time_zone: rule.timeZone,
  };
  if (rule.frequency === 'weekly')
    return { ...shared, frequency: 'weekly', weekdays: [...rule.weekdays] };
  if (rule.frequency === 'monthly')
    return { ...shared, frequency: 'monthly', month_day: rule.monthDay };
  return { ...shared, frequency: 'daily' };
}

/** The public shape of one. Listed fields only: internal columns never leave this way. */
export function workScheduleDto(row: WorkScheduleView): WorkScheduleDto {
  const criteria = row.completionCriteria as ReadonlyArray<{ kind: string }>;
  return {
    id: row.id,
    organization_id: row.organizationId,
    person_membership_id: row.createdByMembershipId,
    person_name: row.personName,
    title: row.title,
    objective: row.objective,
    project_id: row.projectId,
    classification: row.classification as WorkScheduleDto['classification'],
    completion_criteria: {
      artifact_exists: criteria.some((one) => one.kind === 'artifact_exists'),
      reviewer_approved: criteria.some((one) => one.kind === 'reviewer_approved'),
    },
    due_in_days: row.dueInDays,
    agent_version_id: row.agentVersionId,
    rule: ruleDto(row.rule),
    status: row.status as WorkScheduleDto['status'],
    stop_code: row.stopCode,
    // Only an active one has a next date. A paused one picks it again when it is resumed.
    next_due_at: row.status === 'active' ? row.nextDueAt.toISOString() : null,
    version: row.version,
    created_at: row.createdAt.toISOString(),
  };
}

export function occurrenceDto(row: {
  dueAt: Date;
  outcome: string;
  workUnitId: string | null;
  stopCode: string | null;
  missed: number;
  agentRunId: string | null;
  runStopCode: string | null;
}): OccurrenceDto {
  return {
    due_at: row.dueAt.toISOString(),
    outcome: row.outcome as OccurrenceDto['outcome'],
    work_unit_id: row.workUnitId,
    stop_code: row.stopCode,
    missed: row.missed,
    agent_run_id: row.agentRunId,
    run_stop_code: row.runStopCode,
  };
}

/** Pause, resume and end are the same request to a different place: the version last read, and no body. */
export const scheduleChangeRoute = (to: 'active' | 'paused' | 'ended') =>
  apiRoute(workScheduleParams, async ({ request, context, database, params }) => {
    const row = await changeWorkSchedule(database, context, {
      id: params.scheduleId,
      expectedVersion: readIfMatch(request),
      to,
    });
    return Response.json(workScheduleDto(row), { headers: { ETag: etag(row.version) } });
  });
