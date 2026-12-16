// The worker's side of an assistant's checks (AGENT-16). Only the agent role can write what this writes, and
// lint keeps the web tier from importing it. A check is taken up once: the claim is committed before the first
// model call, so a worker that dies half-way leaves a check that ends as interrupted, and never one that quietly
// pays for the same calls twice.
import { createHash } from 'node:crypto';
import {
  agentSpecV1Schema,
  ASSISTANT_CHECKS_DATASET,
  ASSISTANT_CHECKS_SUITE,
  type AgentSpecV1,
  type SignedWorkerReport,
} from '@ensemus/contracts/ai';
import {
  appendAudit,
  budgets,
  domainEvents,
  modelEvaluations,
  policyBundles,
  withTenantTx,
  type AgentContext,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { createAgentContext } from '@ensemus/database/agent';
import { simulationInputs } from '@ensemus/database/product';
import {
  AGENT_EVALUATION_FINISHED,
  AGENT_EVALUATION_REQUESTED,
  AGENT_EVALUATION_STARTED,
  AGGREGATE_AGENT_EVALUATION,
} from '@ensemus/domain/ai-events';
import { canonicalJson } from '@ensemus/domain/approval';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { emit } from '../events';
import { idSchema } from '../ids';
import { CHECK_GIVEN_UP_AFTER_MS } from './agent-evaluations';
import { createEgressLog } from './egress-log';
import { createHaltCheck } from './halt';
import type { EgressLog, HaltCheck, TurnStore, UsageLedger } from './ports';
import { billingPeriodOf } from './usage';

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');

const requestSchema = z.object({
  publish_review_id: idSchema,
  agent_draft_id: idSchema,
  simulation_run_id: idSchema,
  spec_sha256: z.string().regex(/^[0-9a-f]{64}$/),
});

export type ClaimedEvaluation = {
  evaluationId: string;
  publishReviewId: string;
  agentDraftId: string;
  specSha256: string;
  spec: AgentSpecV1;
  /** The policy a publish will compare against, as it stands now. */
  policyVersion: string;
  requestedByMembershipId: string;
};

export type EvaluationClaim =
  | { kind: 'run'; claim: ClaimedEvaluation }
  /** A result is on file already, so there is nothing to do. */
  | { kind: 'finished' }
  /** Taken up before and never finished. It is closed now, and nothing is sent again. */
  | { kind: 'interrupted' }
  /** No such request, or nobody is waiting for it any more. */
  | { kind: 'refused' };

const refFor = (evaluationId: string) => `agent_evaluation:${evaluationId}`;

async function requestOf(tx: Tx, organizationId: string, evaluationId: string) {
  const [event] = await tx
    .select({
      payload: domainEvents.payload,
      actorId: domainEvents.actorId,
      occurredAt: domainEvents.occurredAt,
    })
    .from(domainEvents)
    .where(
      and(
        eq(domainEvents.organizationId, organizationId),
        eq(domainEvents.aggregateType, AGGREGATE_AGENT_EVALUATION),
        eq(domainEvents.aggregateId, evaluationId),
        eq(domainEvents.eventType, AGENT_EVALUATION_REQUESTED),
        eq(domainEvents.actorType, 'membership'),
      ),
    );
  const parsed = requestSchema.safeParse(event?.payload);
  return event?.actorId && parsed.success
    ? { ...parsed.data, actorId: event.actorId, occurredAt: event.occurredAt }
    : null;
}

type Request = NonNullable<Awaited<ReturnType<typeof requestOf>>>;

async function writeResult(
  tx: Tx,
  context: TenantContext,
  evaluationId: string,
  request: Request,
  result: { attestation: SignedWorkerReport } | { stopCode: string },
) {
  const report = 'attestation' in result ? result.attestation.report : null;
  const passed = report?.passed ?? false;
  const outcomeCode =
    'stopCode' in result ? result.stopCode : passed ? 'CHECKS_PASSED' : 'CHECKS_FAILED';
  const inserted = await tx
    .insert(modelEvaluations)
    .values({
      organizationId: context.organizationId,
      id: evaluationId,
      suite: ASSISTANT_CHECKS_SUITE,
      datasetVersion: ASSISTANT_CHECKS_DATASET,
      publishReviewId: request.publish_review_id,
      agentDraftId: request.agent_draft_id,
      specSha256: request.spec_sha256,
      profileId: report?.model.profile_id ?? null,
      profileVersion: report?.model.profile_version ?? null,
      passed,
      outcomeCode,
      ...('attestation' in result
        ? { attestation: result.attestation, reportSha256: sha256(canonicalJson(report)) }
        : {}),
    })
    .onConflictDoNothing({ target: [modelEvaluations.organizationId, modelEvaluations.id] })
    .returning({ id: modelEvaluations.id });
  // A second answer for one check changes nothing: the first is the record.
  if (inserted.length === 0) return;
  await appendAudit(tx, {
    organizationId: context.organizationId,
    actorType: 'system',
    actorId: request.actorId,
    action: 'agent_evaluation.finished',
    targetRef: refFor(evaluationId),
    decision: passed ? 'allow' : 'deny',
    safeReason: outcomeCode,
  });
  await emit(tx, context, {
    eventType: AGENT_EVALUATION_FINISHED,
    aggregateType: AGGREGATE_AGENT_EVALUATION,
    aggregateId: evaluationId,
    aggregateVersion: 3,
    classification: 'internal',
    payload: { publish_review_id: request.publish_review_id, passed },
  });
}

/**
 * Takes a check up, once. The exact definition comes from the immutable rehearsal input its request named, which
 * the database lets this role read for this request alone (0800).
 */
export async function claimAgentEvaluation(
  database: AppDatabase,
  context: TenantContext,
  evaluationId: string,
  now: Date = new Date(),
): Promise<EvaluationClaim> {
  return withTenantTx(database, context, async (tx): Promise<EvaluationClaim> => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`agent_evaluation:${context.organizationId}:${evaluationId}`},0))`,
    );
    await tx.execute(sql`select set_config('app.assistant_check_id',${evaluationId},true)`);
    const request = await requestOf(tx, context.organizationId, evaluationId);
    if (!request) return { kind: 'refused' };
    const [finished] = await tx
      .select({ id: modelEvaluations.id })
      .from(modelEvaluations)
      .where(
        and(
          eq(modelEvaluations.organizationId, context.organizationId),
          eq(modelEvaluations.id, evaluationId),
        ),
      );
    if (finished) return { kind: 'finished' };
    const [started] = await tx
      .select({ id: domainEvents.id })
      .from(domainEvents)
      .where(
        and(
          eq(domainEvents.organizationId, context.organizationId),
          eq(domainEvents.aggregateType, AGGREGATE_AGENT_EVALUATION),
          eq(domainEvents.aggregateId, evaluationId),
          eq(domainEvents.eventType, AGENT_EVALUATION_STARTED),
        ),
      )
      .limit(1);
    if (started) {
      await writeResult(tx, context, evaluationId, request, { stopCode: 'CHECK_INTERRUPTED' });
      return { kind: 'interrupted' };
    }
    // The page has already told people this one was lost and offered another.
    if (now.getTime() - request.occurredAt.getTime() > CHECK_GIVEN_UP_AFTER_MS) {
      await writeResult(tx, context, evaluationId, request, { stopCode: 'CHECK_NOT_STARTED' });
      return { kind: 'refused' };
    }
    const [input] = await tx
      .select({ canonical: simulationInputs.specCanonical })
      .from(simulationInputs)
      .where(
        and(
          eq(simulationInputs.organizationId, context.organizationId),
          eq(simulationInputs.simulationRunId, request.simulation_run_id),
        ),
      );
    const spec =
      input && sha256(input.canonical) === request.spec_sha256
        ? agentSpecV1Schema.safeParse(JSON.parse(input.canonical))
        : null;
    if (!spec?.success) {
      await writeResult(tx, context, evaluationId, request, { stopCode: 'CHECK_NOT_ALLOWED' });
      return { kind: 'refused' };
    }
    const [bundle] = await tx
      .select({ version: policyBundles.version })
      .from(policyBundles)
      .where(
        and(
          eq(policyBundles.organizationId, context.organizationId),
          eq(policyBundles.active, true),
        ),
      );
    await emit(tx, context, {
      eventType: AGENT_EVALUATION_STARTED,
      aggregateType: AGGREGATE_AGENT_EVALUATION,
      aggregateId: evaluationId,
      aggregateVersion: 2,
      classification: 'internal',
      payload: { publish_review_id: request.publish_review_id },
    });
    return {
      kind: 'run',
      claim: {
        evaluationId,
        publishReviewId: request.publish_review_id,
        agentDraftId: request.agent_draft_id,
        specSha256: request.spec_sha256,
        spec: spec.data,
        policyVersion: bundle ? String(bundle.version) : 'default',
        requestedByMembershipId: request.actorId,
      },
    };
  });
}

export async function recordAgentEvaluation(
  database: AppDatabase,
  context: TenantContext,
  evaluationId: string,
  result: { attestation: SignedWorkerReport } | { stopCode: string },
): Promise<void> {
  await withTenantTx(database, context, async (tx) => {
    const request = await requestOf(tx, context.organizationId, evaluationId);
    if (request) await writeResult(tx, context, evaluationId, request, result);
  });
}

/**
 * Whom a check speaks for: the person who asked, read again now, so one who has left can no longer have
 * anything sent. The check's own ID stands where a run's would, and no run has it.
 */
export const createEvaluationContext = (
  database: AppDatabase,
  organizationId: string,
  claim: Pick<ClaimedEvaluation, 'evaluationId' | 'requestedByMembershipId'>,
): Promise<AgentContext> =>
  createAgentContext(database, {
    organizationId,
    initiatorMembershipId: claim.requestedByMembershipId,
    agentRunId: claim.evaluationId,
  });

/**
 * The egress log for a check. Every decision is still a row, written before anything leaves. It names no run,
 * because there is none, which is what 0100's table allows for a decision made outside one.
 */
export function createEvaluationEgressLog(
  database: AppDatabase,
  service: TenantContext,
): EgressLog {
  const log = createEgressLog(database);
  return {
    record: (_context, entry) =>
      log.record(service as AgentContext, { ...entry, runId: null, stepId: null }),
  };
}

/**
 * The kill switch for a check. `createHaltCheck` asks an agent's own run what it is, and stops an agent that
 * has none. A check never has one, so it asks as the service it runs under. What it is about to use still
 * comes from the gateway, so every stop on everything, the organization or the provider still holds. There is
 * no published version yet for a stop on one version to name.
 */
export function createEvaluationHaltCheck(service: TenantContext): HaltCheck {
  const halt = createHaltCheck();
  return { assertRunning: (tx, _context, target) => halt.assertRunning(tx, service, target) };
}

/** A check has no durable run, so there is nothing to find or to pin. The caller pins the profile itself. */
export const evaluationTurnStore: TurnStore = {
  beginTurn: () => Promise.reject(new Error('A check has no durable run')),
  bindProfile: () => Promise.resolve(),
};

/**
 * A check's money. It may never spend more than one run of the assistant may, nor more than is left of the
 * organization's own budget for the month, and with no budget it does not start. What each call cost moves the
 * budget at once. The usage ledger is a record of runs, so the cost of a check is on its report instead.
 */
export function createEvaluationLedger(
  database: AppDatabase,
  service: TenantContext,
  input: { maxCostMicros: number; now?: () => Date },
): UsageLedger {
  const now = input.now ?? (() => new Date());
  let spent = 0;
  let holds = 0;
  const held = new Map<string, number>();
  const budgetOf = (tx: Tx) =>
    tx
      .select({
        id: budgets.id,
        limitMicros: budgets.limitMicros,
        reservedMicros: budgets.reservedMicros,
        spentMicros: budgets.spentMicros,
      })
      .from(budgets)
      .where(
        and(
          eq(budgets.organizationId, service.organizationId),
          eq(budgets.scope, 'organization'),
          isNull(budgets.agentVersionId),
          eq(budgets.period, billingPeriodOf(now())),
        ),
      );
  const heldTotal = () => [...held.values()].reduce((sum, amount) => sum + amount, 0);
  const left = (budget: { limitMicros: number; reservedMicros: number; spentMicros: number }) =>
    Math.min(
      input.maxCostMicros - spent - heldTotal(),
      budget.limitMicros - budget.reservedMicros - budget.spentMicros - heldTotal(),
    );
  return {
    async headroom() {
      const [budget] = await withTenantTx(database, service, (tx) => budgetOf(tx));
      return { availableMicros: budget ? left(budget) : null };
    },
    async reserve(tx, _context, request) {
      const [budget] = await budgetOf(tx);
      if (!budget) return { ok: false, code: 'BUDGET_NOT_CONFIGURED' };
      if (request.amountMicros > left(budget)) return { ok: false, code: 'BUDGET_EXHAUSTED' };
      holds += 1;
      const reservationId = `check-${holds}`;
      held.set(reservationId, request.amountMicros);
      return { ok: true, reservationId, amountMicros: request.amountMicros };
    },
    async settle(tx, _context, settlement) {
      held.delete(settlement.reservationId);
      spent += settlement.actualMicros;
      const [budget] = await budgetOf(tx);
      if (budget)
        await tx
          .update(budgets)
          .set({ spentMicros: sql`${budgets.spentMicros} + ${settlement.actualMicros}::bigint` })
          .where(eq(budgets.id, budget.id));
    },
    async release(_tx, _context, reservationId) {
      held.delete(reservationId);
    },
    record: () => Promise.resolve(true),
    reconcileRun: () =>
      Promise.resolve({ ledgerMicros: spent, counterMicros: spent, matches: true }),
  };
}
