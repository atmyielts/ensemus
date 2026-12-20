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
  type Tx,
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
import { canonicalId, idSchema } from './ids';
import { passesRestoreLock, type RestoreLock } from './public-doors';
import { auditAction } from './work';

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
  /** It can still be read, so its form can be filled in. */
  canCopy: boolean;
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
        canCopy: definition !== null,
        sourceText: rule.sourceText,
        createdAt: rule.createdAt,
        recent,
      });
    }
    return views;
  });
}

export type RuleDetail = {
  id: string;
  name: string;
  status: string;
  version: number;
  definition: RuleDefinition;
};

/** One rule as it was saved, for "Copy and change". One that can no longer be read cannot be copied. */
export async function getRule(
  database: AppDatabase,
  context: TenantContext,
  id: string,
): Promise<RuleDetail> {
  assertAdmin(context);
  if (!idSchema.safeParse(id).success) throw new AppError('NOT_FOUND');
  return withTenantTx(database, context, async (tx) => {
    const [rule] = await tx
      .select({
        id: automationRules.id,
        name: automationRules.name,
        status: automationRules.status,
        version: automationRules.version,
        definition: automationRules.definition,
      })
      .from(automationRules)
      .where(eq(automationRules.id, canonicalId(id)));
    const definition = rule && parseRuleDefinition(rule.definition);
    if (!rule || !definition) throw new AppError('NOT_FOUND');
    return { ...rule, definition };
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
  const rule = readRule(context, raw);
  const hook = rule.definition.trigger.kind === 'webhook' ? newHook() : null;
  return withTenantTx(database, context, async (tx) => {
    await lockRules(tx, context);
    const id = await insertRule(tx, context, rule, hook?.sha256 ?? null);
    // A rule someone else wrote, such as a template's, waits for a person to turn it on.
    if (options.startPaused)
      await tx
        .update(automationRules)
        .set({ status: 'paused', stopCode: 'NOT_STARTED', version: 2, updatedAt: new Date() })
        .where(eq(automationRules.id, id));
    return { id, hookToken: hook?.token ?? null };
  });
}

/**
 * "Copy and change": saves a new rule and removes the old one in one transaction, so there is never a moment
 * with neither and never one with both (ADR-072). It needs what saving one needs, and the new rule acts as
 * whoever saves it. A rule that keeps being set off by its web address keeps the address, so whatever calls
 * it goes on working; a rule that starts to be gets a new one, returned once. What the old rule did comes
 * along, so the new one never acts again for a due date or an event already handled.
 */
export async function replaceRule(
  database: AppDatabase,
  context: TenantContext,
  raw: { id: string; version: number; name: unknown; definition: unknown; sourceText?: unknown },
): Promise<{ id: string; hookToken: string | null }> {
  const rule = readRule(context, raw);
  if (!Number.isSafeInteger(raw.version)) throw new AppError('INVALID_INPUT');
  if (!idSchema.safeParse(raw.id).success) throw new AppError('NOT_FOUND');
  return withTenantTx(database, context, async (tx) => {
    await lockRules(tx, context);
    const mine = eq(automationRules.id, canonicalId(raw.id));
    const [old] = await tx
      .select({
        version: automationRules.version,
        hookTokenSha256: automationRules.hookTokenSha256,
      })
      .from(automationRules)
      .where(mine)
      .for('update');
    if (!old) throw new AppError('NOT_FOUND');
    if (old.version !== raw.version) throw new AppError('VERSION_CONFLICT');
    const byAddress = rule.definition.trigger.kind === 'webhook';
    const hook = byAddress && !old.hookTokenSha256 ? newHook() : null;
    const done = await settledFirings(tx, canonicalId(raw.id));
    // Removed first: two rules can never hold one address, and it does not count towards the limit.
    await tx.delete(automationRules).where(mine);
    await auditAction(
      tx,
      context,
      'automation_rule.removed',
      `automation_rule:${canonicalId(raw.id)}`,
      'REPLACED',
    );
    const id = await insertRule(
      tx,
      context,
      rule,
      byAddress ? (hook?.sha256 ?? old.hookTokenSha256) : null,
    );
    await keepFirings(tx, context, id, done);
    await auditAction(tx, context, 'automation_rule.created', `automation_rule:${id}`, 'REPLACED');
    return { id, hookToken: hook?.token ?? null };
  });
}

/**
 * Everything a rule has done, as text the database reads back without losing a microsecond. One the worker
 * was still doing is kept as refused: it may have acted already, and must not act twice. The caller holds the
 * rule's row, which waited for a claim being written and keeps the next one out.
 */
async function settledFirings(tx: Tx, ruleId: string): Promise<string | null> {
  const [row] = await tx
    .select({
      all: sql<string | null>`jsonb_agg(jsonb_build_object(
        'fire_key', ${automationFirings.fireKey},
        'work_unit_id', ${automationFirings.workUnitId},
        'outcome', case when ${automationFirings.outcome} = 'claimed' then 'refused' else ${automationFirings.outcome} end,
        'result_code', case when ${automationFirings.outcome} = 'claimed' then 'REPLACED' else ${automationFirings.resultCode} end,
        'fired_at', ${automationFirings.firedAt},
        'settled_at', coalesce(${automationFirings.settledAt}, clock_timestamp())))::text`,
    })
    .from(automationFirings)
    .where(eq(automationFirings.ruleId, ruleId));
  return row?.all ?? null;
}

/** Writes them for the rule just made in this transaction, the only rule the database allows it for (0930). */
async function keepFirings(tx: Tx, context: TenantContext, ruleId: string, done: string | null) {
  if (done === null) return;
  await tx.execute(sql`insert into work.automation_firings
      (organization_id, rule_id, fire_key, work_unit_id, outcome, result_code, fired_at, settled_at)
    select ${context.organizationId}::uuid, ${ruleId}::uuid, f.fire_key, f.work_unit_id, f.outcome,
      f.result_code, f.fired_at, f.settled_at
    from jsonb_to_recordset(${done}::jsonb) as f(fire_key text, work_unit_id uuid, outcome text,
      result_code text, fired_at timestamptz, settled_at timestamptz)`);
}

type CheckedRule = { name: string; definition: RuleDefinition; sourceText: string | null };

/** What anyone saving a rule must pass, whether it is new or takes another's place. */
function readRule(
  context: TenantContext,
  raw: { name: unknown; definition: unknown; sourceText?: unknown },
): CheckedRule {
  assertAdmin(context);
  const name = ruleName.safeParse(raw.name);
  const definition = parseRuleDefinition(raw.definition);
  if (!name.success || !definition) throw new AppError('INVALID_INPUT');
  const sourceText =
    typeof raw.sourceText === 'string' && raw.sourceText.trim()
      ? raw.sourceText.trim().slice(0, 300)
      : null;
  return { name: name.data, definition, sourceText };
}

function newHook() {
  const token = randomBytes(32).toString('base64url');
  return { token, sha256: createHash('sha256').update(token).digest('hex') };
}

/** One company's saves queue here, so the count cannot be passed by sending several at once. */
async function lockRules(tx: Tx, context: TenantContext) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`automation_rules:${context.organizationId}`},0))`,
  );
}

async function insertRule(
  tx: Tx,
  context: TenantContext,
  rule: CheckedRule,
  hookTokenSha256: string | null,
): Promise<string> {
  const [{ n } = { n: 0 }] = await tx
    .select({ n: sql<number>`count(*)::int` })
    .from(automationRules);
  if (n >= MAX_RULES) throw new AppError('TOO_MANY_RULES');
  await assertNamedMembers(tx, rule.definition);
  const [row] = await tx
    .insert(automationRules)
    .values({
      organizationId: context.organizationId,
      createdByMembershipId: context.membershipId,
      ...rule,
      hookTokenSha256,
    })
    .returning({ id: automationRules.id });
  return row!.id;
}

async function assertNamedMembers(tx: Tx, definition: RuleDefinition) {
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
