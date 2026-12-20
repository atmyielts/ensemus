// A request carrying an API key (ADR-057 D1, ADR-076). Binds only the key's ID and its secret's SHA-256, which
// reveal that one live key, and from its row binds the tenant and the key's person, so nothing about either
// comes from the request. The person, and whoever made the key, must still be active members. Answers null,
// without calling `fn`, when no live key matches, the company does not serve this use now (ADR-071), or the key
// was not given the scope for it. Everything inside still runs under the ordinary rules for that person, a read cannot write at all, and
// every audit row it makes names the key (0933).
import { and, eq, inArray, sql } from 'drizzle-orm';
import { doorServes, type DoorUse } from './public-doors';
import { memberships } from './schema';
import { apiKeys } from './schema-automation';
import { readMembershipInTx, type AppDatabase, type TenantContext, type Tx } from './tenant';

const SCOPE_FOR: Readonly<Record<DoorUse, string>> = { read: 'work.read', write: 'work.write' };

export type ApiKeyScope = {
  organizationId: string;
  membershipId: string;
  keyId: string;
  scopes: string[];
  /**
   * Whoever made the key, when that is not its person. Every read with the key must leave out work this member
   * cannot read now, or a key would show its maker what they may not see. Null for a person's own key.
   */
  alsoReadableBy: string | null;
  /** The key's person, with the role they hold now. */
  context: TenantContext;
  /**
   * What a service is given in place of the database, so that it runs in this transaction. It serves
   * `context` and refuses every other, so a service can never turn a key into someone else.
   */
  database: AppDatabase;
};

function databaseForKey(tx: Tx, context: TenantContext): AppDatabase {
  const bound: Readonly<Record<string, string>> = {
    'app.organization_id': context.organizationId,
    'app.user_id': context.userId,
    'app.membership_id': context.membershipId,
    'app.actor_type': 'user',
  };
  return {
    transaction<T>(bindings: Record<string, string>, fn: (nested: Tx) => Promise<T>): Promise<T> {
      const names = new Set([...Object.keys(bound), ...Object.keys(bindings)]);
      for (const name of names)
        if ((bindings[name] ?? '') !== (bound[name] ?? ''))
          throw new Error('An API key acts only as its own person');
      // A savepoint: what is bound here is already what the service asked for.
      return tx.transaction(fn);
    },
    run() {
      throw new Error('An API key acts only as its own person');
    },
  } as unknown as AppDatabase;
}

export function withApiKeyTx<T>(
  database: AppDatabase,
  key: { id: string; secretSha256: string },
  use: DoorUse,
  fn: (tx: Tx, scope: ApiKeyScope) => Promise<T>,
): Promise<T | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(key.id))
    return Promise.resolve(null);
  if (!/^[0-9a-f]{64}$/.test(key.secretSha256)) return Promise.resolve(null);
  return database.transaction(
    { 'app.api_key_id': key.id, 'app.api_key_sha256': key.secretSha256 },
    async (tx) => {
      const [found] = await tx
        .select({
          organizationId: apiKeys.organizationId,
          membershipId: apiKeys.membershipId,
          makerId: apiKeys.createdByMembershipId,
          scopes: apiKeys.scopes,
        })
        .from(apiKeys)
        .where(and(eq(apiKeys.id, key.id), eq(apiKeys.secretSha256, key.secretSha256)));
      if (!found || !found.scopes.includes(SCOPE_FOR[use])) return null;
      const alsoReadableBy = found.makerId === found.membershipId ? null : found.makerId;
      // 0933 makes no such key. This would hold without it.
      if (use === 'write' && alsoReadableBy) return null;
      await tx.execute(
        sql`select set_config('app.organization_id', ${found.organizationId}, true)`,
      );
      if (!(await doorServes(tx, found.organizationId, use))) return null;
      const active = await tx
        .select({ id: memberships.id, userId: memberships.userId })
        .from(memberships)
        .where(
          and(
            inArray(memberships.id, [found.membershipId, found.makerId]),
            eq(memberships.status, 'active'),
          ),
        );
      const person = active.find((row) => row.id === found.membershipId);
      if (!person || !active.some((row) => row.id === found.makerId)) return null;
      await tx.execute(
        sql`select set_config('app.user_id', ${person.userId}, true),
          set_config('app.membership_id', ${found.membershipId}, true),
          set_config('app.actor_type', 'user', true), set_config('app.agent_run_id','',true)`,
      );
      const context = await readMembershipInTx(tx, person.userId, found.organizationId);
      if (context.membershipId !== found.membershipId) return null;
      // PostgreSQL itself then refuses a write by a key that came only to read.
      if (use === 'read') await tx.execute(sql`set transaction read only`);
      return fn(tx, {
        organizationId: found.organizationId,
        membershipId: found.membershipId,
        scopes: found.scopes,
        alsoReadableBy,
        keyId: key.id,
        context,
        database: databaseForKey(tx, context),
      });
    },
  );
}
