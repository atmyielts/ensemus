// Richer approvals (ADR-062): two-person approval and "approve similar for a day". An approval still binds
// one exact action to one named approver (WORK-05); these sit on top of that.
import {
  approvalAllowances,
  approvalCosigns,
  approvalPolicies,
  approvals,
  workUnits,
  TenantAccessDenied,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext, withStandingInstruction } from '@ensemus/database/service';
import { can } from '@ensemus/domain/policy';
import { and, asc, desc, eq, gt, isNull, ne, sql } from 'drizzle-orm';
import { decideApprovalByAllowance, needsSecondPerson } from './approvals';
import { AppError } from './errors';
import { canonicalId } from './ids';
import { visibleTo } from './work';

const TOOL = /^[a-z][a-z0-9_.-]{1,63}$/;

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

export async function getTwoPersonTools(database: AppDatabase, context: TenantContext) {
  assertPerson(context);
  const [policy] = await withTenantTx(database, context, (tx) =>
    tx.select({ tools: approvalPolicies.twoPersonTools }).from(approvalPolicies),
  );
  return policy?.tools ?? [];
}

/** An owner or admin chooses which steps need a second person: tool names, or `outside` for every send. */
export async function setTwoPersonTools(
  database: AppDatabase,
  context: TenantContext,
  tools: string[],
) {
  assertPerson(context);
  if (!can(context.role, 'member.manage')) throw new AppError('FORBIDDEN');
  const clean = [...new Set(tools.map((t) => t.trim()).filter(Boolean))];
  if (clean.length > 50 || clean.some((t) => t !== 'outside' && !TOOL.test(t)))
    throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, (tx) =>
    tx
      .insert(approvalPolicies)
      .values({
        organizationId: context.organizationId,
        twoPersonTools: clean,
        updatedByMembershipId: context.membershipId,
      })
      .onConflictDoUpdate({
        target: approvalPolicies.organizationId,
        set: {
          twoPersonTools: clean,
          updatedByMembershipId: context.membershipId,
          updatedAt: sql`now()`,
        },
      }),
  );
}

export type CosignView = {
  approvalId: string;
  toolName: string;
  workUnitId: string;
  workTitle: string;
  expiresAt: Date;
  cosignedByMe: boolean;
};

/** Pending steps the reader can see, needing a second person, that are not theirs to decide. */
export async function listStepsToCosign(
  database: AppDatabase,
  context: TenantContext,
): Promise<CosignView[]> {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const rows = await tx
      .select({
        approvalId: approvals.id,
        toolName: approvals.toolName,
        workUnitId: approvals.workUnitId,
        workTitle: workUnits.title,
        expiresAt: approvals.expiresAt,
        mine: approvalCosigns.membershipId,
      })
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .leftJoin(
        approvalCosigns,
        and(
          eq(approvalCosigns.approvalId, approvals.id),
          eq(approvalCosigns.membershipId, context.membershipId),
        ),
      )
      .where(
        and(
          eq(approvals.status, 'pending'),
          gt(approvals.expiresAt, sql`now()`),
          ne(approvals.approverMembershipId, context.membershipId),
          visibleTo(context),
        ),
      )
      .orderBy(asc(approvals.expiresAt))
      .limit(100);
    const views: CosignView[] = [];
    for (const row of rows) {
      if (!(await needsSecondPerson(tx, row.toolName))) continue;
      views.push({
        approvalId: row.approvalId,
        toolName: row.toolName,
        workUnitId: row.workUnitId,
        workTitle: row.workTitle,
        expiresAt: row.expiresAt,
        cosignedByMe: row.mine !== null,
      });
    }
    return views;
  });
}

/**
 * The reader agrees, as the second person, to the exact action they were shown (its hash). Only on work they
 * can read, never on an approval that is theirs to decide, and only while it is pending.
 */
export async function cosignApproval(
  database: AppDatabase,
  context: TenantContext,
  input: { approvalId: string; shownHash: string },
) {
  assertPerson(context);
  if (!/^[0-9a-f]{64}$/.test(input.shownHash)) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const [approval] = await tx
      .select()
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .where(and(eq(approvals.id, canonicalId(input.approvalId)), visibleTo(context)));
    if (!approval) throw new AppError('NOT_FOUND');
    if (approval.approvals.approverMembershipId === context.membershipId)
      throw new AppError('FORBIDDEN');
    if (approval.approvals.status !== 'pending') throw new AppError('APPROVAL_NOT_PENDING');
    if (approval.approvals.actionHash !== input.shownHash) throw new AppError('APPROVAL_STALE');
    await tx
      .insert(approvalCosigns)
      .values({
        organizationId: context.organizationId,
        approvalId: approval.approvals.id,
        membershipId: context.membershipId,
        actionHash: input.shownHash,
      })
      .onConflictDoNothing();
  });
}

export type AllowanceView = {
  id: string;
  toolName: string;
  targetRef: string | null;
  uses: number;
  maxUses: number;
  expiresAt: Date;
  endedAt: Date | null;
};

