// A request carrying an API key (ADR-057 D1). Binds only the key's ID and its secret's SHA-256, which reveal
// that one live key, and from its row binds the tenant and the key's person, so nothing about either comes
// from the request. The person must still be an active member. Answers null, without calling `fn`, when no
// live key matches, or the company does not serve reads now (ADR-071). Every read inside still runs under the ordinary rules for that person.
import { and, eq, sql } from 'drizzle-orm';
import { doorServes } from './public-doors';
import { memberships } from './schema';
import { apiKeys } from './schema-automation';
import type { AppDatabase, Tx } from './tenant';

export type ApiKeyScope = {
  organizationId: string;
  membershipId: string;
  keyId: string;
  scopes: string[];
};

export function withApiKeyTx<T>(
  database: AppDatabase,
  key: { id: string; secretSha256: string },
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
          scopes: apiKeys.scopes,
        })
        .from(apiKeys)
        .where(and(eq(apiKeys.id, key.id), eq(apiKeys.secretSha256, key.secretSha256)));
      if (!found) return null;
      await tx.execute(
        sql`select set_config('app.organization_id', ${found.organizationId}, true)`,
      );
      if (!(await doorServes(tx, found.organizationId, 'read'))) return null;
      const [person] = await tx
        .select({ userId: memberships.userId })
        .from(memberships)
        .where(and(eq(memberships.id, found.membershipId), eq(memberships.status, 'active')));
      if (!person) return null;
      await tx.execute(
        sql`select set_config('app.user_id', ${person.userId}, true),
          set_config('app.membership_id', ${found.membershipId}, true),
          set_config('app.actor_type', 'user', true), set_config('app.agent_run_id','',true)`,
      );
      return fn(tx, { ...found, keyId: key.id });
    },
  );
}
