// Saved example tasks for an assistant (ADR-056). An owner or admin saves examples on a draft and asks for
// a trial. The trial keeps the draft's compiled spec and the spec of the version published now, as they
// are at that moment, and the platform worker runs every example against both with Studio's simulator. No
// model is called: a trial shows what the assistant may and may not do for each task, and whether a change
// makes that better or worse, before anyone publishes it.
import {
  agentVersions,
  assistantExamples,
  exampleTrials,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { agentDrafts } from '@ensemus/database/product';
import {
  MAX_EXAMPLES,
  compareOutcome,
  parseExample,
  runExample,
  summarizeTrial,
  type AssistantExample,
  type TrialResult,
} from '@ensemus/domain/assistant-examples';
import { can } from '@ensemus/domain/policy';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { AppError } from './errors';
import { canonicalId } from './ids';

function assertAdmin(context: TenantContext) {
  if (context.actorType !== 'user' || !can(context.role, 'member.manage'))
    throw new AppError('FORBIDDEN');
}

export type ExamplesView = {
  draft: { id: string; name: string; compiled: boolean; agentDefinitionId: string | null };
  examples: Array<{ id: string; example: AssistantExample }>;
  trials: Array<{
    id: string;
    status: string;
    requestedAt: Date;
    finishedAt: Date | null;
    comparedWithPublished: boolean;
    results: TrialResult[] | null;
    summary: ReturnType<typeof summarizeTrial> | null;
  }>;
};

export async function getAssistantExamples(
  database: AppDatabase,
  context: TenantContext,
  draftId: string,
): Promise<ExamplesView> {
  assertAdmin(context);
  const id = canonicalId(draftId);
  return withTenantTx(database, context, async (tx) => {
    const [draft] = await tx
      .select({
        id: agentDrafts.id,
        name: agentDrafts.name,
        compiledSpec: agentDrafts.compiledSpec,
        agentDefinitionId: agentDrafts.agentDefinitionId,
      })
      .from(agentDrafts)
      .where(eq(agentDrafts.id, id));
    if (!draft) throw new AppError('NOT_FOUND');
    const examples = await tx
      .select()
      .from(assistantExamples)
      .where(eq(assistantExamples.agentDraftId, id))
      .orderBy(asc(assistantExamples.createdAt));
    const trials = await tx
      .select()
      .from(exampleTrials)
      .where(eq(exampleTrials.agentDraftId, id))
      .orderBy(desc(exampleTrials.requestedAt))
      .limit(5);
    return {
      draft: {
        id: draft.id,
        name: draft.name,
        compiled: draft.compiledSpec !== null,
        agentDefinitionId: draft.agentDefinitionId,
      },
      examples: examples.flatMap((row) => {
        const example = parseExample(row.example);
        return example ? [{ id: row.id, example }] : [];
      }),
      trials: trials.map((trial) => {
        const results = (trial.results as TrialResult[] | null) ?? null;
        return {
          id: trial.id,
          status: trial.status,
          requestedAt: trial.requestedAt,
          finishedAt: trial.finishedAt,
          comparedWithPublished: trial.publishedVersionId !== null,
          results,
          summary: results ? summarizeTrial(results) : null,
        };
      }),
    };
  });
}

export async function saveAssistantExample(
  database: AppDatabase,
  context: TenantContext,
  input: { draftId: string; example: unknown },
): Promise<{ id: string }> {
  assertAdmin(context);
  const example = parseExample(input.example);
  if (!example) throw new AppError('INVALID_INPUT');
  const draftId = canonicalId(input.draftId);
  return withTenantTx(database, context, async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`assistant_examples:${draftId}`},0))`,
    );
    const [draft] = await tx
      .select({ id: agentDrafts.id })
      .from(agentDrafts)
      .where(eq(agentDrafts.id, draftId));
    if (!draft) throw new AppError('NOT_FOUND');
    const [{ n } = { n: 0 }] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(assistantExamples)
      .where(eq(assistantExamples.agentDraftId, draftId));
    if (n >= MAX_EXAMPLES) throw new AppError('TOO_MANY_EXAMPLES');
    const [row] = await tx
      .insert(assistantExamples)
      .values({
        organizationId: context.organizationId,
        agentDraftId: draftId,
        example,
        createdByMembershipId: context.membershipId,
      })
      .returning({ id: assistantExamples.id });
    return { id: row!.id };
  });
}

export async function removeAssistantExample(
  database: AppDatabase,
  context: TenantContext,
  exampleId: string,
): Promise<void> {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const removed = await tx
      .delete(assistantExamples)
      .where(eq(assistantExamples.id, canonicalId(exampleId)))
      .returning({ id: assistantExamples.id });
    if (removed.length === 0) throw new AppError('NOT_FOUND');
  });
}

/** Asks for a trial of every saved example, against the draft as it is now and the version published now. */
export async function requestExampleTrial(
  database: AppDatabase,
  context: TenantContext,
  draftId: string,
): Promise<{ id: string }> {
  assertAdmin(context);
  const id = canonicalId(draftId);
  return withTenantTx(database, context, async (tx) => {
    const [draft] = await tx.select().from(agentDrafts).where(eq(agentDrafts.id, id));
    if (!draft) throw new AppError('NOT_FOUND');
    if (!draft.compiledSpec || !draft.specSha256) throw new AppError('INVALID_STATE');
    const examples = await tx
      .select({ id: assistantExamples.id, example: assistantExamples.example })
      .from(assistantExamples)
      .where(eq(assistantExamples.agentDraftId, id));
    if (examples.length === 0) throw new AppError('INVALID_STATE');
    const [published] = draft.agentDefinitionId
      ? await tx
          .select()
          .from(agentVersions)
          .where(eq(agentVersions.definitionId, draft.agentDefinitionId))
          .orderBy(desc(agentVersions.versionNumber))
          .limit(1)
      : [];
    const [row] = await tx
      .insert(exampleTrials)
      .values({
        organizationId: context.organizationId,
        agentDraftId: id,
        draftSpec: draft.compiledSpec,
        draftSpecSha256: draft.specSha256,
        publishedVersionId: published?.id ?? null,
        publishedSpec: published?.spec ?? null,
        publishedSpecSha256: published?.specSha256 ?? null,
        examples,
        requestedByMembershipId: context.membershipId,
      })
      .returning({ id: exampleTrials.id });
    return { id: row!.id };
  });
}

/** The platform worker's half: every queued trial of one company, run and recorded once. */
export async function runExampleTrials(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const queued = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(exampleTrials)
      .where(eq(exampleTrials.status, 'queued'))
      .orderBy(asc(exampleTrials.requestedAt))
      .limit(20),
  );
  for (const trial of queued) {
    let status: 'done' | 'errored' = 'done';
    let results: TrialResult[] | null = null;
    try {
      results = [];
      for (const raw of trial.examples as Array<{ id: string; example: unknown }>) {
        const example = parseExample(raw.example);
        if (!example) continue;
        const draft = runExample(
          trial.draftSpec as Record<string, unknown>,
          trial.draftSpecSha256,
          raw.id,
          example,
        );
        const published =
          trial.publishedSpec && trial.publishedSpecSha256
            ? runExample(
                trial.publishedSpec as Record<string, unknown>,
                trial.publishedSpecSha256,
                raw.id,
                example,
              )
            : null;
        results.push({
          exampleId: raw.id,
          name: example.name,
          draft,
          published,
          change: compareOutcome(draft, published),
        });
      }
    } catch {
      status = 'errored';
      results = null;
    }
    await withTenantTx(database, service, (tx) =>
      tx
        .update(exampleTrials)
        .set({ status, results, finishedAt: now })
        .where(and(eq(exampleTrials.id, trial.id), eq(exampleTrials.status, 'queued'))),
    );
  }
  return queued.length;
}
