// A person's own conversation with assistants on one piece of work (ADR-046): what they said, beside the run
// each message started. Only their own messages, and only on work they can still read.
import {
  agentDefinitions,
  agentRuns,
  agentVersions,
  artifacts,
  runMessages,
  runOutputWrites,
  workArtifacts,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { AppError } from '../errors';
import { canonicalId, idSchema } from '../ids';
import { loadReadable } from '../work';

export const CHAT_HISTORY_LIMIT = 50;

export type ChatTurn = {
  runId: string;
  message: string;
  sentAt: Date;
  status: string;
  stopCode: string | null;
  endedAt: Date | null;
  assistantName: string;
  /** What the run saved on this work: an answer is kept only as a saved file (ADR-041 D4). */
  files: { id: string; name: string }[];
};

export async function listMyChat(
  database: AppDatabase,
  context: TenantContext,
  workUnitId: string,
): Promise<ChatTurn[]> {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  const parsed = idSchema.safeParse(workUnitId);
  if (!parsed.success) throw new AppError('NOT_FOUND');
  const work = canonicalId(parsed.data);
  return withTenantTx(database, context, async (tx) => {
    await loadReadable(tx, context, work);
    const rows = await tx
      .select({
        runId: runMessages.agentRunId,
        message: runMessages.body,
        sentAt: runMessages.createdAt,
        status: agentRuns.status,
        stopCode: agentRuns.stopCode,
        endedAt: agentRuns.endedAt,
        assistantName: agentDefinitions.name,
      })
      .from(runMessages)
      .innerJoin(agentRuns, eq(agentRuns.id, runMessages.agentRunId))
      .innerJoin(agentVersions, eq(agentVersions.id, agentRuns.agentVersionId))
      .innerJoin(agentDefinitions, eq(agentDefinitions.id, agentVersions.definitionId))
      .where(
        and(eq(runMessages.workUnitId, work), eq(runMessages.membershipId, context.membershipId)),
      )
      .orderBy(asc(runMessages.createdAt))
      .limit(CHAT_HISTORY_LIMIT);
    if (rows.length === 0) return [];
    // Only files the person can read now, finished and attached to this work.
    const saved = await tx
      .select({ runId: runOutputWrites.runId, id: artifacts.id, name: artifacts.name })
      .from(runOutputWrites)
      .innerJoin(
        artifacts,
        and(
          eq(artifacts.organizationId, runOutputWrites.organizationId),
          eq(artifacts.id, runOutputWrites.artifactId),
        ),
      )
      .innerJoin(
        workArtifacts,
        and(
          eq(workArtifacts.organizationId, artifacts.organizationId),
          eq(workArtifacts.artifactId, artifacts.id),
          eq(workArtifacts.workUnitId, work),
        ),
      )
      .where(
        and(
          inArray(
            runOutputWrites.runId,
            rows.map((row) => row.runId),
          ),
          eq(runOutputWrites.state, 'settled'),
        ),
      )
      .orderBy(asc(artifacts.name));
    return rows.map((row) => ({
      ...row,
      files: saved.filter((file) => file.runId === row.runId).map(({ id, name }) => ({ id, name })),
    }));
  });
}
