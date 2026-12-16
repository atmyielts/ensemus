// Owned by the studio slice (AGENT-08). See docs/06-delivery/m7-slices.md and ADR-031 D6.
import { createHash } from 'node:crypto';
import {
  agentVersions,
  agentDefinitions,
  memberships,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import {
  agentDrafts,
  processDrafts,
  publishReviews,
  simulationInputs,
  simulationRuns,
} from '@ensemus/database/product';
import { decidePublishReviewSchema, requestPublishReviewSchema } from '@ensemus/contracts/studio';
import { agentDraftAnswersSchema } from '@ensemus/contracts/studio';
import { processSpecSchema } from '@ensemus/contracts/studio';
import { agentSpecV1Schema, signedEvaluationReportSchema } from '@ensemus/contracts/ai';
import {
  assessDraft,
  compileBoundSpec,
  type AgentDraftAnswers,
  type RiskFinding,
} from '@ensemus/domain/agent-draft';
import { manifestsOf } from '@ensemus/domain/ai-tools';
import { canonicalJson } from '@ensemus/domain/approval';
import { canProduct, canReadRecord } from '@ensemus/domain/product-policy';
import type { ProcessGraph, ProcessSpec } from '@ensemus/domain/process-spec';
import {
  AGENT_DRAFT_PUBLISHED,
  AGENT_DRAFT_SUBMITTED,
  AGGREGATE_PUBLISH_REVIEW,
  NOTIFY_PUBLISH_REVIEW_DECIDED,
  NOTIFY_PUBLISH_REVIEW_REQUESTED,
  PROCESS_SPEC_PUBLISHED,
  PUBLISH_REVIEW_DECIDED,
  publishReviewTargetRef,
} from '@ensemus/domain/product-events';
import { requiredAgentScenarioKey, type SimulationReport } from '@ensemus/domain/simulation';
import { and, desc, eq, sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { AGENT_EVALUATION_REQUESTED, AGGREGATE_AGENT_EVALUATION } from '@ensemus/domain/ai-events';
import {
  isEvaluationLive,
  readLatestEvaluationInTx,
  type AgentEvaluationView,
} from '../ai/agent-evaluations';
import { AppError, pgCode } from '../errors';
import { emit } from '../events';
import { canonicalId } from '../ids';
import { peopleWhoCan, settleDecisionNotices } from '../decision-notices';
import { auditAction, notify } from '../work';
import type { ProductPorts } from './ports';
import { assertRecentMfa, type SessionProof } from './privileged';
import { publishProcessSpecInTx } from './process-specs';
import { compileCurrentProcess } from './simulations';
import { studioPerson, withStudioTx as withTenantTx } from './studio-authority';

type Row = typeof publishReviews.$inferSelect;
type Kind = 'agent_draft' | 'process_draft';
const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');
const view = (row: Row): PublishReviewView => ({
  id: row.id,
  subjectId: row.subjectId,
  subjectSha256: row.subjectSha256,
  subjectName: row.subjectName,
  simulationRunId: row.simulationRunId,
  requestedByMembershipId: row.requestedByMembershipId,
  reviewerMembershipId: row.reviewerMembershipId,
  decisionReason: row.decisionReason,
  publishedRef: row.publishedRef,
  version: row.version,
  createdAt: row.createdAt,
  subjectKind: row.subjectKind as Kind,
  status: row.status as PublishReviewView['status'],
  riskLevel: row.riskLevel as PublishReviewView['riskLevel'],
  riskSummary: row.riskSummary as RiskFinding[],
});

async function subject(tx: Tx, context: TenantContext, kind: Kind, id: string) {
  const canonical = canonicalId(id);
  if (kind === 'agent_draft') {
    const [row] = await tx
      .select()
      .from(agentDrafts)
      .where(eq(agentDrafts.id, canonical))
      .for('update');
    if (!row) throw new AppError('NOT_FOUND');
    if (
      row.status === 'archived' ||
      !row.compiledSpecCanonical ||
      !row.specSha256 ||
      !row.compilePolicyVersion ||
      sha256(row.compiledSpecCanonical) !== row.specSha256
    )
      throw new AppError('DRAFT_INVALID');
    const parsedSpec = agentSpecV1Schema.safeParse(JSON.parse(row.compiledSpecCanonical));
    const parsedAnswers = agentDraftAnswersSchema.safeParse(row.answers);
    if (
      !parsedAnswers.success ||
      parsedAnswers.data.ownerMembershipId !== row.ownerMembershipId ||
      !parsedSpec.success ||
      compileBoundSpec(
        row.answers as AgentDraftAnswers,
        { name: parsedSpec.data.id, version: parsedSpec.data.version },
        sha256,
      ).specSha256 !== row.specSha256
    )
      throw new AppError('DRAFT_INVALID');
    const risk = assessDraft(
      row.answers as AgentDraftAnswers,
      // By name, so a reviewed tool that changes something counts as the risk it is.
      manifestsOf((row.answers as AgentDraftAnswers).toolIds),
      { maxTurns: 100, maxToolCalls: 500, timeoutSeconds: 86400 },
      sha256,
    );
    return {
      kind,
      row,
      spec: parsedSpec.data as Record<string, unknown>,
      hash: row.specSha256,
      policyVersion: row.compilePolicyVersion,
      risk: risk.risk,
      riskLevel: risk.riskLevel,
    };
  }
  const [row] = await tx
    .select()
    .from(processDrafts)
    .where(eq(processDrafts.id, canonical))
    .for('update');
  if (!row || !canReadRecord(row, context)) throw new AppError('NOT_FOUND');
  if (row.status === 'archived' || !row.specSha256) throw new AppError('GRAPH_INVALID');
  const compiled = await compileCurrentProcess(
    tx,
    row.graph as ProcessGraph,
    row.classification as ProcessSpec['classification'],
  );
  if (compiled.hash !== row.specSha256) throw new AppError('SIMULATION_STALE');
  const risk: RiskFinding[] = compiled.spec.steps.flatMap<RiskFinding>((step) =>
    step.kind === 'external_action'
      ? [{ code: 'WRITES_OUTSIDE' as const, subject: step.toolId ?? step.key }]
      : step.kind === 'agent_task'
        ? [{ code: 'DELEGATES' as const, subject: step.key }]
        : [],
  );
  if (['confidential', 'restricted'].includes(row.classification))
    risk.push({ code: 'READS_CONFIDENTIAL', subject: row.classification });
  return {
    kind,
    row,
    spec: compiled.spec as unknown as Record<string, unknown>,
    hash: compiled.hash,
    policyVersion: 'process-v1',
    risk,
    riskLevel: risk.length ? ('elevated' as const) : ('standard' as const),
  };
}

function pastedReport(raw: unknown) {
  const parsed = signedEvaluationReportSchema.safeParse(raw);
  if (!parsed.success) throw new AppError('AGENT_EVALUATION_UNVERIFIED');
  return parsed.data;
}

async function lockedReview(tx: Tx, context: TenantContext, id: string) {
  const canonical = canonicalId(id);
  // Metadata first, then the draft lock, then review: saves/cancellation take that same lock order.
  const [header] = await tx
    .select({ subjectKind: publishReviews.subjectKind, subjectId: publishReviews.subjectId })
    .from(publishReviews)
    .where(eq(publishReviews.id, canonical));
  if (!header) throw new AppError('NOT_FOUND');
  const current = await subject(tx, context, header.subjectKind as Kind, header.subjectId);
  const [review] = await tx
    .select()
    .from(publishReviews)
    .where(eq(publishReviews.id, canonical))
    .for('update');
  if (!review) throw new AppError('NOT_FOUND');
  if (
    review.subjectOwnerMembershipId !== current.row.ownerMembershipId ||
    review.subjectName !== current.row.name
  )
    throw new AppError('SIMULATION_STALE');
  return { review, current };
}

async function passedSimulation(tx: Tx, id: string, current: Awaited<ReturnType<typeof subject>>) {
  const [run] = await tx
    .select()
    .from(simulationRuns)
    .where(eq(simulationRuns.id, canonicalId(id)))
    .for('share');
  if (!run) throw new AppError('NOT_FOUND');
  if (
    run.subjectId !== current.row.id ||
    run.subjectKind !== current.kind ||
    run.subjectSha256 !== current.hash
  )
    throw new AppError('SIMULATION_STALE');
  const [snapshot] = await tx
    .select()
    .from(simulationInputs)
    .where(eq(simulationInputs.simulationRunId, run.id));
  const report = run.report as SimulationReport | null;
  if (
    run.status !== 'passed' ||
    !snapshot ||
    snapshot.specCanonical !== canonicalJson(current.spec) ||
    snapshot.policyVersion !== current.policyVersion ||
    !report ||
    report.outcome !== 'passed' ||
    report.subjectSha256 !== current.hash ||
    !run.reportSha256 ||
    sha256(canonicalJson(report)) !== run.reportSha256 ||
    run.scenarioKey !==
      (current.kind === 'agent_draft' ? requiredAgentScenarioKey(current.spec) : 'standard.process')
  )
    throw new AppError('SIMULATION_REQUIRED');
  return { run, snapshot, report };
}

async function currentReviewer(tx: Tx, id: string) {
  const [person] = await tx
    .select({ id: memberships.id, role: memberships.role })
    .from(memberships)
    .where(and(eq(memberships.id, canonicalId(id)), eq(memberships.status, 'active')))
    .for('share');
  if (!person || !canProduct(person.role, 'studio.review')) throw new AppError('NOT_FOUND');
  return person.id;
}

export type PublishReviewView = {
  id: string;
  subjectKind: 'agent_draft' | 'process_draft';
  subjectId: string;
  subjectSha256: string;
  subjectName: string | null;
  simulationRunId: string;
  riskLevel: 'standard' | 'elevated';
  riskSummary: readonly RiskFinding[];
  requestedByMembershipId: string;
  reviewerMembershipId: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'published';
  decisionReason: string | null;
  publishedRef: string | null;
  version: number;
  createdAt: Date;
};

/**
 * Needs `studio.author`. Refuses without a passed simulation of the current hash (SIMULATION_REQUIRED or
 * SIMULATION_STALE). Standard risk may name no reviewer, and the author can then decide it themselves.
 */
export async function requestPublishReview(
  database: AppDatabase,
  context: TenantContext,
  input: {
    subjectKind: 'agent_draft' | 'process_draft';
    subjectId: string;
    simulationRunId: string;
    reviewerMembershipId?: string;
  },
): Promise<PublishReviewView> {
  const parsed = requestPublishReviewSchema.safeParse({
    subject_kind: input.subjectKind,
    subject_id: input.subjectId,
    simulation_run_id: input.simulationRunId,
    ...(input.reviewerMembershipId ? { reviewer_membership_id: input.reviewerMembershipId } : {}),
  });
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  try {
    return await withTenantTx(database, context, async (tx) => {
      const actor = await studioPerson(tx, context),
        current = await subject(tx, actor, input.subjectKind, input.subjectId);
      await passedSimulation(tx, input.simulationRunId, current);
      const reviewer = input.reviewerMembershipId
        ? await currentReviewer(tx, input.reviewerMembershipId)
        : null;
      if (current.riskLevel === 'elevated' && reviewer === actor.membershipId)
        throw new AppError('REVIEW_SELF_DECISION');
      const [row] = await tx
        .insert(publishReviews)
        .values({
          organizationId: actor.organizationId,
          subjectKind: current.kind,
          subjectId: current.row.id,
          subjectSha256: current.hash,
          subjectOwnerMembershipId: current.row.ownerMembershipId,
          subjectName: current.row.name,
          simulationRunId: canonicalId(input.simulationRunId),
          riskLevel: current.riskLevel,
          riskSummary: current.risk,
          requestedByMembershipId: actor.membershipId,
          reviewerMembershipId: reviewer,
        })
        .returning();
      if (!row) throw new AppError('INVALID_STATE');
      const table = current.kind === 'agent_draft' ? agentDrafts : processDrafts;
      await tx
        .update(table)
        .set({ status: 'in_review', version: current.row.version + 1, updatedAt: new Date() })
        .where(eq(table.id, current.row.id));
      await auditAction(tx, actor, 'publish_review.requested', `publish_review:${row.id}`);
      await notify(
        tx,
        actor,
        // With nobody named, anyone who may review can take it, so each of them hears. A restricted
        // workflow is its owner's alone, and nobody else is told that it exists.
        reviewer
          ? [reviewer]
          : 'classification' in current.row && current.row.classification === 'restricted'
            ? [current.row.ownerMembershipId]
            : await peopleWhoCan(tx, (role) => canProduct(role, 'studio.review')),
        NOTIFY_PUBLISH_REVIEW_REQUESTED,
        publishReviewTargetRef(row.id),
      );
      await emit(tx, actor, {
        eventType: AGENT_DRAFT_SUBMITTED,
        aggregateType: AGGREGATE_PUBLISH_REVIEW,
        aggregateId: row.id,
        aggregateVersion: 1,
        classification: 'internal',
        payload: { subject_kind: current.kind, subject_id: current.row.id },
      });
      return view(row);
    });
  } catch (error) {
    if (pgCode(error) === '23505') throw new AppError('REVIEW_ALREADY_OPEN');
    throw error;
  }
}

export async function listPublishReviews(
  database: AppDatabase,
  context: TenantContext,
  input: { status?: PublishReviewView['status']; subjectKind?: Kind; subjectId?: string } = {},
): Promise<readonly PublishReviewView[]> {
  if (
    input.status &&
    !['pending', 'approved', 'rejected', 'cancelled', 'published'].includes(input.status)
  )
    throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    await studioPerson(tx, context);
    return (
      await tx
        .select()
        .from(publishReviews)
        .where(
          and(
            input.status ? eq(publishReviews.status, input.status) : undefined,
            input.subjectKind ? eq(publishReviews.subjectKind, input.subjectKind) : undefined,
            input.subjectId
              ? eq(publishReviews.subjectId, canonicalId(input.subjectId))
              : undefined,
          ),
        )
        .orderBy(desc(publishReviews.createdAt), desc(publishReviews.id))
        .limit(200)
    ).map(view);
  });
}

