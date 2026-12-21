// Giving everyone an assistant, from one page (ADR-080). It starts from the ready-made personal assistant and
// takes the same road any assistant takes: a rehearsal, a person's review, checks on the company's own model, and
// publishing. This file only finds out where the company stands and calls those services in turn. It decides
// nothing itself, so every permission, second factor and refusal along the way is the service's own.
import {
  budgets,
  modelProfiles,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { requiredAgentScenarioKey } from '@ensemus/domain/simulation';
import { and, eq } from 'drizzle-orm';
import type { AgentEvaluationView } from './ai/agent-evaluations';
import { getMyAssistant } from './ai/personal-assistant';
import {
  installAssistantTemplate,
  listAssistantTemplates,
  removeAssistantTemplate,
} from './assistant-templates';
import { AppError } from './errors';
import {
  assessAgentDraft,
  getAgentDraft,
  updateAgentDraft,
  type AgentDraftView,
} from './product/agent-drafts';
import type { ProductPorts } from './product/ports';
import {
  decidePublishReview,
  getAgentEvaluation,
  listPublishReviews,
  requestPublishReview,
  type PublishReviewView,
} from './product/publish-reviews';
import { listSimulations, requestSimulation, type SimulationView } from './product/simulations';

const TEMPLATE = 'personal_assistant';

export type SetupStep = 'model' | 'budget' | 'prepare' | 'read' | 'check' | 'give';

export type AssistantSetup = {
  /** Everyone can ask an assistant now. */
  ready: boolean;
  hasModel: boolean;
  /** A spending limit for the whole company, for this month. */
  hasBudget: boolean;
  /** The ready-made assistant's draft, once there is one that has not been put away. */
  draft: AgentDraftView | null;
  /** The rehearsal of the draft exactly as it is now. */
  rehearsal: SimulationView | null;
  /** The review of the draft exactly as it is now. */
  review: PublishReviewView | null;
  checks: AgentEvaluationView | null;
  /** The assistant this road has published, ready to be given to everyone. */
  publishedDefinitionId: string | null;
  /** The first thing still to do, or null when nothing is. */
  next: SetupStep | null;
};

function assertMaySetUp(context: TenantContext) {
  if (context.actorType !== 'user' || !can(context.role, 'agent.publish'))
    throw new AppError('FORBIDDEN');
}

async function personalDraft(database: AppDatabase, context: TenantContext) {
  const mine = (await listAssistantTemplates(database, context)).find(
    ({ template }) => template.key === TEMPLATE,
  );
  const id = mine?.installed?.agentDraftId;
  const draft = id ? await getAgentDraft(database, context, id) : null;
  return {
    isInstalled: Boolean(mine?.installed),
    draft: draft?.status === 'archived' ? null : draft,
  };
}

/** The scenario this draft has to pass before anybody may review it, or null when its answers need work. */
async function scenarioFor(context: TenantContext, ports: ProductPorts, draft: AgentDraftView) {
  const { spec, issues } = await assessAgentDraft(context, ports, draft.answers);
  return spec && issues.length === 0 ? requiredAgentScenarioKey(spec) : null;
}

/** What has been done and what comes next, read again every time. Nothing is remembered apart from the records. */
export async function getAssistantSetup(
  database: AppDatabase,
  context: TenantContext,
  ports: ProductPorts,
): Promise<AssistantSetup> {
  assertMaySetUp(context);
  const { hasModel, hasBudget } = await withTenantTx(database, context, async (tx) => {
    const [profile] = await tx
      .select({ id: modelProfiles.id })
      .from(modelProfiles)
      .where(eq(modelProfiles.status, 'active'))
      .limit(1);
    const [budget] = await tx
      .select({ id: budgets.id })
      .from(budgets)
      .where(
        and(
          eq(budgets.period, new Date().toISOString().slice(0, 7)),
          eq(budgets.scope, 'organization'),
        ),
      )
      .limit(1);
    return { hasModel: Boolean(profile), hasBudget: Boolean(budget) };
  });
  const ready = (await getMyAssistant(database, context)).unavailable === null;
  const { draft } = await personalDraft(database, context);
  const scenario = draft && (await scenarioFor(context, ports, draft));
  const current = <T extends { subjectSha256: string }>(rows: readonly T[]) =>
    rows.filter((row) => draft && row.subjectSha256 === draft.specSha256);
  const rehearsals = draft
    ? current(
        await listSimulations(database, context, {
          subject: { kind: 'agent_draft', draftId: draft.id },
        }),
      ).filter((run) => run.scenarioKey === scenario)
    : [];
  // One that passed counts, however many were asked for after it.
  const rehearsal = rehearsals.find((run) => run.status === 'passed') ?? rehearsals[0] ?? null;
  const reviews = draft
    ? current(
        await listPublishReviews(database, context, {
          subjectKind: 'agent_draft',
          subjectId: draft.id,
        }),
      )
    : [];
  const review =
    reviews.find((row) => row.status === 'published') ??
    reviews.find((row) => row.status === 'approved' || row.status === 'pending') ??
    null;
  const checks =
    review && review.status !== 'published'
      ? await getAgentEvaluation(database, context, review.id)
      : null;
  const publishedDefinitionId =
    review?.status === 'published' ? (draft?.agentDefinitionId ?? null) : null;
  const passed = checks?.state === 'passed' && !checks.outdated && !checks.report?.scripted_model;
  const next: SetupStep | null = ready
    ? null
    : !hasModel
      ? 'model'
      : !hasBudget
        ? 'budget'
        : publishedDefinitionId
          ? 'give'
          : rehearsal?.status !== 'passed'
            ? 'prepare'
            : review?.status !== 'approved'
              ? 'read'
              : passed
                ? 'give'
                : 'check';
  return {
    ready,
    hasModel,
    hasBudget,
    draft,
    rehearsal,
    review,
    checks,
    publishedDefinitionId,
    next,
  };
}

/**
 * Adds the ready-made personal assistant, unpublished, and rehearses it. Pressing twice does no harm. A ready-made
 * assistant comes with no limit on what one request may cost, and only a person sets that, so it is asked for here.
 */
export async function prepareEveryonesAssistant(
  database: AppDatabase,
  context: TenantContext,
  ports: ProductPorts,
  input: { maxCostMicros?: number } = {},
): Promise<void> {
  assertMaySetUp(context);
  const found = await personalDraft(database, context);
  let { draft } = found;
  // Asked before anything is made, so a missing limit leaves nothing half done.
  if (!draft?.answers.maxCostMicros && !((input.maxCostMicros ?? 0) > 0))
    throw new AppError('INVALID_INPUT');
  if (!draft) {
    // Installed once, and its draft put away since: the old install goes, and a fresh one takes its place.
    if (found.isInstalled) await removeAssistantTemplate(database, context, TEMPLATE);
    const { agentDraftId } = await installAssistantTemplate(database, context, ports, TEMPLATE);
    draft = await getAgentDraft(database, context, agentDraftId);
  }
  if (!draft.answers.maxCostMicros)
    draft = await updateAgentDraft(database, context, ports, {
      draftId: draft.id,
      expectedVersion: draft.version,
      answers: { ...draft.answers, maxCostMicros: input.maxCostMicros! },
    });
  const scenarioKey = await scenarioFor(context, ports, draft);
  if (!scenarioKey) throw new AppError('DRAFT_INVALID');
  const subject = { kind: 'agent_draft' as const, draftId: draft.id };
  const already = (await listSimulations(database, context, { subject })).some(
    (run) =>
      run.subjectSha256 === draft.specSha256 &&
      run.scenarioKey === scenarioKey &&
      ['queued', 'running', 'passed'].includes(run.status),
  );
  if (!already) await requestSimulation(database, context, { subject, scenarioKey });
}

/**
 * A person has read it and agrees. Where one person may decide, asking for the review and deciding it is one
 * press; where the company's rules want somebody else, the service refuses and the page says who.
 */
export async function approveEveryonesAssistant(
  database: AppDatabase,
  context: TenantContext,
  ports: ProductPorts,
  proof: Parameters<typeof decidePublishReview>[2],
  shown: { specSha256: string },
): Promise<void> {
  assertMaySetUp(context);
  const setup = await getAssistantSetup(database, context, ports);
  // What was read is what is approved. A draft edited since is a different one.
  if (!setup.draft || setup.draft.specSha256 !== shown.specSha256)
    throw new AppError('SIMULATION_STALE');
  if (setup.rehearsal?.status !== 'passed') throw new AppError('SIMULATION_REQUIRED');
  const review =
    setup.review ??
    (await requestPublishReview(database, context, {
      subjectKind: 'agent_draft',
      subjectId: setup.draft.id,
      simulationRunId: setup.rehearsal.id,
    }));
  if (review.status !== 'pending') return;
  await decidePublishReview(database, context, proof, {
    reviewId: review.id,
    expectedVersion: review.version,
    decision: 'approved',
  });
}
