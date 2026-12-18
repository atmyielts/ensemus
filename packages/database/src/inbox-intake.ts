// A shared inbox's forwarding address (ADR-054 D2). Binds only the SHA-256 of the secret in the address,
// which reveals that one active inbox, and from its row binds the tenant, so nothing about the tenant comes
// from the request. The policies in 0902 let this transaction read that inbox and add one new message to it,
// and nothing else. Answers null, without calling `fn`, when no active inbox has that hash, or the company
// takes nothing in now (ADR-071).
import { and, eq, sql } from 'drizzle-orm';
import { doorServes } from './public-doors';
import { sharedInboxes } from './schema-automation';
import type { AppDatabase, Tx } from './tenant';

export type InboxIntakeScope = { organizationId: string; inboxId: string };

export function withInboxIntakeTx<T>(
  database: AppDatabase,
  tokenSha256: string,
  fn: (tx: Tx, scope: InboxIntakeScope) => Promise<T>,
): Promise<T | null> {
  if (!/^[0-9a-f]{64}$/.test(tokenSha256)) return Promise.resolve(null);
  return database.transaction(
    { 'app.inbox_intake_hash': tokenSha256, 'app.actor_type': 'service' },
    async (tx) => {
      const [inbox] = await tx
        .select({ organizationId: sharedInboxes.organizationId, id: sharedInboxes.id })
        .from(sharedInboxes)
        .where(
          and(eq(sharedInboxes.intakeTokenSha256, tokenSha256), eq(sharedInboxes.status, 'active')),
        );
      if (!inbox) return null;
      await tx.execute(
        sql`select set_config('app.organization_id', ${inbox.organizationId}, true),
          set_config('app.user_id','',true),set_config('app.membership_id','',true),
          set_config('app.agent_run_id','',true)`,
      );
      if (!(await doorServes(tx, inbox.organizationId, 'write'))) return null;
      return fn(tx, { organizationId: inbox.organizationId, inboxId: inbox.id });
    },
  );
}