export async function getPublishReview(
  database: AppDatabase,
  context: TenantContext,
  reviewId: string,
): Promise<PublishReviewView> {
  return withTenantTx(database, context, async (tx) => {
    await studioPerson(tx, context);
    const [row] = await tx
      .select()
      .from(publishReviews)
      .where(eq(publishReviews.id, canonicalId(reviewId)));
    if (!row) throw new AppError('NOT_FOUND');
    return view(row);
  });
}

/** Conservative closure: no publication, no new authority and no new MFA obstacle. */
export async function cancelPublishReview(
  database: AppDatabase,
  context: TenantContext,
  input: { reviewId: string; expectedVersion: number },
): Promise<PublishReviewView> {
  if (!Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1)
    throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const actor = await studioPerson(tx, context),
      id = canonicalId(input.reviewId);
    const [header] = await tx
      .select({ kind: publishReviews.subjectKind, subjectId: publishReviews.subjectId })
      .from(publishReviews)
      .where(eq(publishReviews.id, id));
    if (!header) throw new AppError('NOT_FOUND');
    const table = header.kind === 'agent_draft' ? agentDrafts : processDrafts;
    const [draft] = await tx
      .select({ id: table.id, status: table.status, version: table.version })
      .from(table)
      .where(eq(table.id, header.subjectId))
      .for('update');
    if (!draft) throw new AppError('NOT_FOUND');
    const [row] = await tx
      .select()
      .from(publishReviews)
      .where(eq(publishReviews.id, id))
      .for('update');
    if (!row) throw new AppError('NOT_FOUND');
    if (row.status === 'cancelled') return view(row);
    if (row.version !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');
    if (!['pending', 'approved'].includes(row.status)) throw new AppError('INVALID_STATE');
    const [saved] = await tx
      .update(publishReviews)
      .set({ status: 'cancelled', version: row.version + 1, updatedAt: new Date() })
      .where(eq(publishReviews.id, id))
      .returning();
    if (!saved) throw new AppError('NOT_FOUND');
    const [other] = await tx
      .select({ id: publishReviews.id })
      .from(publishReviews)
      .where(
        and(
          eq(publishReviews.subjectId, row.subjectId),
          eq(publishReviews.subjectKind, row.subjectKind),
          sql`${publishReviews.status} in ('pending','approved')`,
        ),
      )
      .limit(1);
    if (!other && draft.status === 'in_review')
      await tx
        .update(table)
        .set({ status: 'editing', version: draft.version + 1, updatedAt: new Date() })
        .where(eq(table.id, draft.id));
    await settleDecisionNotices(tx, publishReviewTargetRef(id), [NOTIFY_PUBLISH_REVIEW_REQUESTED]);
    await auditAction(tx, actor, 'publish_review.cancelled', `publish_review:${id}`, 'CANCELLED');
    return view(saved);
  });
}

