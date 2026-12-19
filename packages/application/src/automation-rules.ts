// Rules that act on work by themselves (ADR-053), the web tier's half. Only an owner or admin makes, pauses
// or removes a rule, and a rule always acts as the person who saved it. A rule's web address only records
// that it was called; the platform worker does the rest (automation-rule-pass.ts).
import { createHash, randomBytes } from 'node:crypto';
import {
  automationEvents,
  automationFirings,
  automationRules,
  memberships,
  users,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { withRuleHookTx } from '@ensemus/database/rule-hooks';
import {
  MAX_RULES,
  describeRule,
  draftRuleFromWords,
  parseRuleDefinition,
  type DraftResult,
  type Member,
  type RuleDefinition,
} from '@ensemus/domain/automation-rules';
import { can } from '@ensemus/domain/policy';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId } from './ids';
import { passesRestoreLock, type RestoreLock } from './public-doors';

function assertAdmin(context: TenantContext) {
  if (context.actorType !== 'user' || !can(context.role, 'member.manage'))
    throw new AppError('FORBIDDEN');
}

const ruleName = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine((text) => !/\p{Cc}/u.test(text));

export type RuleView = {
  id: string;
  name: string;
  status: string;
  stopCode: string | null;
  version: number;
  summary: string;
  hasHook: boolean;
  sourceText: string | null;
  createdAt: Date;
  recent: Array<{ outcome: string; resultCode: string | null; firedAt: Date }>;
};

/** Active members, by name, for drafting and describing rules. */
export async function listRuleMembers(
  database: AppDatabase,
  context: TenantContext,
): Promise<Member[]> {
  assertAdmin(context);
  return withTenantTx(database, context, (tx) =>
    tx
      .select({ membershipId: memberships.id, name: users.name, email: users.email })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(memberships.status, 'active'))
      .orderBy(asc(users.name))
      .limit(500),
  ).then((rows) =>
    rows.map((row) => ({
      membershipId: row.membershipId,
      name: row.name ?? '',
      ...(row.email ? { email: row.email } : {}),
    })),
  );
}

/** The company's rules, newest first, each with what it did last. */
export async function listRules(
  database: AppDatabase,
  context: TenantContext,
): Promise<RuleView[]> {
  assertAdmin(context);
  const members = await listRuleMembers(database, context);
  const nameOf = (id: string) => members.find((m) => m.membershipId === id)?.name ?? 'someone';
  return withTenantTx(database, context, async (tx) => {
    const rules = await tx
      .select()
      .from(automationRules)
      .orderBy(desc(automationRules.createdAt))
      .limit(MAX_RULES);
    const views: RuleView[] = [];
    for (const rule of rules) {
      const definition = parseRuleDefinition(rule.definition);
      const recent = await tx
        .select({
          outcome: automationFirings.outcome,
          resultCode: automationFirings.resultCode,
          firedAt: automationFirings.firedAt,
        })
        .from(automationFirings)
        .where(eq(automationFirings.ruleId, rule.id))
        .orderBy(desc(automationFirings.firedAt))
        .limit(5);
      views.push({
        id: rule.id,
        name: rule.name,
        status: rule.status,
        stopCode: rule.stopCode,
        version: rule.version,
        summary: definition ? describeRule(definition, nameOf) : 'This rule can no longer be read.',
        hasHook: rule.hookTokenSha256 !== null,
        sourceText: rule.sourceText,
        createdAt: rule.createdAt,
        recent,
      });
    }
    return views;
  });
}

/** A plain sentence read into a draft, for the person to check. Nothing is saved. */
export async function draftRule(
  database: AppDatabase,
  context: TenantContext,
  text: string,
): Promise<DraftResult> {
  assertAdmin(context);
  return draftRuleFromWords(text, await listRuleMembers(database, context));
}

/**
 * Saves a rule. A webhook rule gets its own web address, whose secret is returned once and kept only as
 * its SHA-256. Every person a rule names must be an active member now.
 */
