// What was said between a person and their assistants, and what came of it (ADR-079 D5): their words, the files
// the run saved, what company knowledge it was given, and anything it asked to send, with who approved it.
// The person reads their own. An owner or admin may read anybody's from the day every box began to say so, only
// on work they can read themselves, and each time they open one it is written in the audit record.
import {
  agentDefinitions,
  agentRuns,
  agentVersions,
  approvals,
  artifacts,
  externalActions,
  knowledgeDocuments,
  knowledgeEvidenceItems,
  knowledgeEvidencePackages,
  memberships,
  runMessages,
  runOutputWrites,
  toolProposals,
  users,
  withTenantTx,
  workArtifacts,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { effectiveApprovalStatus } from '@ensemus/domain/approval';
import { can } from '@ensemus/domain/policy';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { AppError } from '../errors';
import { canonicalId, idSchema } from '../ids';
import { auditAction, loadReadable } from '../work';
import { conversationsInTx, type Conversation } from './personal-assistant';

export const CONVERSATION_TURNS = 50;
const PEOPLE_LIMIT = 500;

export type ConversationAction = {
  externalActionId: string;
  toolName: string;
  payload: unknown;
  status: string;
  version: number;
  approvalId: string | null;
  approvalStatus: string | null;
  approvalHash: string | null;
  approverMembershipId: string | null;
  approverName: string | null;
  decidedAt: Date | null;
  updatedAt: Date;
};

export type ConversationTurn = {
  agentRunId: string;
  message: string;
  sentAt: Date;
  status: string;
  stopCode: string | null;
  endedAt: Date | null;
  assistantName: string;
  /** What the run saved on this work: an answer is kept only as a saved file (ADR-041 D4). */
  files: readonly { id: string; name: string; mimeType: string; sizeBytes: number }[];
  /** Company documents this run was given, that whoever is reading may open. */
  sources: readonly { sourceId: string; title: string }[];
  /** What it asked to change outside, as it stands now. */
  actions: readonly ConversationAction[];
};

export type ConversationView = {
  work: { id: string; title: string; status: string; classification: string };
  person: { membershipId: string; name: string };
  turns: readonly ConversationTurn[];
};

async function nameOf(tx: Tx, membershipId: string): Promise<string | null> {
  const [row] = await tx
    .select({ name: users.name })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.id, membershipId));
  return row?.name ?? null;
}