/** Display the exact immutable input, even after its draft changes. It grants no execution authority. */
export async function getPublishReviewSnapshot(
  database: AppDatabase,
  context: TenantContext,
  reviewId: string,
) {
  return withTenantTx(database, context, async (tx) => {
    await studioPerson(tx, context);
    const [row] = await tx
      .select({
        kind: publishReviews.subjectKind,
        hash: publishReviews.subjectSha256,
        ownerMembershipId: publishReviews.subjectOwnerMembershipId,
        name: publishReviews.subjectName,
        sourceVersion: simulationInputs.sourceVersion,
        canonical: simulationInputs.specCanonical,
      })
      .from(publishReviews)
      .innerJoin(
        simulationInputs,
        and(
          eq(simulationInputs.organizationId, publishReviews.organizationId),
          eq(simulationInputs.simulationRunId, publishReviews.simulationRunId),
        ),
      )
      .where(eq(publishReviews.id, canonicalId(reviewId)));
    if (!row) throw new AppError('NOT_FOUND');
    if (!row.ownerMembershipId || sha256(row.canonical) !== row.hash)
      throw new AppError('DRAFT_INVALID');
    const raw: unknown = JSON.parse(row.canonical);
    if (row.kind === 'agent_draft') {
      const parsed = agentSpecV1Schema.safeParse(raw);
      if (!parsed.success) throw new AppError('DRAFT_INVALID');
      return {
        kind: 'agent_draft' as const,
        name: row.name,
        ownerMembershipId: row.ownerMembershipId,
        sourceVersion: row.sourceVersion,
        spec: parsed.data,
      };
    }
    const parsed = processSpecSchema.safeParse(raw);
    if (!parsed.success) throw new AppError('GRAPH_INVALID');
    return {
      kind: 'process_draft' as const,
      name: row.name,
      ownerMembershipId: row.ownerMembershipId,
      sourceVersion: row.sourceVersion,
      spec: parsed.data,
    };
  });
}

