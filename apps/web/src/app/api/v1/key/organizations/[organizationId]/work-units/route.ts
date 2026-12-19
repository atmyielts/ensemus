import {
  createWorkWithKey,
  listWorkWithKey,
  type KeyWorkView,
} from '@ensemus/application/api-keys-and-webhooks';
import { readJson, readQuery } from '@/server/api';
import { keyRoute, keyWorkDto, keyWriteResponse } from '@/server/key-api';
import { createWorkBody, newWorkFrom, workListQuery } from '@/server/work-body';

export const dynamic = 'force-dynamic';

type Params = { organizationId: string };

// Listing and making work with an API key (ADR-076). What was sent is read only once the key is known to be live.
export const GET = keyRoute<Params>(async ({ request, database, asked }) => {
  const page = await listWorkWithKey(database, asked, () => {
    const { status, cursor } = readQuery(request, workListQuery);
    return { ...(status ? { status } : {}), ...(cursor ? { cursor } : {}) };
  });
  return page && Response.json({ items: page.items.map(keyWorkDto), next_cursor: page.nextCursor });
});

export const POST = keyRoute<Params>(async ({ request, database, asked }) =>
  keyWriteResponse(
    await createWorkWithKey(database, asked, async () => ({
      idempotencyKey: request.headers.get('idempotency-key') ?? '',
      work: newWorkFrom(await readJson(request, createWorkBody)),
    })),
    (stored) => keyWorkDto(stored as KeyWorkView),
  ),
);
