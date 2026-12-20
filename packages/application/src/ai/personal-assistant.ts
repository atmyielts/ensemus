// An assistant for every employee (ADR-079): the company's choice of which one, what each person calls theirs,
// and asking it. A request is an ordinary piece of work with an ordinary run on it, so every rule that holds
// any assistant (access, budgets, approvals, receipts, the stop button) holds this one, and nothing here is a
// second way to run one. What is new is who may ask: any active employee, for the company's personal
// assistant and no other.
import { agentSpecV1Schema } from '@ensemus/contracts/ai';
import {
  agentDefinitions,
  agentPublications,
  agentRuns,
  agentVersions,
  approvals,
  assistantSettings,
  externalActions,
  personalAssistants,
  runMessages,
  telegramSettings,
  toolProposals,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { AGENT_RUN_STATUSES, isTerminalAgentRun } from '@ensemus/domain/ai';
import {
  ASSISTANT_NAME_MAX,
  ASSISTANT_NOTES_MAX,
  REQUEST_AUDIENCES,
  audienceClass,
  titleOfRequest,
  type RequestAudience,
} from '@ensemus/domain/personal-assistant';
import { can } from '@ensemus/domain/policy';
import type { WorkState } from '@ensemus/domain/work-unit';
import { and, asc, desc, eq, gt, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { needsSecondPerson } from '../approvals';
import { AppError, foreignReference, pgCode } from '../errors';
import { reviseExternalActionInTx } from '../external-actions';
import { canonicalId, idSchema } from '../ids';
import { emailPayloadForRevisionInTx } from '../receipts';
import {
  applyTransition,
  auditAction,
  createScheduledWorkInTx,
  createWorkUnitInTx,
  loadChangeable,
} from '../work';
import { assistantMessage, readinessInTx, startMessageRunInTx } from './run-control';
import { isOwnAssistantApproval } from './self-approval';

const UNIQUE_VIOLATION = '23505';
const LIVE_RUNS = AGENT_RUN_STATUSES.filter((status) => !isTerminalAgentRun(status));

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

const onePlainLine = (text: string) =>
  [...text].every((ch) => {
    const code = ch.codePointAt(0)!;
    return code >= 32 && code !== 127;
  });

// --- The company's choice

export type AssistantSettings = {
  definitionId: string | null;
  selfApproveEmail: boolean;
  voiceTyping: boolean;
};

const NO_SETTINGS: AssistantSettings = {
  definitionId: null,
  selfApproveEmail: false,
  voiceTyping: false,
};

async function settingsInTx(tx: Tx): Promise<AssistantSettings> {
  const [row] = await tx
    .select({
      definitionId: assistantSettings.definitionId,
      selfApproveEmail: assistantSettings.selfApproveEmail,
      voiceTyping: assistantSettings.voiceTyping,
    })
    .from(assistantSettings);
  return row ?? NO_SETTINGS;
}

const publishedNow = () =>
  and(
    lte(agentPublications.activeFrom, sql`now()`),
    or(isNull(agentPublications.activeUntil), gt(agentPublications.activeUntil, sql`now()`)),
  );

/** The version of an assistant that is published now, if one is. */
async function publishedVersionInTx(tx: Tx, definitionId: string): Promise<string | null> {
  const [version] = await tx
    .select({ versionId: agentVersions.id })
    .from(agentPublications)
    .innerJoin(agentVersions, eq(agentVersions.id, agentPublications.versionId))
    .where(and(eq(agentVersions.definitionId, definitionId), publishedNow()))
    .orderBy(desc(agentPublications.activeFrom))
    .limit(1);
  return version?.versionId ?? null;
}

function mayEmail(spec: unknown): boolean {
  const parsed = agentSpecV1Schema.safeParse(spec);
  if (!parsed.success) return false;
  const { allow, deny } = parsed.data.tools;
  return allow.includes('email.send') && !(deny ?? []).includes('email.send');
}

export type AssistantChoice = { definitionId: string; name: string; canEmail: boolean };

export type AssistantSettingsView = AssistantSettings & {
  /** Every assistant published now, to choose from. */
  choices: readonly AssistantChoice[];
  /** Letting people approve their own is an owner's choice alone. */
  mayAllowOwnApproval: boolean;
};

export async function getAssistantSettings(
  database: AppDatabase,
  context: TenantContext,
): Promise<AssistantSettingsView> {
  assertPerson(context);
  if (!can(context.role, 'agent.publish')) throw new AppError('FORBIDDEN');
  return withTenantTx(database, context, async (tx) => {
    const published = await tx
      .select({
        definitionId: agentDefinitions.id,
        name: agentDefinitions.name,
        spec: agentVersions.spec,
      })
      .from(agentPublications)
      .innerJoin(agentVersions, eq(agentVersions.id, agentPublications.versionId))
      .innerJoin(agentDefinitions, eq(agentDefinitions.id, agentVersions.definitionId))
      .where(publishedNow())
      .orderBy(asc(agentDefinitions.name))
      .limit(200);
    const choices = new Map<string, AssistantChoice>();
    for (const { spec, ...row } of published)
      choices.set(row.definitionId, { ...row, canEmail: mayEmail(spec) });
    return {
      ...(await settingsInTx(tx)),
      choices: [...choices.values()],
      mayAllowOwnApproval: context.role === 'owner',
    };
  });
}

const settingsInput = z.strictObject({
  definitionId: idSchema.nullable(),
  selfApproveEmail: z.boolean(),
  voiceTyping: z.boolean(),
});

/**
 * Chooses the assistant everyone gets, or turns it off. An admin may choose; only an owner may let people
 * approve their own assistant's email. Choosing another assistant while that is on is the same decision, so an
 * admin's change turns it off instead of carrying it over (0936 refuses anything else).
 */
export async function setAssistantSettings(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof settingsInput>,
): Promise<AssistantSettings> {
  assertPerson(context);
  if (!can(context.role, 'agent.publish')) throw new AppError('FORBIDDEN');
  const parsed = settingsInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const owner = context.role === 'owner';
  return withTenantTx(database, context, async (tx) => {
    const before = await settingsInTx(tx);
    const definitionId = parsed.data.definitionId && canonicalId(parsed.data.definitionId);
    if (definitionId && !(await publishedVersionInTx(tx, definitionId))) throw foreignReference();
    const wantsOwn = definitionId !== null && parsed.data.selfApproveEmail;
    if (wantsOwn && !owner && !before.selfApproveEmail) throw new AppError('FORBIDDEN');
    const next: AssistantSettings = {
      definitionId,
      selfApproveEmail: wantsOwn && (owner || before.definitionId === definitionId),
      voiceTyping: parsed.data.voiceTyping,
    };
    const stamp = { updatedByMembershipId: context.membershipId, updatedAt: new Date() };
    await tx
      .insert(assistantSettings)
      .values({ organizationId: context.organizationId, ...next, ...stamp })
      .onConflictDoUpdate({
        target: assistantSettings.organizationId,
        set: { ...next, ...stamp },
      });
    // One switch for both places a voice is listened to. The alert sender reads its own settings row (0937).
    await tx
      .insert(telegramSettings)
      .values({ organizationId: context.organizationId, voice: next.voiceTyping, ...stamp })
      .onConflictDoUpdate({
        target: telegramSettings.organizationId,
        set: { voice: next.voiceTyping, ...stamp },
      });
    if (before.definitionId !== next.definitionId)
      await auditAction(
        tx,
        context,
        'personal_assistant.chosen',
        next.definitionId ? `agent_definition:${next.definitionId}` : 'personal_assistant:none',
      );
    if (before.selfApproveEmail !== next.selfApproveEmail)
      await auditAction(
        tx,
        context,
        'personal_assistant.own_approval_set',
        'personal_assistant:email',
        next.selfApproveEmail ? 'ON' : 'OFF',
      );
    if (before.voiceTyping !== next.voiceTyping)
      await auditAction(
        tx,
        context,
        'personal_assistant.voice_typing_set',
        'personal_assistant:voice',
        next.voiceTyping ? 'ON' : 'OFF',
      );
    return next;
  });
}

// --- One person's own

/** Why nobody can be asked right now. `null` is ready. */
export type AssistantUnavailable =
  'NOT_CHOSEN' | 'NOT_PUBLISHED' | 'MODEL_PROFILE_NOT_ACTIVE' | 'BUDGET_NOT_CONFIGURED';

export type MyAssistant = {
  unavailable: AssistantUnavailable | null;
  /** What this person calls theirs, or null for the ordinary name. */
  name: string | null;
  notes: string | null;
  voiceTyping: boolean;
  /** Everyday email their assistant writes comes to them to approve. */
  approvesOwnEmail: boolean;
};

export async function getMyAssistant(
  database: AppDatabase,
  context: TenantContext,
): Promise<MyAssistant> {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const settings = await settingsInTx(tx);
    const [mine] = await tx
      .select({ name: personalAssistants.name, notes: personalAssistants.notes })
      .from(personalAssistants)
      .where(eq(personalAssistants.membershipId, context.membershipId));
    const versionId = settings.definitionId
      ? await publishedVersionInTx(tx, settings.definitionId)
      : null;
    const unavailable: AssistantUnavailable | null = !settings.definitionId
      ? 'NOT_CHOSEN'
      : !versionId
        ? 'NOT_PUBLISHED'
        : await readinessInTx(tx, versionId);
    return {
      unavailable,
      name: mine?.name ?? null,
      notes: mine?.notes ?? null,
      voiceTyping: settings.voiceTyping,
      approvesOwnEmail: settings.selfApproveEmail && !(await needsSecondPerson(tx, 'email.send')),
    };
  });
}

