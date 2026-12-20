// Who a key may act as, where that is refused before any database is opened. The rest, and the same rule in
// the database, is in tests/integration/api-keys-and-webhooks.test.ts.
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { describe, expect, it } from 'vitest';
import { createApiKey } from './api-keys-and-webhooks';

const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const admin = {
  organizationId: id(1),
  membershipId: id(2),
  role: 'admin',
  actorType: 'user',
} as TenantContext;
/** No session stands behind this context, so the database turns it away. Nothing here reaches one. */
const closed = {} as AppDatabase;
const TURNED_AWAY = 'Not found or not permitted';

describe('who an API key acts as', () => {
  it('refuses a writing key for anyone but its maker', async () => {
    const ask = (membershipId: string, canWrite: unknown) =>
      createApiKey(closed, admin, { name: 'Orders', membershipId, canWrite });
    await expect(ask(id(3), true)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    // Their own, and a reading one for someone else, go on to the database.
    await expect(ask(id(2), true)).rejects.toThrow(TURNED_AWAY);
    await expect(ask(id(3), false)).rejects.toThrow(TURNED_AWAY);
  });
});
