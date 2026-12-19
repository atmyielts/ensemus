// ADR-074. The limits a company sets for its assistants, kept in `governance.policy_bundles`. Publishing and
// handing work on have always read that table, and this is the only thing that writes it. Only an owner, in
// their own session with a fresh second factor: the database refuses everyone else as well (0932).
import {
  memberships,
  policyBundles,
  users,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { canonicalJson } from '@ensemus/domain/approval';
import { canProduct } from '@ensemus/domain/product-policy';
import {
  companyLimitsAreValid,
  companyLimitsIn,
  withCompanyLimits,
  type CompanyAgentLimits,
} from '@ensemus/policy/agent-spec-lint';
import { and, desc, eq, sql } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import { AppError } from '../errors';
import {
  assertInteractivePrivilege,
  lockInteractivePolicy,
  withPrivilegeTx,
} from '../product/privileged';
import { auditAction } from '../work';

/** With no version written yet, what `NO_POLICY_AGENT_LIMITS` comes to: nothing set, nothing handed on. */
export const NO_COMPANY_LIMITS: CompanyAgentLimits = {
  maxDelegationDepth: 0,
  maxModelTurns: null,
  maxToolCalls: null,
  maxTotalTokens: null,
  maxCostUsd: null,
  timeoutSeconds: null,
};

const HISTORY_SHOWN = 20;

export type AssistantLimitsVersion = {
  version: number;
  active: boolean;
  /** Null when this version cannot be read. No assistant can be published while it is in force. */
  limits: CompanyAgentLimits | null;
  createdAt: Date;
  /** Null once that person is gone. */
  createdBy: string | null;
};

export type AssistantLimitsView = {
  /** 0 until a first version is written. */
  latestVersion: number;
  /** The version in force, or null when none is. */
  version: number | null;
  limits: CompanyAgentLimits | null;
  history: readonly AssistantLimitsVersion[];
};

/** Read again in the transaction, and held: the role in the context is from when the request began. */
async function assertOwner(tx: Tx, context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  const [person] = await tx
    .select({ role: memberships.role })
    .from(memberships)
    .where(
      and(
        eq(memberships.organizationId, context.organizationId),
        eq(memberships.id, context.membershipId),
        eq(memberships.userId, context.userId),
        eq(memberships.status, 'active'),
      ),
    )
    .for('share');
  if (!person || !canProduct(person.role, 'security_policy.manage'))
    throw new AppError('FORBIDDEN');
}

export async function getAssistantLimits(
  database: AppDatabase,
  context: TenantContext,
): Promise<AssistantLimitsView> {
  return withPrivilegeTx(database, context, async (tx) => {
    await assertOwner(tx, context);
    const selection = {
      version: policyBundles.version,
      active: policyBundles.active,
      document: policyBundles.document,
      createdAt: policyBundles.createdAt,
      createdBy: users.name,
    };
    const rows = await tx
      .select(selection)
      .from(policyBundles)
      .leftJoin(
        memberships,
        and(
          eq(memberships.organizationId, policyBundles.organizationId),
          eq(memberships.id, policyBundles.createdByMembershipId),
        ),
      )
      .leftJoin(users, eq(users.id, memberships.userId))
      .where(eq(policyBundles.organizationId, context.organizationId))
      .orderBy(desc(policyBundles.version))
      .limit(HISTORY_SHOWN);
    const history = rows.map(({ document, ...row }) => ({
      ...row,
      limits: companyLimitsIn(document),
    }));
    const [active] = await tx
      .select({ version: policyBundles.version, document: policyBundles.document })
      .from(policyBundles)
      .where(
        and(
          eq(policyBundles.organizationId, context.organizationId),
          eq(policyBundles.active, true),
        ),
      );
    return {
      latestVersion: history[0]?.version ?? 0,
      version: active?.version ?? null,
      limits: active ? companyLimitsIn(active.document) : NO_COMPANY_LIMITS,
      history,
    };
  });
}

/**
 * Writes the next version and puts it in force, in one transaction. Nothing is ever edited. Saving what is
 * already in force writes nothing, because every new version makes the checks of unpublished assistants out
 * of date. `expectedVersion` is the latest version the owner was looking at, and 0 when there was none.
 */
export async function setAssistantLimits(
  database: AppDatabase,
  context: TenantContext,
  input: { expectedVersion: number; limits: CompanyAgentLimits },
): Promise<{ version: number; changed: boolean }> {
  if (
    !Number.isSafeInteger(input.expectedVersion) ||
    input.expectedVersion < 0 ||
    !companyLimitsAreValid(input.limits)
  )
    throw new AppError('INVALID_INPUT');
  return withPrivilegeTx(database, context, async (tx) => {
    // Publishing takes this lock too, so no assistant is published half under each version.
    await lockInteractivePolicy(tx, context);
    await assertOwner(tx, context);
    await assertInteractivePrivilege(tx, context, 'security_policy.change');
    const rows = await tx
      .select({
        id: policyBundles.id,
        version: policyBundles.version,
        active: policyBundles.active,
        document: policyBundles.document,
      })
      .from(policyBundles)
      .where(eq(policyBundles.organizationId, context.organizationId))
      .orderBy(desc(policyBundles.version));
    const latest = rows[0]?.version ?? 0;
    if (latest !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');

    const active = rows.find((row) => row.active);
    const document = withCompanyLimits(active?.document, input.limits);
    if (!companyLimitsIn(document)) throw new AppError('INVALID_STATE');
    if (active && canonicalJson(active.document) === canonicalJson(document))
      return { version: active.version, changed: false };

    if (active)
      await tx
        .update(policyBundles)
        .set({ active: false })
        .where(
          and(
            eq(policyBundles.organizationId, context.organizationId),
            eq(policyBundles.id, active.id),
          ),
        );
    const [written] = await tx
      .insert(policyBundles)
      .values({
        organizationId: context.organizationId,
        version: latest + 1,
        sha256: createHash('sha256').update(canonicalJson(document)).digest('hex'),
        document,
        active: true,
        createdByMembershipId: context.membershipId,
        // The moment of writing and not of the transaction's start, which may have waited for the lock: a
        // run that began in between must count this as a change made after it.
        createdAt: sql`clock_timestamp()`,
      })
      .returning({ id: policyBundles.id, version: policyBundles.version });
    if (!written) throw new AppError('INVALID_STATE');
    await auditAction(
      tx,
      context,
      'assistant_limits.changed',
      `policy_bundle:${written.id}`,
      'POLICY_CHANGED',
    );
    return { version: written.version, changed: true };
  });
}
