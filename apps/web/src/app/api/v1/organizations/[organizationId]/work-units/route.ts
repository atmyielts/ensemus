import { createWorkUnit, listWorkUnits, requestHash, runIdempotent } from '@ensemus/application';
import {
  apiRoute,
  etag,
  idempotencyKeyReused,
  organizationParams,
  readJson,
  readQuery,
  workUnitDto,
} from '@/server/api';
import { createWorkBody, newWorkFrom, workListQuery } from '@/server/work-body';

export const dynamic = 'force-dynamic';

export const GET = apiRoute(organizationParams, async ({ request, context, database }) => {
  const { status, cursor } = readQuery(request, workListQuery);
  const page = await listWorkUnits(database, context, {
    ...(status ? { status } : {}),
    ...(cursor ? { cursor } : {}),
  });
  return Response.json({ items: page.items.map(workUnitDto), next_cursor: page.nextCursor });
});

export const POST = apiRoute(organizationParams, async ({ request, context, database }) => {
  const body = await readJson(request, createWorkBody);
  const outcome = await runIdempotent(
    database,
    context,
    {
      key: request.headers.get('idempotency-key') ?? '',
      requestHash: requestHash(['POST', 'work-units', JSON.stringify(body)]),
    },
    (joined) => createWorkUnit(joined, context, newWorkFrom(body)),
    (row) => ({ status: 201, body: workUnitDto(row) }),
  );
  if (outcome.kind === 'conflict') throw idempotencyKeyReused();
  const { version } = outcome.body as { version: number };
  return Response.json(outcome.body, {
    status: outcome.status,
    headers: { ETag: etag(version) },
  });
});