const mineInput = z.strictObject({
  name: z.string().trim().max(ASSISTANT_NAME_MAX).refine(onePlainLine),
  notes: z
    .string()
    .trim()
    .max(ASSISTANT_NOTES_MAX)
    .refine((text) => text.split(/[\r\n\t]/).every(onePlainLine)),
});

/** Names your own assistant and says how you like it to work. Empty puts back the ordinary name, or nothing. */
export async function setMyAssistant(
  database: AppDatabase,
  context: TenantContext,
  raw: { name: string; notes: string },
): Promise<void> {
  assertPerson(context);
  const parsed = mineInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const values = {
    name: parsed.data.name || null,
    notes: parsed.data.notes || null,
    updatedAt: new Date(),
  };
  await withTenantTx(database, context, (tx) =>
    tx
      .insert(personalAssistants)
      .values({
        organizationId: context.organizationId,
        membershipId: context.membershipId,
        ...values,
      })
      .onConflictDoUpdate({
        target: [personalAssistants.organizationId, personalAssistants.membershipId],
        set: values,
      }),
  );
}

// --- Asking

const askInput = z.strictObject({
  message: assistantMessage,
  audience: z.enum(REQUEST_AUDIENCES),
  /** A key the form holds, so pressing Send twice asks once. */
  requestKey: idSchema,
});