/** Needs `studio.review` and recent MFA. A reason is required to reject. REVIEW_SELF_DECISION on elevated. */
export async function decidePublishReview(
  database: AppDatabase,
  context: TenantContext,
  proof: SessionProof | null,
  input: {
    reviewId: string;
    expectedVersion: number;
    decision: 'approved' | 'rejected';
    reason?: string;
  },
): Promise<PublishReviewView> {
  const parsed = decidePublishReviewSchema.safeParse({
    decision: input.decision,
    ...(input.reason !== undefined ? { reason: input.reason } : {}),
  });
  if (!parsed.success || !Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1)
    throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const actor = await studioPerson(tx, context, 'studio.review');
    await assertRecentMfa(tx, actor, 'studio.review_decision', proof);
    const { review, current } = await lockedReview(tx, actor, input.reviewId);
    if (review.riskLevel === 'elevated' && review.requestedByMembershipId === actor.membershipId)
      throw new AppError('REVIEW_SELF_DECISION');
    if (review.reviewerMembershipId && review.reviewerMembershipId !== actor.membershipId)
      throw new AppError('FORBIDDEN');
    if (review.version !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');
    if (review.status !== 'pending') throw new AppError('INVALID_STATE');
    if (current.hash !== review.subjectSha256) throw new AppError('SIMULATION_STALE');
    await passedSimulation(tx, review.simulationRunId, current);
    const [saved] = await tx
      .update(publishReviews)
      .set({
        status: input.decision,
        decidedByMembershipId: actor.membershipId,
        decidedAt: new Date(),
        decisionReason: parsed.data.reason ?? null,
        version: review.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(publishReviews.id, review.id))
      .returning();
    if (!saved) throw new AppError('NOT_FOUND');
    if (input.decision === 'rejected') {
      const table = current.kind === 'agent_draft' ? agentDrafts : processDrafts;
      await tx
        .update(table)
        .set({ status: 'editing', version: current.row.version + 1, updatedAt: new Date() })
        .where(eq(table.id, current.row.id));
    }
    await settleDecisionNotices(tx, publishReviewTargetRef(review.id), [
      NOTIFY_PUBLISH_REVIEW_REQUESTED,
    ]);
    await notify(
      tx,
      actor,
      [review.requestedByMembershipId],
      NOTIFY_PUBLISH_REVIEW_DECIDED,
      publishReviewTargetRef(review.id),
    );
    await auditAction(
      tx,
      actor,
      'publish_review.decided',
      `publish_review:${review.id}`,
      input.decision === 'approved' ? 'APPROVED' : 'REJECTED',
    );
    await emit(tx, actor, {
      eventType: PUBLISH_REVIEW_DECIDED,
      aggregateType: AGGREGATE_PUBLISH_REVIEW,
      aggregateId: review.id,
      aggregateVersion: saved.version,
      classification: 'internal',
      payload: { decision: input.decision, subject_kind: current.kind },
    });
    return view(saved);
  });
}

