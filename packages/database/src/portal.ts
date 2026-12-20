// A client portal link (ADR-065 D2). Binds only the SHA-256 of the secret in the link, which reveals that one
// live link, and from its row binds the tenant and the link, so nothing about either comes from the request.
// The policies in 0911 then let this transaction read only that link, the work shared with its client and
// that work's client conversation, and add a comment as that contact. Answers null, without calling `fn`,
// when no live link matches, or the company does not serve this use now (ADR-071).
import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import { doorServes, type DoorUse } from './public-doors';
import { portalAccess } from './schema-automation';
import type { AppDatabase, Tx } from './tenant';

export type PortalScope = {
  organizationId: string;
  accessId: string;
  clientId: string;
  contactName: string;
};

export function withPortalTx<T>(
  database: AppDatabase,
  tokenSha256: string,
  use: DoorUse,
  fn: (tx: Tx, scope: PortalScope) => Promise<T>,
): Promise<T | null> {
  if (!/^[0-9a-f]{64}$/.test(tokenSha256)) return Promise.resolve(null);
  return database.transaction(
    { 'app.portal_token_hash': tokenSha256, 'app.actor_type': 'service' },
    async (tx) => {
      const [access] = await tx
        .select()
        .from(portalAccess)
        .where(
          and(
            eq(portalAccess.tokenSha256, tokenSha256),
            isNull(portalAccess.revokedAt),
            gt(portalAccess.expiresAt, sql`now()`),
          ),
        );
      if (!access) return null;
      await tx.execute(
        sql`select set_config('app.organization_id', ${access.organizationId}, true),
          set_config('app.portal_access_id', ${access.id}, true),
          set_config('app.user_id','',true),set_config('app.membership_id','',true),
          set_config('app.agent_run_id','',true)`,
      );
      if (!(await doorServes(tx, access.organizationId, use))) return null;
      return fn(tx, {
        organizationId: access.organizationId,
        accessId: access.id,
        clientId: access.clientId,
        contactName: access.contactName,
      });
    },
  );
}