async function chosenVersionInTx(tx: Tx): Promise<string> {
  const { definitionId } = await settingsInTx(tx);
  const versionId = definitionId && (await publishedVersionInTx(tx, definitionId));
  if (!versionId) throw new AppError('INVALID_STATE');
  return versionId;
}

async function myMessageOn(tx: Tx, context: TenantContext, workUnitId: string) {
  const [mine] = await tx
    .select({ agentRunId: runMessages.agentRunId })
    .from(runMessages)
    .where(
      and(
        eq(runMessages.workUnitId, workUnitId),
        eq(runMessages.membershipId, context.membershipId),
      ),
    )
    .limit(1);
  return mine ?? null;
}

const busy = (error: unknown): never => {
  if (pgCode(error) === UNIQUE_VIOLATION) throw new AppError('AGENT_RUN_ACTIVE');
  throw error;
};

/** Asks your own assistant for something new: a piece of work, its run and your words, all or none. */
export async function askMyAssistant(
  database: AppDatabase,
  context: TenantContext,
  raw: { message: unknown; audience: RequestAudience; requestKey: string },
): Promise<{ workUnitId: string; agentRunId: string }> {
  assertPerson(context);
  const parsed = askInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const { message, audience, requestKey } = parsed.data;
  return withTenantTx(database, context, async (tx) => {
    const agentVersionId = await chosenVersionInTx(tx);
    const work = await createWorkUnitInTx(tx, context, {
      title: titleOfRequest(message),
      objective: message,
      classification: audienceClass(audience),
      requestKey,
    });
    // A second press of Send made no second piece of work, and its run is the one already there.
    const already = await myMessageOn(tx, context, work.id);
    if (already) return { workUnitId: work.id, agentRunId: already.agentRunId };
    const run = await startMessageRunInTx(tx, context, {
      workUnitId: work.id,
      agentVersionId,
      message,
    });
    return { workUnitId: work.id, agentRunId: run.id };
  }).catch(busy);
}