async function readConversation(
  tx: Tx,
  context: TenantContext,
  workUnitId: string,
  personMembershipId: string,
): Promise<ConversationView> {
  const work = await loadReadable(tx, context, workUnitId);
  // The latest ones, put back in the order they were said.
  const said = (
    await tx
      .select({
        agentRunId: runMessages.agentRunId,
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
        and(eq(runMessages.workUnitId, work.id), eq(runMessages.membershipId, personMembershipId)),
      )
      .orderBy(desc(runMessages.createdAt))
      .limit(CONVERSATION_TURNS)
  ).reverse();
  // Nobody learns that a conversation exists from being refused it.
  if (said.length === 0) throw new AppError('NOT_FOUND');
  const runIds = said.map((turn) => turn.agentRunId);

  const files = await tx
    .select({
      runId: runOutputWrites.runId,
      id: artifacts.id,
      name: artifacts.name,
      mimeType: artifacts.mimeType,
      sizeBytes: artifacts.sizeBytes,
    })
    .from(runOutputWrites)
    .innerJoin(artifacts, eq(artifacts.id, runOutputWrites.artifactId))
    .innerJoin(
      workArtifacts,
      and(eq(workArtifacts.artifactId, artifacts.id), eq(workArtifacts.workUnitId, work.id)),
    )
    .where(and(inArray(runOutputWrites.runId, runIds), eq(runOutputWrites.state, 'settled')))
    .orderBy(asc(artifacts.name));

  // Named only to somebody who could open them: the run may have been shown more than its reader can see.
  const sources = await tx
    .selectDistinct({
      runId: knowledgeEvidencePackages.runId,
      sourceId: knowledgeDocuments.sourceId,
      title: knowledgeDocuments.title,
    })
    .from(knowledgeEvidencePackages)
    .innerJoin(
      knowledgeEvidenceItems,
      eq(knowledgeEvidenceItems.packageId, knowledgeEvidencePackages.id),
    )
    .innerJoin(knowledgeDocuments, eq(knowledgeDocuments.id, knowledgeEvidenceItems.documentId))
    .where(
      and(
        inArray(knowledgeEvidencePackages.runId, runIds),
        sql`${knowledgeDocuments.sourceId} in (select knowledge.readable_source_ids(app.current_membership_id()))`,
      ),
    )
    .orderBy(asc(knowledgeDocuments.title))
    .limit(200);

  const actions = await tx
    .select({
      runId: toolProposals.runId,
      externalActionId: externalActions.id,
      toolName: externalActions.toolName,
      payload: externalActions.payload,
      status: externalActions.status,
      version: externalActions.version,
      updatedAt: externalActions.updatedAt,
      approvalId: approvals.id,
      approvalStatus: approvals.status,
      approvalHash: approvals.actionHash,
      expiresAt: approvals.expiresAt,
      approverMembershipId: approvals.approverMembershipId,
      approverName: users.name,
      decidedAt: approvals.decidedAt,
    })
    .from(toolProposals)
    .innerJoin(externalActions, eq(externalActions.id, toolProposals.externalActionId))
    .leftJoin(approvals, eq(approvals.id, externalActions.approvalId))
    .leftJoin(memberships, eq(memberships.id, approvals.approverMembershipId))
    .leftJoin(users, eq(users.id, memberships.userId))
    .where(inArray(toolProposals.runId, runIds))
    .orderBy(asc(externalActions.createdAt));

  const now = new Date();
  return {
    work: {
      id: work.id,
      title: work.title,
      status: work.status,
      classification: work.classification,
    },
    person: {
      membershipId: personMembershipId,
      name: (await nameOf(tx, personMembershipId)) ?? '',
    },
    turns: said.map((turn) => ({
      ...turn,
      files: files
        .filter((file) => file.runId === turn.agentRunId)
        .map(({ runId: _run, ...file }) => file),
      sources: sources
        .filter((source) => source.runId === turn.agentRunId)
        .map(({ sourceId, title }) => ({ sourceId, title })),
      actions: actions
        .filter((action) => action.runId === turn.agentRunId)
        .map(({ runId: _run, expiresAt, ...action }) => ({
          ...action,
          approvalStatus:
            action.approvalStatus && expiresAt
              ? effectiveApprovalStatus({ status: action.approvalStatus, expiresAt }, now)
              : null,
        })),
    })),
  };
}

const idOrMissing = (raw: string) => {
  const parsed = idSchema.safeParse(raw);
  if (!parsed.success) throw new AppError('NOT_FOUND');
  return canonicalId(parsed.data);
};

/** Your own conversation on one piece of work. */
export async function getMyConversation(
  database: AppDatabase,
  context: TenantContext,
  workUnitId: string,
): Promise<ConversationView> {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  const id = idOrMissing(workUnitId);
  return withTenantTx(database, context, (tx) =>
    readConversation(tx, context, id, context.membershipId),
  );
}

// --- Owners and admins

function assertReviewer(context: TenantContext) {
  if (context.actorType !== 'user' || !can(context.role, 'agent.stop'))
    throw new AppError('FORBIDDEN');
}

export type PersonWithConversations = {
  membershipId: string;
  name: string;
  active: boolean;
  conversations: number;
  lastMessageAt: Date;
};

/**
 * Who has spoken to assistants, with how much and when, and not a word of what was said. Counted from what
 * the reader could open, so restricted work they are not on does not show even as a number.
 */
export async function listPeopleWithConversations(
  database: AppDatabase,
  context: TenantContext,
): Promise<readonly PersonWithConversations[]> {
  assertReviewer(context);
  return withTenantTx(database, context, async (tx) => {
    const last = sql<string>`max(${runMessages.createdAt})`;
    const rows = await tx
      .select({
        membershipId: runMessages.membershipId,
        name: users.name,
        status: memberships.status,
        conversations: sql<number>`count(distinct ${runMessages.workUnitId})::int`,
        last,
      })
      .from(runMessages)
      .innerJoin(memberships, eq(memberships.id, runMessages.membershipId))
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(runMessages.reviewable, true))
      .groupBy(runMessages.membershipId, users.name, memberships.status)
      .orderBy(desc(last))
      .limit(PEOPLE_LIMIT);
    return rows.map(({ last: at, status, ...row }) => ({
      ...row,
      active: status === 'active',
      lastMessageAt: new Date(at),
    }));
  });
}

/** One person's conversations, by title. Opening the list is on the record too: it says what they work on. */
export async function reviewConversationsOf(
  database: AppDatabase,
  context: TenantContext,
  membershipId: string,
): Promise<{ name: string; conversations: readonly Conversation[] }> {
  assertReviewer(context);
  const person = idOrMissing(membershipId);
  return withTenantTx(database, context, async (tx) => {
    const name = await nameOf(tx, person);
    if (name === null) throw new AppError('NOT_FOUND');
    const conversations = await conversationsInTx(tx, context, person, 100);
    if (person !== context.membershipId)
      await auditAction(tx, context, 'assistant_conversations.listed', `membership:${person}`);
    return { name, conversations };
  });
}

/**
 * One conversation of somebody else's. The audit entry is written in the same transaction as the read, so
 * there is no way to have read it without one. It names the person and the work, and none of the words.
 */
export async function reviewConversation(
  database: AppDatabase,
  context: TenantContext,
  input: { membershipId: string; workUnitId: string },
): Promise<ConversationView> {
  assertReviewer(context);
  const person = idOrMissing(input.membershipId);
  const workUnitId = idOrMissing(input.workUnitId);
  return withTenantTx(database, context, async (tx) => {
    const view = await readConversation(tx, context, workUnitId, person);
    if (person !== context.membershipId) {
      // One reference to a record, so two records: whose conversation, and about which work.
      await auditAction(tx, context, 'assistant_conversation.read', `membership:${person}`);
      await auditAction(tx, context, 'assistant_conversation.read', `work_unit:${workUnitId}`);
    }
    return view;
  });
}
