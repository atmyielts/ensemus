// What a key's request is allowed to become (ADR-076). The rows and the rules under it are PostgreSQL's, and
// tests/integration/api-keys-and-webhooks.test.ts asks those.
import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { withApiKeyTx } from './api-keys';
import { doorServes } from './public-doors';
import { readMembershipInTx, type AppDatabase } from './tenant';

vi.mock('./public-doors', () => ({ doorServes: vi.fn() }));
vi.mock('./tenant', () => ({ readMembershipInTx: vi.fn() }));

const ID = '00000000-0000-4000-8000-000000000001';
const key = { id: ID, secretSha256: 'a'.repeat(64) };
const person = {
  organizationId: '00000000-0000-4000-8000-000000000002',
  membershipId: '00000000-0000-4000-8000-000000000003',
  userId: '00000000-0000-4000-8000-000000000004',
  actorType: 'user',
  role: 'member',
};
const savepoint = vi.fn((fn: (tx: unknown) => unknown) => fn('nested'));
const said: string[] = [];

const MAKER = '00000000-0000-4000-8000-000000000005';

function databaseWith(scopes: string[], makerId = person.membershipId, active = [makerId]) {
  const { organizationId, membershipId, userId } = person;
  const answers = [
    [{ organizationId, membershipId, makerId, scopes }],
    [...new Set([membershipId, ...active])].map((id) => ({ id, userId })),
  ];
  const tx = {
    select: () => ({ from: () => ({ where: async () => answers.shift() ?? [] }) }),
    execute: async (query: SQL) => void said.push(new PgDialect().sqlToQuery(query).sql),
    transaction: savepoint,
  };
  return {
    transaction: (_bindings: unknown, fn: (tx: unknown) => unknown) => fn(tx),
  } as unknown as AppDatabase;
}
const bindings = (over: Record<string, string> = {}) => ({
  'app.organization_id': person.organizationId,
  'app.user_id': person.userId,
  'app.membership_id': person.membershipId,
  'app.actor_type': 'user',
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  said.length = 0;
  vi.mocked(doorServes).mockResolvedValue(true);
  vi.mocked(readMembershipInTx).mockResolvedValue(person as never);
});

describe('a request with an API key', () => {
  it('never writes with a key that only reads, and asks nothing more about it', async () => {
    const act = vi.fn();
    expect(await withApiKeyTx(databaseWith(['work.read']), key, 'write', act)).toBeNull();
    expect(act).not.toHaveBeenCalled();
    expect(doorServes).not.toHaveBeenCalled();
    expect(said).toEqual([]);
  });

  it('cannot write while it reads, even with a key that may write', async () => {
    const both = ['work.read', 'work.write'];
    await withApiKeyTx(databaseWith(both), key, 'read', async () => 'done');
    expect(said).toContain('set transaction read only');
    said.length = 0;
    expect(await withApiKeyTx(databaseWith(both), key, 'write', async () => 'done')).toBe('done');
    expect(said).not.toContain('set transaction read only');
    expect(doorServes).toHaveBeenLastCalledWith(expect.anything(), person.organizationId, 'write');
  });

  it('also asks what whoever made it can read, unless that is its person', async () => {
    const seen = (makerId?: string, active?: string[]) =>
      withApiKeyTx(
        databaseWith(['work.read'], makerId, active),
        key,
        'read',
        async (_tx, scope) => ({ also: scope.alsoReadableBy }),
      );
    expect(await seen()).toEqual({ also: null });
    expect(await seen(MAKER)).toEqual({ also: MAKER });
    // Once they have left, the key is worth nothing.
    expect(await seen(MAKER, [])).toBeNull();
  });

  it('never writes as anyone but whoever made it', async () => {
    const act = vi.fn();
    const database = databaseWith(['work.read', 'work.write'], MAKER);
    expect(await withApiKeyTx(database, key, 'write', act)).toBeNull();
    expect(act).not.toHaveBeenCalled();
  });

  it('stops where the company does not serve this use now', async () => {
    vi.mocked(doorServes).mockResolvedValue(false);
    const act = vi.fn();
    const database = databaseWith(['work.read', 'work.write']);
    expect(await withApiKeyTx(database, key, 'write', act)).toBeNull();
    expect(act).not.toHaveBeenCalled();
  });

  it('lets a service run only as the key’s person, in the same transaction', async () => {
    await withApiKeyTx(
      databaseWith(['work.read', 'work.write']),
      key,
      'write',
      async (_tx, scope) => {
        const handle = scope.database as unknown as {
          transaction: (
            b: Record<string, string>,
            fn: (tx: unknown) => unknown,
          ) => Promise<unknown>;
          run: () => unknown;
        };
        expect(await handle.transaction(bindings(), (tx) => tx)).toBe('nested');
        for (const other of [
          { 'app.membership_id': ID },
          { 'app.user_id': ID },
          { 'app.organization_id': ID },
          { 'app.actor_type': 'service' },
          { 'app.agent_run_id': ID },
        ])
          expect(() =>
            handle.transaction(bindings(other as Record<string, string>), (tx) => tx),
          ).toThrow('only as its own person');
        expect(() => handle.run()).toThrow('only as its own person');
      },
    );
    expect(savepoint).toHaveBeenCalledOnce();
  });
});