/** Where work has to go before it can be asked about again. Work stopped for good is not here. */
const GOES_ROUND_AGAIN: Partial<Record<WorkState, WorkState>> = {
  verifying: 'running',
  completed: 'ready',
  failed: 'ready',
};

/**
 * Says the next thing in a conversation you started. Work that was finished, or waits to be looked at, goes
 * round again first, as it would for anybody, and work somebody stopped for good stays stopped.
 */
export async function replyToMyAssistant(
  database: AppDatabase,
  context: TenantContext,
  raw: { workUnitId: string; message: unknown },
): Promise<{ agentRunId: string }> {
  assertPerson(context);
  const workId = idSchema.safeParse(raw.workUnitId);
  const message = assistantMessage.safeParse(raw.message);
  if (!workId.success || !message.success) throw new AppError('INVALID_INPUT');
  const workUnitId = canonicalId(workId.data);
  return withTenantTx(database, context, async (tx) => {
    const agentVersionId = await chosenVersionInTx(tx);
    if (!(await myMessageOn(tx, context, workUnitId))) throw new AppError('NOT_FOUND');
    const work = await loadChangeable(tx, context, workUnitId);
    const to = GOES_ROUND_AGAIN[work.status as WorkState];
    if (to) {
      // Checked before the work moves: a run still ending keeps hold of it until it has.
      const [live] = await tx
        .select({ id: agentRuns.id })
        .from(agentRuns)
        .where(and(eq(agentRuns.workUnitId, workUnitId), inArray(agentRuns.status, LIVE_RUNS)))
        .limit(1);
      if (live) throw new AppError('AGENT_RUN_ACTIVE');
      await applyTransition(tx, context, work, to, { reason: 'Asked the assistant again' });
    }
    const run = await startMessageRunInTx(tx, context, {
      workUnitId,
      agentVersionId,
      message: message.data,
    });
    return { agentRunId: run.id };
  }).catch(busy);
}

/**
 * The same request from a person's own linked Telegram chat, carried out by the platform worker as them
 * (ADR-052). Always the company's everyday class: a chat has nowhere to say otherwise. The database lets the
 * worker write these words only because they are that person's own pending command (0937).
 */
