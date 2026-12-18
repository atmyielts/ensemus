import 'server-only';
import { receiveSharedInboxMessage } from '@ensemus/application/shared-inboxes';
import { readSecret } from '@ensemus/config';
import { openAppDatabase } from '@ensemus/database';
import { errorCode } from '@ensemus/telemetry';
import { createWebhookLimiter, handleWebhookRequest } from '@/lib/webhook-limiter';
import { getRuntime } from './runtime';

// A shared inbox's forwarding address (ADR-054 D2). The same door as the connector callbacks: bounded body,
// per-caller and per-replica limits, and the same answers whatever happened. It keeps the message as text.
const INTAKE_CONNECTIONS = 2;
let pool: ReturnType<typeof openAppDatabase> | undefined;
const limiter = createWebhookLimiter();
const decoder = new TextDecoder('utf-8', { fatal: true });

function parse(bytes: Uint8Array): unknown {
  try {
    return JSON.parse(decoder.decode(bytes));
  } catch {
    return null;
  }
}

export function handleInboxIntake(request: Request, token: string): Promise<Response> {
  const { log } = getRuntime();
  return handleWebhookRequest(request, token, {
    enabled: () => true,
    limiter,
    ingest: async (input) => {
      pool ??= openAppDatabase(readSecret('DATABASE_URL_APP'), { max: INTAKE_CONNECTIONS });
      return (await receiveSharedInboxMessage(pool.db, input.token, parse(input.body)))
        ? 'accepted'
        : 'not_found';
    },
    onError: (error) => log.warn('inbox.intake_failed', { errorCode: errorCode(error) }),
  });
}