export async function listMyAllowances(
  database: AppDatabase,
  context: TenantContext,
): Promise<AllowanceView[]> {
  assertPerson(context);
  return withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: approvalAllowances.id,
        toolName: approvalAllowances.toolName,
        targetRef: approvalAllowances.targetRef,
        uses: approvalAllowances.uses,
        maxUses: approvalAllowances.maxUses,
        expiresAt: approvalAllowances.expiresAt,
        endedAt: approvalAllowances.endedAt,
      })
      .from(approvalAllowances)
      .where(eq(approvalAllowances.approverMembershipId, context.membershipId))
      .orderBy(desc(approvalAllowances.createdAt))
      .limit(20),
  );
}

/**
 * After approving a step, its approver may approve steps like it for a day: the same tool, the same target
 * (the same connection), at most 20 more, never on a step that needs a second person.
 */
export async function allowSimilarForADay(
  database: AppDatabase,
  context: TenantContext,
  approvalId: string,
) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const [approval] = await tx
      .select()
      .from(approvals)
      .where(
        and(
          eq(approvals.id, canonicalId(approvalId)),
          eq(approvals.approverMembershipId, context.membershipId),
          eq(approvals.status, 'approved'),
        ),
      );
    if (!approval) throw new AppError('NOT_FOUND');
    if (await needsSecondPerson(tx, approval.toolName))
      throw new AppError('SECOND_PERSON_REQUIRED');
    const [row] = await tx
      .insert(approvalAllowances)
      .values({
        organizationId: context.organizationId,
        approverMembershipId: context.membershipId,
        toolName: approval.toolName,
        targetRef: approval.targetRef,
        fromApprovalId: approval.id,
        expiresAt: new Date(Date.now() + 86_400_000 - 1000),
      })
      .returning({ id: approvalAllowances.id });
    return { id: row!.id };
  });
}

export async function endAllowance(database: AppDatabase, context: TenantContext, id: string) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const done = await tx
      .update(approvalAllowances)
      .set({ endedAt: new Date() })
      .where(
        and(
          eq(approvalAllowances.id, canonicalId(id)),
          eq(approvalAllowances.approverMembershipId, context.membershipId),
          isNull(approvalAllowances.endedAt),
        ),
      )
      .returning({ id: approvalAllowances.id });
    if (done.length === 0) throw new AppError('NOT_FOUND');
  });
}

/** The platform worker's half: each live allowance approves the pending steps that match it. */
export async function runApprovalAllowances(
  database: AppDatabase,
  service: TenantContext,
  _now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const live = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(approvalAllowances)
      .where(
        and(
          isNull(approvalAllowances.endedAt),
          gt(approvalAllowances.expiresAt, sql`now()`),
          sql`${approvalAllowances.uses} < ${approvalAllowances.maxUses}`,
        ),
      ),
  );
  let decided = 0;
  for (const allowance of live) {
    let person: TenantContext;
    try {
      person = await createDelegatedContext(
        database,
        service.organizationId,
        allowance.approverMembershipId,
      );
    } catch (error) {
      if (error instanceof TenantAccessDenied) continue;
      throw error;
    }
    const waiting = await withTenantTx(database, service, (tx) =>
      tx
        .select({ id: approvals.id, workUnitId: approvals.workUnitId })
        .from(approvals)
        .where(
          and(
            eq(approvals.status, 'pending'),
            eq(approvals.approverMembershipId, allowance.approverMembershipId),
            eq(approvals.toolName, allowance.toolName),
            allowance.targetRef === null
              ? isNull(approvals.targetRef)
              : eq(approvals.targetRef, allowance.targetRef),
            gt(approvals.expiresAt, sql`now()`),
          ),
        )
        .orderBy(asc(approvals.createdAt))
        .limit(allowance.maxUses - allowance.uses),
    );
    const acting = withStandingInstruction(person, { kind: 'allowance', ref: allowance.id });
    for (const { id, workUnitId } of waiting) {
      try {
        // Named first: the worker may then read this one piece of work as the approver (0914).
        await withTenantTx(database, service, (tx) =>
          tx
            .update(approvalAllowances)
            .set({ applyingWorkUnitId: workUnitId })
            .where(
              and(eq(approvalAllowances.id, allowance.id), isNull(approvalAllowances.endedAt)),
            ),
        );
        await decideApprovalByAllowance(database, acting, {
          approvalId: id,
          allowanceId: allowance.id,
        });
        decided += 1;
      } catch {
        // Refused by a check (stale, a second person needed, used up): it waits for its person.
      }
    }
  }
  return decided;
}

/** Steps the reader approved in the last day, so they can approve ones like them for a day. */
export async function listMyRecentApprovals(database: AppDatabase, context: TenantContext) {
  assertPerson(context);
  return withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: approvals.id,
        toolName: approvals.toolName,
        workTitle: workUnits.title,
        decidedAt: approvals.decidedAt,
      })
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .where(
        and(
          eq(approvals.approverMembershipId, context.membershipId),
          eq(approvals.status, 'approved'),
          gt(approvals.decidedAt, sql`now() - interval '1 day'`),
        ),
      )
      .orderBy(desc(approvals.decidedAt))
      .limit(20),
  );
}