export async function askMyAssistantFromChat(
  database: AppDatabase,
  context: TenantContext,
  raw: { message: string; requestKey: string },
): Promise<{ workUnitId: string }> {
  if (context.actorType !== 'delegated') throw new AppError('FORBIDDEN');
  const message = assistantMessage.safeParse(raw.message);
  if (!message.success) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const agentVersionId = await chosenVersionInTx(tx);
    const workUnitId = await createScheduledWorkInTx(tx, context, {
      title: titleOfRequest(message.data),
      objective: message.data,
      requestKey: raw.requestKey,
    });
    await startMessageRunInTx(tx, context, {
      workUnitId,
      agentVersionId,
      message: message.data,
    });
    return { workUnitId };
  }).catch(busy);
}

/** What a chat's `/yes` would do now: the words 0937 finds for this pending command, or null. */
export async function heardWordsFor(
  database: AppDatabase,
  context: TenantContext,
  commandId: string,
): Promise<string | null> {
  if (context.actorType !== 'delegated') throw new AppError('FORBIDDEN');
  return withTenantTx(database, context, async (tx) => {
    const found = await tx.execute<{ words: string | null }>(
      sql`select platform.telegram_asked_words(${canonicalId(commandId)}) as words`,
    );
    return found.rows[0]?.words ?? null;
  });
}

/** Says a piece of your own assistant's work is done, from the conversation itself. */
export async function finishMyConversation(
  database: AppDatabase,
  context: TenantContext,
  rawWorkUnitId: string,
): Promise<void> {
  assertPerson(context);
  const parsed = idSchema.safeParse(rawWorkUnitId);
  if (!parsed.success) throw new AppError('NOT_FOUND');
  await withTenantTx(database, context, async (tx) => {
    const work = await loadChangeable(tx, context, canonicalId(parsed.data));
    if (!(await myMessageOn(tx, context, work.id))) throw new AppError('NOT_FOUND');
    if (work.status !== 'completed') await applyTransition(tx, context, work, 'completed');
  });
}

// --- Changing a draft before it goes

const draftEdit = z.strictObject({
  externalActionId: idSchema,
  expectedVersion: z.number().int().positive(),
  to: z.array(z.email().max(254)).min(1).max(50),
  subject: z.string().trim().min(1).max(200).refine(onePlainLine),
  body: z.string().trim().min(1).max(50_000),
});

/**
 * Puts your own words in an email your assistant wrote and that still waits for its approval. As with any
 * change, that is a new message with a new approval, and the old one can never be sent. The assistant's run
 * goes on waiting, now for this one, so it still ends with a receipt. Who is asked does not change: you, where
 * your company lets you approve your own, and otherwise the same second person as before.
 */
export async function editAssistantEmail(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof draftEdit>,
): Promise<{ approvalId: string; externalActionId: string }> {
  assertPerson(context);
  const parsed = draftEdit.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const input = parsed.data;
  const externalActionId = canonicalId(input.externalActionId);
  return withTenantTx(database, context, async (tx) => {
    const [draft] = await tx
      .select({
        proposalId: toolProposals.id,
        initiator: agentRuns.initiatorMembershipId,
        payload: externalActions.payload,
        approvalId: approvals.id,
        approver: approvals.approverMembershipId,
        toolName: approvals.toolName,
      })
      .from(externalActions)
      .innerJoin(toolProposals, eq(toolProposals.externalActionId, externalActions.id))
      .innerJoin(agentRuns, eq(agentRuns.id, toolProposals.runId))
      .innerJoin(approvals, eq(approvals.id, externalActions.approvalId))
      .where(eq(externalActions.id, externalActionId));
    if (!draft || draft.initiator !== context.membershipId || draft.toolName !== 'email.send')
      throw new AppError('NOT_FOUND');
    const mine = draft.approver === context.membershipId;
    const ownAssistant =
      mine &&
      (await isOwnAssistantApproval(tx, {
        id: draft.approvalId,
        toolName: draft.toolName,
        approverMembershipId: draft.approver,
      }));
    if (mine && !ownAssistant) throw new AppError('APPROVAL_SELF_APPROVAL');
    // Copies, blind copies and where replies go stay as they were drafted. They are shown beside the form.
    const { from: _from, ...kept } = draft.payload as Record<string, unknown>;
    const revised = await reviseExternalActionInTx(tx, context, {
      externalActionId,
      expectedVersion: input.expectedVersion,
      payload: await emailPayloadForRevisionInTx(tx, context, externalActionId, {
        ...kept,
        to: input.to,
        subject: input.subject,
        text_body: input.body,
      }),
      approverMembershipId: draft.approver,
      ownAssistant,
    });
    const moved = await tx
      .update(toolProposals)
      .set({
        approvalId: revised.approvalId,
        externalActionId: revised.externalActionId,
        updatedAt: new Date(),
      })
      .where(eq(toolProposals.id, draft.proposalId))
      .returning({ id: toolProposals.id });
    if (moved.length !== 1) throw new AppError('EXTERNAL_ACTION_NOT_EDITABLE');
    await auditAction(
      tx,
      context,
      'assistant_draft.edited',
      `external_action:${revised.externalActionId}`,
    );
    return { approvalId: revised.approvalId, externalActionId: revised.externalActionId };
  });
}