/**
 * Asks for the checks an assistant has to pass (AGENT-16). Needs `studio.publish`, and a review that is still
 * open on the draft exactly as it was rehearsed. It records the request and nothing more: the agent worker
 * runs the checks and only that process can write or sign what came of them. Asking while one is still being
 * answered gives back that one, so two presses, or two people, never pay for it twice.
 */
export async function requestAgentEvaluation(
  database: AppDatabase,
  context: TenantContext,
  input: { reviewId: string },
): Promise<{ id: string }> {
  return withTenantTx(database, context, async (tx) => {
    const actor = await studioPerson(tx, context, 'studio.publish');
    // Locks the draft and then the review, so two requests for one review are decided one after the other.
    const { review, current } = await lockedReview(tx, actor, input.reviewId);
    if (current.kind !== 'agent_draft' || !['pending', 'approved'].includes(review.status))
      throw new AppError('INVALID_STATE');
    if (current.hash !== review.subjectSha256) throw new AppError('SIMULATION_STALE');
    await passedSimulation(tx, review.simulationRunId, current);
    const latest = await readLatestEvaluationInTx(tx, actor.organizationId, review.id, new Date());
    if (latest && isEvaluationLive(latest)) return { id: latest.id };
    const id = randomUUID();
    await emit(tx, actor, {
      eventType: AGENT_EVALUATION_REQUESTED,
      aggregateType: AGGREGATE_AGENT_EVALUATION,
      aggregateId: id,
      aggregateVersion: 1,
      classification: 'internal',
      payload: {
        publish_review_id: review.id,
        agent_draft_id: review.subjectId,
        simulation_run_id: review.simulationRunId,
        spec_sha256: review.subjectSha256,
      },
    });
    await auditAction(tx, actor, 'agent_evaluation.requested', `agent_evaluation:${id}`);
    return { id };
  });
}

