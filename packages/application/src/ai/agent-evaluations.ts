// An assistant's checks, as the web tier sees them (AGENT-16, threat SEC-007). Web may ask for a check and read
// what came of it. It has no grant to write a result and no key to sign one. What publishing accepts is decided
// here, inside the publish's own transaction: the row the worker wrote, its signature, every binding in it, and
// the model as it stands now.
import {
  agentSpecV1Schema,
  ASSISTANT_CHECKS_SUITE,
  signedWorkerReportSchema,
  type EvaluationReportV3,
} from '@ensemus/contracts/ai';
import {
  domainEvents,
  modelEvaluations,
  modelProfiles,
  policyBundles,
  type Tx,
} from '@ensemus/database';
import { simulationInputs } from '@ensemus/database/product';
import {
  AGENT_EVALUATION_REQUESTED,
  AGENT_EVALUATION_STARTED,
  AGGREGATE_AGENT_EVALUATION,
} from '@ensemus/domain/ai-events';
import { and, desc, eq, sql } from 'drizzle-orm';
import { AppError } from '../errors';
import {
  reportCoversSkills,
  verifyWorkerReport,
  type EvaluationTrust,
  type WorkerReportBinding,
} from './evaluation-attestation';

/**
 * How long a request can go unanswered before the page says it was lost and offers another. The workflow
 * gives up waiting for a worker after 5 minutes and a check itself ends within 10, so nothing is still coming.
 */
export const CHECK_GIVEN_UP_AFTER_MS = 20 * 60_000;

export type EvaluationState =
  | 'waiting'
  | 'running'
  | 'passed'
  | 'failed'
  /** It stopped before it could say anything about the assistant. `outcomeCode` says why. */
  | 'stopped'
  /** No answer came. Nothing is still running. */
  | 'lost';

export type AgentEvaluationView = {
  id: string;
  publishReviewId: string;
  state: EvaluationState;
  specSha256: string;
  outcomeCode: string | null;
  requestedAt: Date;
  finishedAt: Date | null;
  report: EvaluationReportV3 | null;
  /** The name people know the model by, while it is still listed. */
  modelName: string | null;
  /** Why a passing result can no longer publish, so the page can say to run it again. */
  outdated: 'expired' | 'model_changed' | 'skills_not_checked' | 'limits_changed' | null;
};

/** The skills the checked definition names, from the rehearsal input its request named. None if it is gone. */
async function skillsOf(tx: Tx, organizationId: string, simulationRunId: string) {
  const [input] = await tx
    .select({ canonical: simulationInputs.specCanonical })
    .from(simulationInputs)
    .where(
      and(
        eq(simulationInputs.organizationId, organizationId),
        eq(simulationInputs.simulationRunId, simulationRunId),
      ),
    );
  const spec = input ? agentSpecV1Schema.safeParse(JSON.parse(input.canonical)) : null;
  return spec?.success ? (spec.data.skills ?? []) : [];
}

/** The company limits a publish would compare the report with (ADR-074). */
async function policyVersionNow(tx: Tx, organizationId: string) {
  const [bundle] = await tx
    .select({ version: policyBundles.version })
    .from(policyBundles)
    .where(and(eq(policyBundles.organizationId, organizationId), eq(policyBundles.active, true)));
  return bundle ? String(bundle.version) : 'default';
}

