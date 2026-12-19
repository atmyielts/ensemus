// A rule's own web address (ADR-053 D3). Binds only the SHA-256 of the secret in the address, which reveals
// that one active rule, and from its row binds the tenant, so nothing about the tenant comes from the
// request. The same shape as withWebhookEndpointTx (ADR-027 D4), for one more narrow case: the policies in
// 0901 let this transaction read that rule and add one pending event for it, and nothing else. Answers
// null, without calling `fn`, when no active rule has that hash, or the company takes nothing in now (ADR-071).
import { and, eq, sql } from 'drizzle-orm';
import { doorServes } from './public-doors';
import { automationRules } from './schema-automation';
import type { AppDatabase, Tx } from './tenant';

export type RuleHookScope = { organizationId: string; ruleId: string };

export function withRuleHookTx<T>(
  database: AppDatabase,
  tokenSha256: string,
  fn: (tx: Tx, scope: RuleHookScope) => Promise<T>,
): Promise<T | null> {
  if (!/^[0-9a-f]{64}$/.test(tokenSha256)) return Promise.resolve(null);
  return database.transaction(
    { 'app.rule_hook_token_hash': tokenSha256, 'app.actor_type': 'service' },
    async (tx) => {
      const [rule] = await tx
        .select({ organizationId: automationRules.organizationId, id: automationRules.id })
        .from(automationRules)
        .where(
          and(
            eq(automationRules.hookTokenSha256, tokenSha256),
            eq(automationRules.status, 'active'),
          ),
        );
      if (!rule) return null;
      await tx.execute(
        sql`select set_config('app.organization_id', ${rule.organizationId}, true),
          set_config('app.user_id','',true),set_config('app.membership_id','',true),
          set_config('app.agent_run_id','',true)`,
      );
      if (!(await doorServes(tx, rule.organizationId, 'write'))) return null;
      return fn(tx, { organizationId: rule.organizationId, ruleId: rule.id });
    },
  );
}