export async function createRule(
  database: AppDatabase,
  context: TenantContext,
  raw: { name: unknown; definition: unknown; sourceText?: unknown },
  options: { startPaused?: boolean } = {},
): Promise<{ id: string; hookToken: string | null }> {
  assertAdmin(context);
  const name = ruleName.safeParse(raw.name);
  const definition = parseRuleDefinition(raw.definition);
  const source =
    typeof raw.sourceText === 'string' && raw.sourceText.trim()
      ? raw.sourceText.trim().slice(0, 300)
      : null;
  if (!name.success || !definition) throw new AppError('INVALID_INPUT');
  const hookToken =
    definition.trigger.kind === 'webhook' ? randomBytes(32).toString('base64url') : null;
  return withTenantTx(database, context, async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`automation_rules:${context.organizationId}`},0))`,
    );
    const [{ n } = { n: 0 }] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(automationRules);
    if (n >= MAX_RULES) throw new AppError('TOO_MANY_RULES');
    await assertNamedMembers(tx, definition);
    const [row] = await tx
      .insert(automationRules)
      .values({
        organizationId: context.organizationId,
        name: name.data,
        createdByMembershipId: context.membershipId,
        definition,
        sourceText: source,
        hookTokenSha256: hookToken ? createHash('sha256').update(hookToken).digest('hex') : null,
      })
      .returning({ id: automationRules.id });
    // A rule someone else wrote, such as a template's, waits for a person to turn it on.
    if (options.startPaused)
      await tx
        .update(automationRules)
        .set({ status: 'paused', stopCode: 'NOT_STARTED', version: 2, updatedAt: new Date() })
        .where(eq(automationRules.id, row!.id));
    return { id: row!.id, hookToken };
  });
}

async function assertNamedMembers(
  tx: Parameters<Parameters<typeof withTenantTx>[2]>[0],
  definition: RuleDefinition,
) {
  const named = new Set<string>();
  for (const action of definition.actions) {
    if (action.kind === 'reassign') named.add(action.membershipId);
    if (action.kind === 'alert' && action.to === 'member') named.add(action.membershipId);
  }
  for (const id of named) {
    const [member] = await tx
      .select({ id: memberships.id })
      .from(memberships)
      .where(and(eq(memberships.id, id), eq(memberships.status, 'active')));
    if (!member) throw new AppError('INVALID_INPUT');
  }
}

/** Pauses a rule, or starts it again. The version stops two people's changes crossing. */
export async function setRuleActive(
  database: AppDatabase,
  context: TenantContext,
  input: { id: string; version: number; active: boolean },
): Promise<void> {
  assertAdmin(context);
  if (!Number.isSafeInteger(input.version)) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const updated = await tx
      .update(automationRules)
      .set({
        status: input.active ? 'active' : 'paused',
        stopCode: null,
        version: input.version + 1,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(automationRules.id, canonicalId(input.id)),
          eq(automationRules.version, input.version),
        ),
      )
      .returning({ id: automationRules.id });
    if (updated.length === 0) throw new AppError('VERSION_CONFLICT');
  });
}

/** Removes a rule, with what it did and anything still waiting for it. */
export async function removeRule(
  database: AppDatabase,
  context: TenantContext,
  id: string,
): Promise<void> {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const removed = await tx
      .delete(automationRules)
      .where(eq(automationRules.id, canonicalId(id)))
      .returning({ id: automationRules.id });
    if (removed.length === 0) throw new AppError('NOT_FOUND');
  });
}

export type HookCall = { title?: string; sender?: string; detail?: Record<string, unknown> };

const hookBody = z
  .object({
    title: z.string().trim().max(200).optional(),
    from: z.string().trim().max(320).optional(),
  })
  .passthrough();

/**
 * A call to a rule's web address. It is recorded, believed only as text, and acted on later by the
 * platform worker as the rule's person. Answers false when no active rule has that secret, or the rule has
 * too much waiting, or the company takes nothing in; the caller is told the same either way. `lock` throws
 * while the company is being restored, so a caller can be asked to try again and no call is lost.
 */
export async function recordRuleHookCall(
  database: AppDatabase,
  token: string,
  body: unknown,
  lock: RestoreLock,
): Promise<boolean> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const parsed = hookBody.safeParse(body ?? {});
  const call = parsed.success ? parsed.data : {};
  const detail: Record<string, string> = {};
  for (const [key, value] of Object.entries(call).slice(0, 20)) {
    if (key === 'title' || key === 'from') continue;
    if (
      /^[a-z_][a-z0-9_]{0,40}$/i.test(key) &&
      ['string', 'number', 'boolean'].includes(typeof value)
    )
      detail[key] = String(value)
        .replace(/\p{Cc}/gu, ' ')
        .slice(0, 200);
  }
  const sha = createHash('sha256').update(token).digest('hex');
  const find = () => withRuleHookTx(database, sha, async (_tx, scope) => scope.organizationId);
  if (!(await passesRestoreLock(find, lock))) return false;
  try {
    const result = await withRuleHookTx(database, sha, async (tx, scope) => {
      await tx.insert(automationEvents).values({
        organizationId: scope.organizationId,
        kind: 'webhook',
        ruleId: scope.ruleId,
        title: call.title?.replace(/\p{Cc}/gu, ' ') || null,
        sender: call.from?.replace(/\p{Cc}/gu, ' ') || null,
        detail,
      });
      return true;
    });
    return result === true;
  } catch {
    // Too much waiting for this rule is refused by the database. The caller learns nothing more.
    return false;
  }
}
