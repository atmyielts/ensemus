import 'server-only';
import { AppError } from '@ensemus/application';
import { commentAsClient, readPortal } from '@ensemus/application/client-portal';
import { getRestoreGate, getRuntime } from './runtime';

// A client's way in (ADR-065), behind the same two locks a signed-in person meets (ADR-071). A company that is
// suspended or being restored looks like a link that does not exist: a client is told nothing about either.
const lock = (context: Parameters<ReturnType<typeof getRestoreGate>['assertServing']>[0]) =>
  getRestoreGate().assertServing(context);

async function unlessRestoring<T>(work: Promise<T>, otherwise: T): Promise<T> {
  try {
    return await work;
  } catch (error) {
    if (error instanceof AppError && error.code === 'RESTORE_PENDING') return otherwise;
    throw error;
  }
}

export const openPortal = (token: string) =>
  unlessRestoring(readPortal(getRuntime().app, token, lock), null);

export const commentThroughPortal = (token: string, input: { workUnitId: string; body: string }) =>
  unlessRestoring(commentAsClient(getRuntime().app, token, input, lock), false);