/** The latest check anyone asked for on this review. RLS confines every row to the bound organization. */
export async function readLatestEvaluationInTx(
  tx: Tx,
  organizationId: string,
  publishReviewId: string,
  now: Date,
): Promise<AgentEvaluationView | null> {
  const [request] = await tx
    .select({
      id: domainEvents.aggregateId,
      requestedAt: domainEvents.occurredAt,
      specSha256: sql<string>`${domainEvents.payload} ->> 'spec_sha256'`,
      simulationRunId: sql<string>`${domainEvents.payload} ->> 'simulation_run_id'`,
    })
    .from(domainEvents)
    .where(
      and(
        eq(domainEvents.organizationId, organizationId),
        eq(domainEvents.aggregateType, AGGREGATE_AGENT_EVALUATION),
        eq(domainEvents.eventType, AGENT_EVALUATION_REQUESTED),
        sql`${domainEvents.payload} ->> 'publish_review_id' = ${publishReviewId}`,
      ),
    )
    .orderBy(desc(domainEvents.occurredAt), desc(domainEvents.id))
    .limit(1);
  if (!request) return null;
  const base = {
    id: request.id,
    publishReviewId,
    specSha256: request.specSha256,
    requestedAt: request.requestedAt,
  };
  const [row] = await tx
    .select()
    .from(modelEvaluations)
    .where(
      and(
        eq(modelEvaluations.organizationId, organizationId),
        eq(modelEvaluations.id, request.id),
        eq(modelEvaluations.suite, ASSISTANT_CHECKS_SUITE),
      ),
    );
  if (!row) {
    const [started] = await tx
      .select({ id: domainEvents.id })
      .from(domainEvents)
      .where(
        and(
          eq(domainEvents.organizationId, organizationId),
          eq(domainEvents.aggregateType, AGGREGATE_AGENT_EVALUATION),
          eq(domainEvents.aggregateId, request.id),
          eq(domainEvents.eventType, AGENT_EVALUATION_STARTED),
        ),
      )
      .limit(1);
    const givenUp = now.getTime() - request.requestedAt.getTime() > CHECK_GIVEN_UP_AFTER_MS;
    return {
      ...base,
      state: givenUp ? 'lost' : started ? 'running' : 'waiting',
      outcomeCode: null,
      finishedAt: null,
      report: null,
      modelName: null,
      outdated: null,
    };
  }
  const parsed = signedWorkerReportSchema.safeParse(row.attestation);
  const report = parsed.success ? parsed.data.report : null;
  const [profile] = report
    ? await tx
        .select({
          alias: modelProfiles.alias,
          version: modelProfiles.version,
          status: modelProfiles.status,
        })
        .from(modelProfiles)
        .where(
          and(
            eq(modelProfiles.organizationId, organizationId),
            eq(modelProfiles.id, report.model.profile_id),
          ),
        )
    : [];
  return {
    ...base,
    state: row.passed ? 'passed' : report ? 'failed' : 'stopped',
    outcomeCode: row.outcomeCode,
    finishedAt: row.createdAt,
    report,
    modelName: profile?.alias ?? report?.model.model_id ?? null,
    outdated: report
      ? await whyOutdated(tx, organizationId, report, {
          now,
          profile,
          simulationRunId: request.simulationRunId,
        })
      : null,
  };
}

/** The first reason a publish would refuse this report now, so the page never offers one that it would. */
async function whyOutdated(
  tx: Tx,
  organizationId: string,
  report: EvaluationReportV3,
  facts: {
    now: Date;
    profile: { status: string; version: number } | undefined;
    simulationRunId: string;
  },
): Promise<AgentEvaluationView['outdated']> {
  const { now, profile } = facts;
  if (Date.parse(report.expires_at) <= now.getTime()) return 'expired';
  if (profile?.status !== 'active' || profile.version !== report.model.profile_version)
    return 'model_changed';
  if (!reportCoversSkills(report, await skillsOf(tx, organizationId, facts.simulationRunId)))
    return 'skills_not_checked';
  if (report.policy_version !== (await policyVersionNow(tx, organizationId)))
    return 'limits_changed';
  return null;
}

/** Whether another request would only repeat one that is still being answered. */
export const isEvaluationLive = (view: Pick<AgentEvaluationView, 'state'> | null) =>
  view?.state === 'waiting' || view?.state === 'running';

/**
 * The stored report a publish may use, or a refusal. Always the latest finished check of this review, so an
 * earlier pass cannot stand in for a later failure. The profile row is held until the publish commits.
 */
export async function loadStoredEvaluationInTx(
  tx: Tx,
  input: {
    organizationId: string;
    publishReviewId: string;
    agentDraftId: string;
    trust: EvaluationTrust;
    now: Date;
  },
): Promise<EvaluationReportV3> {
  const [row] = await tx
    .select({
      id: modelEvaluations.id,
      passed: modelEvaluations.passed,
      attestation: modelEvaluations.attestation,
    })
    .from(modelEvaluations)
    .where(
      and(
        eq(modelEvaluations.organizationId, input.organizationId),
        eq(modelEvaluations.suite, ASSISTANT_CHECKS_SUITE),
        eq(modelEvaluations.publishReviewId, input.publishReviewId),
      ),
    )
    .orderBy(desc(modelEvaluations.createdAt), desc(modelEvaluations.id))
    .limit(1);
  if (!row?.attestation) throw new AppError('AGENT_EVALUATION_REQUIRED');
  const binding: WorkerReportBinding = {
    organizationId: input.organizationId,
    evaluationId: row.id,
    agentDraftId: input.agentDraftId,
  };
  const report = verifyWorkerReport(row.attestation, input.trust, input.now, binding);
  const [profile] = await tx
    .select({ version: modelProfiles.version, status: modelProfiles.status })
    .from(modelProfiles)
    .where(
      and(
        eq(modelProfiles.organizationId, input.organizationId),
        eq(modelProfiles.id, report.model.profile_id),
      ),
    )
    .for('share');
  assertEvaluatedModelIsCurrent(report, profile);
  return report;
}

/** The model that was checked, exactly as it was checked. Any change to it is a model nobody has checked. */
export function assertEvaluatedModelIsCurrent(
  report: Pick<EvaluationReportV3, 'model'>,
  profile: { version: number; status: string } | undefined,
): void {
  if (profile?.status !== 'active' || profile.version !== report.model.profile_version)
    throw new AppError('AGENT_EVALUATION_MODEL_CHANGED');
}
