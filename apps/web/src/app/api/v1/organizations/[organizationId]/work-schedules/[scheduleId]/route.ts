import { getWorkSchedule } from '@ensemus/application';
import { apiRoute, etag } from '@/server/api';
import { occurrenceDto, workScheduleDto, workScheduleParams } from '@/server/work-schedule-api';

export const dynamic = 'force-dynamic';

export const GET = apiRoute(workScheduleParams, async ({ context, database, params }) => {
  const { schedule, occurrences } = await getWorkSchedule(database, context, params.scheduleId);
  return Response.json(
    { ...workScheduleDto(schedule), occurrences: occurrences.map(occurrenceDto) },
    { headers: { ETag: etag(schedule.version) } },
  );
});
