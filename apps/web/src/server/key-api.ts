import 'server-only';
import { AppError, type IdempotentOutcome } from '@ensemus/application';
import type { KeyRequest, KeyWorkView } from '@ensemus/application/api-keys-and-webhooks';
import type { AppDatabase } from '@ensemus/database';
import { randomUUID } from 'node:crypto';
import { idempotencyKeyReused, toErrorResponse } from './api';
import { getRestoreGate, getRuntime } from './runtime';

// The shared wrapper for the /api/v1/key routes (ADR-057, ADR-076). No session and no origin check: the key in
// the Authorization header is the only authority, a browser never sends it by itself, and it acts only as its
// person. A missing key, a revoked one, one that may not do this, a suspended company and work the person cannot
// read all answer the same 404, so nothing about the company can be probed. Only a live key hears
// RESTORE_PENDING, while its company is being restored (ADR-071).

type Params = { organizationId: string };

/** `handler` answers null for anything the key cannot reach. */
export function keyRoute<P extends Params>(
  handler: (scope: {
    request: Request;
    params: P;
    database: AppDatabase;
    /** Handed to the service as it is: the service looks the key up before it reads anything else. */
    asked: KeyRequest;
  }) => Promise<Response | null>,
) {
  return async (request: Request, route: { params: Promise<P> }) => {
    const requestId = randomUUID();
    let response: Response;
    try {
      const params = await route.params;
      const header = request.headers.get('authorization') ?? '';
      const answer = await handler({
        request,
        params,
        database: getRuntime().app,
        asked: {
          rawKey: header.startsWith('Bearer ') ? header.slice(7) : null,
          organizationId: params.organizationId,
          lock: (context) => getRestoreGate().assertServing(context),
        },
      });
      if (!answer) throw new AppError('NOT_FOUND');
      response = answer;
    } catch (error) {
      response = toErrorResponse(error, requestId);
    }
    response.headers.set('X-Request-Id', requestId);
    response.headers.set('Cache-Control', 'no-store');
    return response;
  };
}

export const keyWorkDto = (work: KeyWorkView) => ({
  id: work.id,
  title: work.title,
  status: work.status,
  due_at: work.dueAt,
  updated_at: work.updatedAt,
});

/** A write's answer, the first time and each time it is sent again. */
export function keyWriteResponse(
  outcome: IdempotentOutcome | null,
  toBody: (stored: unknown) => unknown,
): Response | null {
  if (!outcome) return null;
  if (outcome.kind === 'conflict') throw idempotencyKeyReused();
  return Response.json(toBody(outcome.body), { status: outcome.status });
}