/** The latest checks of a review, for anyone who may read the review. Null when nobody has asked yet. */
export async function getAgentEvaluation(
  database: AppDatabase,
  context: TenantContext,
  reviewId: string,
): Promise<AgentEvaluationView | null> {
  return withTenantTx(database, context, async (tx) => {
    const actor = await studioPerson(tx, context);
    const [row] = await tx
      .select({ id: publishReviews.id })
      .from(publishReviews)
      .where(eq(publishReviews.id, canonicalId(reviewId)));
    if (!row) throw new AppError('NOT_FOUND');
    return readLatestEvaluationInTx(tx, actor.organizationId, row.id, new Date());
  });
}

/** What a publication returns: the review it settled, and the immutable version or spec it produced. */
export type PublicationReceipt = { id: string; publishedRef: string };

/**
 * Needs `studio.publish` and recent MFA. Under a lock: the draft's current hash still equals the review's,
 * or SIMULATION_STALE. M4 publication joins this transaction through an actual savepoint: its activation
 * and the review receipt either both commit or both roll back. A process uses publishProcessSpecInTx.
 *
 * The transaction's own result names the review (`id`). An idempotent caller stores that result, not the
 * value its wrapper returns afterwards, so a receipt without the review's id committed the publication and
 * then answered INVALID_STATE (409) to the HTTP route, the native form and every replay of the same key.
 */
