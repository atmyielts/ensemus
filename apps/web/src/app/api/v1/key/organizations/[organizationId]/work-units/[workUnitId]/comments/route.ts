import { commentOnWorkWithKey } from '@ensemus/application/api-keys-and-webhooks';
import { MAX_COMMENT_LENGTH } from '@ensemus/domain/work-comment';
import { z } from 'zod';
import { readJson } from '@/server/api';
import { keyRoute, keyWriteResponse } from '@/server/key-api';

export const dynamic = 'force-dynamic';

const commentBody = z.strictObject({ body: z.string().trim().min(1).max(MAX_COMMENT_LENGTH) });

// Commenting on work with an API key (ADR-076).
export const POST = keyRoute<{ organizationId: string; workUnitId: string }>(
  async ({ request, params, database, asked }) =>
    keyWriteResponse(
      await commentOnWorkWithKey(database, asked, params.workUnitId, async () => ({
        idempotencyKey: request.headers.get('idempotency-key') ?? '',
        body: (await readJson(request, commentBody)).body,
      })),
      (stored) => stored,
    ),
);
