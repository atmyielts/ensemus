// Cost and quality per assistant (ADR-060). Read only: for each assistant, over a window, how many runs it
// had, how many finished well or not, what the usage ledger recorded it spent, and how often a person
// refused a step it proposed. Only someone who may view usage sees it, and every row is read under the
// ordinary rules for that person, so a run they may not see is not counted.
import {
  agentDefinitions,
  agentRuns,
  agentVersions,
  approvals,
  toolProposals,
  usageLedger,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { FINISHED_NOT_OK, scorecardOf, type Scorecard } from '@ensemus/domain/assistant-scorecard';
import { can } from '@ensemus/domain/policy';
import { and, eq, gte, sql } from 'drizzle-orm';
import { AppError } from './errors';

export type AssistantScorecard = { definitionId: string; name: string; card: Scorecard };

const WINDOWS = [7, 30, 90] as const;
export type ScorecardWindow = (typeof WINDOWS)[number];
export const isScorecardWindow = (value: number): value is ScorecardWindow =>
  (WINDOWS as readonly number[]).includes(value);

export async function listAssistantScorecards(
  database: AppDatabase,
  context: TenantContext,
  days: ScorecardWindow,
  now = new Date(),
): Promise<AssistantScorecard[]> {
  if (context.actorType !== 'user' || !can(context.role, 'usage.view'))
    throw new AppError('FORBIDDEN');
  if (!isScorecardWindow(days)) throw new AppError('INVALID_INPUT');
  const since = new Date(now.getTime() - days * 86_400_000);
  return withTenantTx(database, context, async (tx) => {
    const runs = await tx
      .select({
        definitionId: agentDefinitions.id,
        name: agentDefinitions.name,
        runs: sql<number>`count(*)::int`,
        completed: sql<number>`count(*) filter (where ${agentRuns.status} = 'completed')::int`,
        notCompleted: sql<number>`count(*) filter (where ${agentRuns.status} in (${sql.join(
          FINISHED_NOT_OK.map((s) => sql`${s}`),
          sql`, `,
        )}))::int`,
        cancelled: sql<number>`count(*) filter (where ${agentRuns.status} = 'cancelled')::int`,
      })
      .from(agentRuns)
      .innerJoin(agentVersions, eq(agentVersions.id, agentRuns.agentVersionId))
      .innerJoin(agentDefinitions, eq(agentDefinitions.id, agentVersions.definitionId))
      .where(gte(agentRuns.createdAt, since))
      .groupBy(agentDefinitions.id, agentDefinitions.name);
    const spend = await tx
      .select({
        definitionId: agentVersions.definitionId,
        micros: sql<string>`coalesce(sum(${usageLedger.costMicros}), 0)::text`,
      })
      .from(usageLedger)
      .innerJoin(agentRuns, eq(agentRuns.id, usageLedger.runId))
      .innerJoin(agentVersions, eq(agentVersions.id, agentRuns.agentVersionId))
      .where(gte(agentRuns.createdAt, since))
      .groupBy(agentVersions.definitionId);
    const steps = await tx
      .select({
        definitionId: agentVersions.definitionId,
        proposed: sql<number>`count(*)::int`,
        denied: sql<number>`count(*) filter (where ${approvals.status} = 'denied')::int`,
      })
      .from(toolProposals)
      .innerJoin(approvals, eq(approvals.id, toolProposals.approvalId))
      .innerJoin(agentRuns, eq(agentRuns.id, toolProposals.runId))
      .innerJoin(agentVersions, eq(agentVersions.id, agentRuns.agentVersionId))
      .where(and(gte(agentRuns.createdAt, since)))
      .groupBy(agentVersions.definitionId);
    return runs
      .map((row) => {
        const spent = spend.find((s) => s.definitionId === row.definitionId);
        const asked = steps.find((s) => s.definitionId === row.definitionId);
        return {
          definitionId: row.definitionId,
          name: row.name,
          card: scorecardOf({
            runs: row.runs,
            completed: row.completed,
            notCompleted: row.notCompleted,
            cancelled: row.cancelled,
            spendMicros: Number(spent?.micros ?? 0),
            stepsProposed: asked?.proposed ?? 0,
            stepsDenied: asked?.denied ?? 0,
          }),
        };
      })
      .sort((a, b) => b.card.spendMicros - a.card.spendMicros || a.name.localeCompare(b.name));
  });
}
