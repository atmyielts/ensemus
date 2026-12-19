// What assistants did in a month (the value report): runs, how they ended, what they cost, what people were
// asked to approve and turned down, and whether the work was later completed. Facts from the records only,
// from work the viewer can read. It scores nobody and says nothing about why.
import {
  agentDefinitions,
  agentRuns,
  agentVersions,
  approvals,
  toolProposals,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { and, eq, gte, inArray, isNull, lt } from 'drizzle-orm';
import { AppError } from '../errors';

export type ReportRun = {
  runId: string;
  definitionId: string;
  assistantName: string;
  status: string;
  stopCode: string | null;
  costMicros: number;
  workStatus: string;
};

export type ReportProposal = { runId: string; approvalStatus: string | null };

export type AssistantValue = {
  definitionId: string;
  assistantName: string;
  runs: number;
  /** Ended with an answer that passed its checks. */
  finished: number;
  /** Ended with an answer whose checks could not confirm it. */
  unconfirmed: number;
  stoppedByPerson: number;
  /** Failed, ran out of budget or time, or was refused by a rule. */
  endedOtherwise: number;
  stillGoing: number;
  costMicros: number;
  approvalsAsked: number;
  approvalsTurnedDown: number;
  /** Runs whose piece of work people have since completed. */
  workCompleted: number;
};

const LIVE = new Set([
  'queued',
  'preparing',
  'running',
  'paused',
  'waiting_for_approval',
  'waiting_for_child',
  'verifying',
]);

/** Pure, so the counting rules are tested without a database. */
export function summarizeAssistantRuns(
  runs: readonly ReportRun[],
  proposals: readonly ReportProposal[],
): AssistantValue[] {
  const byRun = new Map(runs.map((run) => [run.runId, run.definitionId]));
  const out = new Map<string, AssistantValue>();
  for (const run of runs) {
    const row = out.get(run.definitionId) ?? {
      definitionId: run.definitionId,
      assistantName: run.assistantName,
      runs: 0,
      finished: 0,
      unconfirmed: 0,
      stoppedByPerson: 0,
      endedOtherwise: 0,
      stillGoing: 0,
      costMicros: 0,
      approvalsAsked: 0,
      approvalsTurnedDown: 0,
      workCompleted: 0,
    };
    row.runs += 1;
    row.costMicros += run.costMicros;
    if (LIVE.has(run.status)) row.stillGoing += 1;
    else if (run.status === 'completed') row.finished += 1;
    else if (run.status === 'outcome_unverified') row.unconfirmed += 1;
    else if (run.stopCode === 'STOPPED_BY_PERSON') row.stoppedByPerson += 1;
    else row.endedOtherwise += 1;
    if (run.workStatus === 'completed') row.workCompleted += 1;
    out.set(run.definitionId, row);
  }
  for (const proposal of proposals) {
    const definitionId = byRun.get(proposal.runId);
    const row = definitionId ? out.get(definitionId) : undefined;
    if (!row || proposal.approvalStatus === null) continue;
    row.approvalsAsked += 1;
    if (proposal.approvalStatus === 'denied') row.approvalsTurnedDown += 1;
  }
  return [...out.values()].sort(
    (a, b) => b.runs - a.runs || a.assistantName.localeCompare(b.assistantName),
  );
}

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** A month as `YYYY-MM`, in UTC. Anything else is refused rather than guessed. */
export function monthRange(month: string): { from: Date; to: Date } {
  const match = MONTH.exec(month);
  if (!match) throw new AppError('INVALID_INPUT');
  const year = Number(match[1]);
  const index = Number(match[2]) - 1;
  return { from: new Date(Date.UTC(year, index, 1)), to: new Date(Date.UTC(year, index + 1, 1)) };
}

/** Top-level runs only: a helper an assistant started is part of its parent's run, not one of its own. */
export async function getAssistantValueReport(
  database: AppDatabase,
  context: TenantContext,
  month: string,
): Promise<AssistantValue[]> {
  if (context.actorType !== 'user' || !can(context.role, 'agent.publish'))
    throw new AppError('FORBIDDEN');
  const { from, to } = monthRange(month);
  return withTenantTx(database, context, async (tx) => {
    // Row-level security leaves out runs on work this person cannot read.
    const runs = await tx
      .select({
        runId: agentRuns.id,
        definitionId: agentDefinitions.id,
        assistantName: agentDefinitions.name,
        status: agentRuns.status,
        stopCode: agentRuns.stopCode,
        costMicros: agentRuns.costMicros,
        workStatus: workUnits.status,
      })
      .from(agentRuns)
      .innerJoin(workUnits, eq(workUnits.id, agentRuns.workUnitId))
      .innerJoin(agentVersions, eq(agentVersions.id, agentRuns.agentVersionId))
      .innerJoin(agentDefinitions, eq(agentDefinitions.id, agentVersions.definitionId))
      .where(
        and(
          isNull(agentRuns.parentRunId),
          gte(agentRuns.createdAt, from),
          lt(agentRuns.createdAt, to),
        ),
      )
      .limit(10_000);
    if (runs.length === 0) return [];
    const proposals = await tx
      .select({ runId: toolProposals.runId, approvalStatus: approvals.status })
      .from(toolProposals)
      .leftJoin(approvals, eq(approvals.id, toolProposals.approvalId))
      .where(
        inArray(
          toolProposals.runId,
          runs.map((run) => run.runId),
        ),
      );
    return summarizeAssistantRuns(runs, proposals);
  });
}
