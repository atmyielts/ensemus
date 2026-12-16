import { setTimeout as sleep } from 'node:timers/promises';
import { AppError } from '@ensemus/application';
import { getWorkspaceFollowState, type WorkspaceFollowState } from '@ensemus/application/live';
import { resolveTenantContext, TenantAccessDenied } from '@ensemus/database';
import { errorCode } from '@ensemus/telemetry';
import { apiLog, apiRoute, organizationParams } from '@/server/api';
import { getRestoreGate, getRuntime } from '@/server/runtime';

export const dynamic = 'force-dynamic';

// The same live pieces as a Work Unit's stream (API-13, ADR-024 D3), for what one person's tab shows all the
// time: how much is waiting and unread, and whether anything of theirs moved. PostgreSQL is asked afresh on
// each poll, so it works on any replica. It asks far less often than a page watching one piece of work.
const POLL_MS = 5_000;
const HEARTBEAT_MS = 15_000;
const SESSION_CHECK_MS = 30_000;
const MAX_LIFETIME_MS = 15 * 60 * 1_000;
const RECONNECT_MS = 5_000;

const encoder = new TextEncoder();

export const GET = apiRoute(
  organizationParams,
  async ({ request, requestId, userId, context, database, params }) => {
    const { organizationId } = params;
    // Read before streaming starts, so that a refusal is a real answer and the browser stops trying.
    const first = await getWorkspaceFollowState(database, context);
    const stop = new AbortController();
    const signal = AbortSignal.any([
      request.signal,
      stop.signal,
      AbortSignal.timeout(MAX_LIFETIME_MS),
    ]);
    const sessionHeaders = new Headers(request.headers);

    /** Membership is decided afresh on each pass, and nothing about the person is carried over. */
    async function currentState() {
      const fresh = await resolveTenantContext(database, userId, organizationId);
      await getRestoreGate().assertServing(fresh);
      return getWorkspaceFollowState(database, fresh);
    }

    /** A signed-out or expired session ends the stream, even when the membership is still active. */
    async function sessionStillValid() {
      const session = await getRuntime().auth.api.getSession({
        headers: sessionHeaders,
        // Refreshing would need to set a cookie, and the response headers have already gone.
        query: { disableRefresh: true },
      });
      return session?.user.id === userId;
    }

    async function follow(controller: ReadableStreamDefaultController<Uint8Array>) {
      const write = (text: string) => controller.enqueue(encoder.encode(text));
      let state: WorkspaceFollowState = first;
      let sent: string | null = null;
      let lastWrite = Date.now();
      let lastSessionCheck = Date.now();
      try {
        write(`retry: ${RECONNECT_MS}\n\n`);
        while (!signal.aborted) {
          const now = Date.now();
          if (state.stamp !== sent) {
            write(`event: workspace\ndata: ${JSON.stringify(state)}\n\n`);
            sent = state.stamp;
            lastWrite = now;
          } else if (now - lastWrite >= HEARTBEAT_MS) {
            write(': keep-alive\n\n');
            lastWrite = now;
          }
          await sleep(POLL_MS, undefined, { signal });
          if (Date.now() - lastSessionCheck >= SESSION_CHECK_MS) {
            if (!(await sessionStillValid())) return;
            lastSessionCheck = Date.now();
          }
          state = await currentState();
        }
      } catch (error) {
        // Disconnects, the lifetime cap, lost membership and a restore are normal ways for this to end.
        const ended =
          error instanceof TenantAccessDenied ||
          (error instanceof AppError && error.code === 'RESTORE_PENDING');
        if (!signal.aborted && !ended)
          apiLog.warn('api.stream_failed', { requestId, errorCode: errorCode(error) });
      } finally {
        stop.abort();
        try {
          controller.close();
        } catch {
          // The client already went away, so the stream is closed.
        }
      }
    }

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        void follow(controller);
      },
      cancel() {
        stop.abort();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        // no-transform keeps compression from holding events back in a buffer.
        'Cache-Control': 'no-store, no-transform',
        'X-Accel-Buffering': 'no',
      },
    });
  },
);
