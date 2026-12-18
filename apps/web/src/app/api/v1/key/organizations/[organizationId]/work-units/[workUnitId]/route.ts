import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import { readWorkWithKey } from '@ensemus/application/api-keys-and-webhooks';
import { toErrorResponse } from '@/server/api';
import { getRestoreGate, getRuntime } from '@/server/runtime';

export const dynamic = 'force-dynamic';

// Reading one piece of work with an API key (ADR-057 D1). No session: the key in the Authorization header
// is the only authority, and it reads only as its person. A missing key, a revoked one, a suspended company
// and work the person cannot read all answer the same 404, so nothing about the company can be probed. Only a
// live key hears RESTORE_PENDING, while its company is being restored (ADR-071).
export async function GET(
  request: Request,
  route: { params: Promise<{ organizationId: string; workUnitId: string }> },
) {
  const requestId = randomUUID();
  const { organizationId, workUnitId } = await route.params;
  const header = request.headers.get('authorization') ?? '';
  const key = header.startsWith('Bearer ') ? header.slice(7) : null;
  let response: Response;
  try {
    const work = await readWorkWithKey(
      getRuntime().app,
      key,
      organizationId,
      workUnitId,
      (context) => getRestoreGate().assertServing(context),
    );
    if (!work) throw new AppError('NOT_FOUND');
    response = Response.json({
      id: work.id,
      title: work.title,
      status: work.status,
      due_at: work.dueAt,
      updated_at: work.updatedAt,
    });
  } catch (error) {
    response = toErrorResponse(error, requestId);
  }
  response.headers.set('X-Request-Id', requestId);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
