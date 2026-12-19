// The restore lock, for a way in that needs no sign-in (ADR-071). A signed-in request asks it before it reads
// anything (ADR-026); a link, a key or an address names its company only once its secret is found, so it asks
// then, and before it reads or writes anything more. The company's standing is checked by the database
// package, where the secret is looked up.
import type { TenantContext } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';

/** Throws RESTORE_PENDING while this company's database is behind its deletions. */
export type RestoreLock = (context: TenantContext) => Promise<void>;

/**
 * False when `find` names no company, which is the dead-secret answer. `find` is a transaction of its own and
 * has ended before the lock is asked, because the lock opens one too: a request holding one connection while
 * it waits for another could leave every request waiting.
 */
export async function passesRestoreLock(
  find: () => Promise<string | null>,
  lock: RestoreLock,
): Promise<boolean> {
  const organizationId = await find();
  if (organizationId === null) return false;
  await lock(createServiceContext(organizationId));
  return true;
}

/** For work that waits instead of failing: false while the lock is closed, and when it cannot say. */
export const isUnlocked = (lock: RestoreLock, context: TenantContext): Promise<boolean> =>
  lock(context).then(
    () => true,
    () => false,
  );