export async function publishApproved(
  database: AppDatabase,
  context: TenantContext,
  ports: Pick<ProductPorts, 'agentRegistry'>,
  proof: SessionProof | null,
  input: { reviewId: string; expectedVersion: number; evaluationReport?: unknown },
): Promise<PublicationReceipt> {
  return withTenantTx(database, context, async (tx): Promise<PublicationReceipt> => {
    const actor = await studioPerson(tx, context, 'studio.publish');
    await assertRecentMfa(tx, actor, 'studio.publish', proof);
    const [receipt] = await tx
      .select({
        id: publishReviews.id,
        status: publishReviews.status,
        publishedRef: publishReviews.publishedRef,
      })
      .from(publishReviews)
      .where(eq(publishReviews.id, canonicalId(input.reviewId)));
    if (receipt?.status === 'published' && receipt.publishedRef)
      return { id: receipt.id, publishedRef: receipt.publishedRef };
    const { review, current } = await lockedReview(tx, actor, input.reviewId);
    if (review.status === 'published' && review.publishedRef)
      return { id: review.id, publishedRef: review.publishedRef };
    if (review.version !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');
    if (review.status !== 'approved') throw new AppError('REVIEW_NOT_APPROVED');
    if (current.hash !== review.subjectSha256) throw new AppError('SIMULATION_STALE');
    if (!review.decidedByMembershipId) throw new AppError('REVIEW_NOT_APPROVED');
    await currentReviewer(tx, review.decidedByMembershipId);
    await passedSimulation(tx, review.simulationRunId, current);
    let publishedRef: string;
    if (current.kind === 'agent_draft') {
      const version = await ports.agentRegistry.publishInTransaction(tx, actor, {
        spec: current.spec,
        ownerMembershipId: current.row.ownerMembershipId,
        // M4 verifies the independent signature, exact revision, policy, freshness and quality gate.
        // A human review and a scripted Studio rehearsal cannot manufacture this authority. With no pasted
        // report it reads the checks the agent worker stored for this very review, and verifies those.
        ...(input.evaluationReport === undefined
          ? { storedEvaluation: { publishReviewId: review.id, agentDraftId: current.row.id } }
          : { evaluationReport: pastedReport(input.evaluationReport) }),
      });
      const [actual] = await tx
        .select()
        .from(agentVersions)
        .where(
          and(
            eq(agentVersions.id, canonicalId(version.versionId)),
            eq(agentVersions.specSha256, current.hash),
            eq(agentVersions.definitionId, canonicalId(version.definitionId)),
          ),
        );
      if (
        !actual ||
        ('agentDefinitionId' in current.row &&
          current.row.agentDefinitionId &&
          current.row.agentDefinitionId !== actual.definitionId)
      )
        throw new AppError('SIMULATION_STALE');
      publishedRef = actual.id;
      await tx
        .update(agentDefinitions)
        .set({ name: current.row.name })
        .where(eq(agentDefinitions.id, actual.definitionId));
      await tx
        .update(agentDrafts)
        .set({
          status: 'published',
          agentDefinitionId: actual.definitionId,
          version: current.row.version + 1,
          updatedAt: new Date(),
        })
        .where(eq(agentDrafts.id, current.row.id));
    } else {
      const result = await publishProcessSpecInTx(tx, actor, {
        processKey: `process-${current.row.id}`,
        name: current.row.name,
        classification: (current.spec as unknown as ProcessSpec).classification,
        spec: current.spec as unknown as ProcessSpec,
        specSha256: current.hash,
        source: 'graph',
        sourceRef: current.row.id,
      });
      publishedRef = result.specId;
      await tx
        .update(processDrafts)
        .set({ status: 'published', version: current.row.version + 1, updatedAt: new Date() })
        .where(eq(processDrafts.id, current.row.id));
    }
    await tx
      .update(publishReviews)
      .set({
        status: 'published',
        publishedRef,
        publishedAt: new Date(),
        version: review.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(publishReviews.id, review.id));
    await auditAction(
      tx,
      actor,
      'publish_review.published',
      `publish_review:${review.id}`,
      'REVIEWED_REVISION',
    );
    await emit(tx, actor, {
      eventType: current.kind === 'agent_draft' ? AGENT_DRAFT_PUBLISHED : PROCESS_SPEC_PUBLISHED,
      aggregateType: AGGREGATE_PUBLISH_REVIEW,
      aggregateId: review.id,
      aggregateVersion: review.version + 1,
      classification: 'internal',
      payload: {
        subject_kind: current.kind,
        subject_id: current.row.id,
        published_ref: publishedRef,
      },
    });
    return { id: review.id, publishedRef };
  });
}
