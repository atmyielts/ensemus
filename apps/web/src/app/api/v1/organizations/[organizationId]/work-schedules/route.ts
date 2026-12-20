import {
  createWorkSchedule,
  listWorkSchedules,
  requestHash,
  runIdempotent,
} from '@ensemus/application';
import { apiRoute, etag, idempotencyKeyReused, organizationParams, readJson } from '@/server/api';
import { createScheduleBody, newScheduleFrom, workScheduleDto } from '@/server/work-schedule-api';

export const dynamic = 'force-dynamic';

export const GET = apiRoute(organizationParams, async ({ context, database }) => {
  const { items, isCut } = await listWorkSchedules(database, context);
  return Response.json({ items: items.map(workScheduleDto), is_cut: isCut });
});

export const POST = apiRoute(organizationParams, async ({ request, context, database }) => {
  const body = await readJson(request, createScheduleBody);
  const outcome = await runIdempotent(
    database,
    context,
    {
      key: request.headers.get('idempotency-key') ?? '',
      requestHash: requestHash(['POST', 'work-schedules', JSON.stringify(body)]),
    },
    (joined) => createWorkSchedule(joined, context, newScheduleFrom(body)),
    (row) => ({ status: 201, body: workScheduleDto(row) }),
  );
  if (outcome.kind === 'conflict') throw idempotencyKeyReused();
  const { version } = outcome.body as { version: number };
  return Response.json(outcome.body, {
    status: outcome.status,
    headers: { ETag: etag(version) },
  });
});
