// An assistant's track record (earned trust). For each published version, what its runs in the last 90
// days did, and a stage that says how much evidence there is. The stage is advice to the person who
// publishes assistants: nothing here loosens an approval or widens what an assistant may do. Each version
// starts its own record, because a new version can behave differently from the last.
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
import { and, desc, eq, gte, inArray, isNull } from 'drizzle-orm';
import { AppError } from '../errors';
import { idSchema } from '../ids';
import { summarizeAssistantRuns, type AssistantValue } from './value-report';

export const TRACK_RECORD_DAYS = 90;

/** The thresholds, in one place so the page can state them exactly. */
export const TRUST_RULES = {
  /** Fewer ended runs than this is too little to say anything. */
  minimumRuns: 10,
  /** Runs needed before a version can be called steady. */
  steadyRuns: 25,
  /** Share of ended runs that must have finished with an answer that passed its checks. */
  steadyFinishedShare: 0.8,
} as const;

export type TrustStage = 'new' | 'building' | 'steady' | 'needs_attention';

export type VersionRecord = AssistantValue & {
  versionId: string;
  versionNumber: number;
  publishedAt: Date;
  stage: TrustStage;
  /** Why the stage is what it is, in plain words, so nobody has to guess. */
  reasons: readonly string[];
};

/** Pure, so the rules are tested without a database. */
export function trustStage(record: AssistantValue): { stage: TrustStage; reasons: string[] } {
  const ended = record.runs - record.stillGoing;
  const reasons: string[] = [];
  if (record.approvalsTurnedDown > 0)
    reasons.push(
      `People turned down ${record.approvalsTurnedDown} of its ${record.approvalsAsked} requests.`,
    );
  if (record.stoppedByPerson > 0)
    reasons.push(`A person stopped ${record.stoppedByPerson} of its runs.`);
  if (ended >= TRUST_RULES.minimumRuns && reasons.length > 0)
    return { stage: 'needs_attention', reasons };
  if (ended < TRUST_RULES.minimumRuns)
    return {
      stage: 'new',
      reasons: [
        `${ended} of the ${TRUST_RULES.minimumRuns} ended runs needed before there is a record.`,
        ...reasons,
      ],
    };
  const share = record.finished / ended;
  if (ended >= TRUST_RULES.steadyRuns && share >= TRUST_RULES.steadyFinishedShare)
    return {
      stage: 'steady',
      reasons: [
        `${record.finished} of ${ended} ended runs finished with an answer that passed its checks, and nobody turned down a request or stopped a run.`,
      ],
    };
  return {
    stage: 'building',
    reasons: [
      `${record.finished} of ${ended} ended runs finished with an answer that passed its checks.`,
      ended < TRUST_RULES.steadyRuns
        ? `${TRUST_RULES.steadyRuns} ended runs are needed before it can be steady.`
        : `At least ${Math.round(TRUST_RULES.steadyFinishedShare * 100)}% need to finish that way before it can be steady.`,
    ],
  };
}

export async function getAssistantTrackRecord(
  database: AppDatabase,
  context: TenantContext,
  rawDefinitionId: string,
  now: Date = new Date(),
): Promise<{ assistantName: string; versions: VersionRecord[] }> {
  if (context.actorType !== 'user' || !can(context.role, 'agent.publish'))
    throw new AppError('FORBIDDEN');
  const definitionId = idSchema.safeParse(rawDefinitionId);
  if (!definitionId.success) throw new AppError('NOT_FOUND');
  const since = new Date(now.getTime() - TRACK_RECORD_DAYS * 86_400_000);
  return withTenantTx(database, context, async (tx) => {
    const [definition] = await tx
      .select({ name: agentDefinitions.name })
      .from(agentDefinitions)
      .where(eq(agentDefinitions.id, definitionId.data))
      .limit(1);
    if (!definition) throw new AppError('NOT_FOUND');
    const versions = await tx
      .select({
        id: agentVersions.id,
        versionNumber: agentVersions.versionNumber,
        publishedAt: agentVersions.publishedAt,
      })
      .from(agentVersions)
      .where(eq(agentVersions.definitionId, definitionId.data))
      .orderBy(desc(agentVersions.versionNumber))
      .limit(50);
    if (versions.length === 0) return { assistantName: definition.name, versions: [] };
    // Row-level security leaves out runs on work this person cannot read.
    const runs = await tx
      .select({
        runId: agentRuns.id,
        definitionId: agentRuns.agentVersionId,
        status: agentRuns.status,
        stopCode: agentRuns.stopCode,
        costMicros: agentRuns.costMicros,
        workStatus: workUnits.status,
      })
      .from(agentRuns)
      .innerJoin(workUnits, eq(workUnits.id, agentRuns.workUnitId))
      .where(
        and(
          isNull(agentRuns.parentRunId),
          gte(agentRuns.createdAt, since),
          inArray(
            agentRuns.agentVersionId,
            versions.map((version) => version.id),
          ),
        ),
      )
      .limit(10_000);
    const proposals = runs.length
      ? await tx
          .select({ runId: toolProposals.runId, approvalStatus: approvals.status })
          .from(toolProposals)
          .leftJoin(approvals, eq(approvals.id, toolProposals.approvalId))
          .where(
            inArray(
              toolProposals.runId,
              runs.map((run) => run.runId),
            ),
          )
      : [];
    // Grouped by version: the summary's key is the version here, not the assistant.
    const byVersion = new Map(
      summarizeAssistantRuns(
        runs.map((run) => ({ ...run, assistantName: definition.name })),
        proposals,
      ).map((row) => [row.definitionId, row]),
    );
    return {
      assistantName: definition.name,
      versions: versions.map((version) => {
        const row = byVersion.get(version.id) ?? emptyRecord(version.id, definition.name);
        return {
          ...row,
          versionId: version.id,
          versionNumber: version.versionNumber,
          publishedAt: version.publishedAt,
          ...trustStage(row),
        };
      }),
    };
  });
}

function emptyRecord(key: string, assistantName: string): AssistantValue {
  return {
    definitionId: key,
    assistantName,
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
}