// --- What is going on

export type Conversation = {
  workUnitId: string;
  title: string;
  lastMessageAt: Date;
  workStatus: string;
  /** Something their assistant wrote waits for an answer, from whoever is looking or from someone else. */
  waiting: 'me' | 'someone' | null;
  working: boolean;
};

/** This person's latest conversations, newest first. Only work they can still read. */
export async function listMyConversations(
  database: AppDatabase,
  context: TenantContext,
  limit = 20,
): Promise<readonly Conversation[]> {
  assertPerson(context);
  return withTenantTx(database, context, (tx) =>
    conversationsInTx(tx, context, context.membershipId, limit),
  );
}

/** One person's conversations, as far as whoever is asking may read them: 0936 decides that, not this. */
export async function conversationsInTx(
  tx: Tx,
  context: TenantContext,
  personMembershipId: string,
  limit: number,
): Promise<readonly Conversation[]> {
  const last = sql<string>`max(${runMessages.createdAt})`;
  const rows = await tx
    .select({
      workUnitId: workUnits.id,
      title: workUnits.title,
      workStatus: workUnits.status,
      last,
    })
    .from(runMessages)
    .innerJoin(workUnits, eq(workUnits.id, runMessages.workUnitId))
    .where(eq(runMessages.membershipId, personMembershipId))
    .groupBy(workUnits.id, workUnits.title, workUnits.status)
    .orderBy(desc(last))
    .limit(Math.min(Math.max(1, limit), 100));
  if (rows.length === 0) return [];
  const ids = rows.map((row) => row.workUnitId);
  const open = await tx
    .select({ workUnitId: approvals.workUnitId, approver: approvals.approverMembershipId })
    .from(approvals)
    .where(
      and(
        inArray(approvals.workUnitId, ids),
        eq(approvals.status, 'pending'),
        gt(approvals.expiresAt, sql`now()`),
      ),
    );
  const live = await tx
    .select({ workUnitId: agentRuns.workUnitId })
    .from(agentRuns)
    .where(
      and(
        inArray(agentRuns.workUnitId, ids),
        eq(agentRuns.initiatorMembershipId, personMembershipId),
        inArray(agentRuns.status, LIVE_RUNS),
      ),
    );
  const approver = new Map(open.map((row) => [row.workUnitId, row.approver]));
  const working = new Set(live.map((row) => row.workUnitId));
  return rows.map(({ last: at, ...row }) => {
    const asked = approver.get(row.workUnitId);
    return {
      ...row,
      lastMessageAt: new Date(at),
      waiting: asked ? (asked === context.membershipId ? 'me' : 'someone') : null,
      working: working.has(row.workUnitId),
    };
  });
}
