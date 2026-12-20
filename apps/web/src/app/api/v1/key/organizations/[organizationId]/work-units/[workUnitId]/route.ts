import { readWorkWithKey } from '@ensemus/application/api-keys-and-webhooks';
import { keyRoute, keyWorkDto } from '@/server/key-api';

export const dynamic = 'force-dynamic';

// Reading one piece of work with an API key (ADR-057 D1).
export const GET = keyRoute<{ organizationId: string; workUnitId: string }>(
  async ({ params, database, asked }) => {
    const work = await readWorkWithKey(
      database,
      asked.rawKey,
      asked.organizationId,
      params.workUnitId,
      asked.lock,
    );
    return work && Response.json(keyWorkDto(work));
  },
);
