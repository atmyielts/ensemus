// Working from Telegram (ADR-052), the platform worker's half. The alert sender queues what a chat sends
// (0900), and the worker carries each command out here, as that person, with what they may do now. Nothing
// here talks to Telegram: replies go to an outbox the alert sender delivers. The web tier's half, the
// company's and each person's choices, is telegram-work.ts.
import {
  approvals,
  telegramCommandChats,
  telegramCommands,
  telegramOutbox,
  telegramRefs,
  telegramSettings,
  TenantAccessDenied,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { createDelegatedContext, withStandingInstruction } from '@ensemus/database/service';
import {
  DONE_TEXT,
  LIST_LIMIT,
  REF_TTL_MS,
  TELEGRAM_HELP,
  heardText,
  listText,
  newRefCode,
  refusalText,
  type ListedItem,
  type TelegramCommandKind,
  type TelegramRefusal,
} from '@ensemus/domain/telegram-commands';
import { TERMINAL_STATES } from '@ensemus/domain/work-unit';
import { and, asc, eq, gt, inArray, lte, notInArray, sql } from 'drizzle-orm';
import { askMyAssistantFromChat, heardWordsFor } from './ai/personal-assistant';
import { decidableInChat, decideApprovalFromChat } from './approvals';
import { AppError } from './errors';
import { visibleTo, createScheduledWorkInTx } from './work';
import { addDelegatedWorkComment } from './work-comments';

/** How many queued commands one company's pass carries out. The rest wait for the next pass. */
const PASS_LIMIT = 50;

// --- The platform worker's half

type PendingCommand = typeof telegramCommands.$inferSelect;

type Outcome = { status: 'done' | 'refused'; code: string; reply: string };

const refused = (code: TelegramRefusal): Outcome => ({
  status: 'refused',
  code,
  reply: refusalText(code),
});

/** An application refusal, as what the person is told. */
function refusalOf(error: unknown): TelegramRefusal {
  if (error instanceof TenantAccessDenied) return 'PERSON_LEFT';
  if (!(error instanceof AppError)) return 'FAILED';
  switch (error.code) {
    case 'DECIDE_IN_APP':
      return 'DECIDE_ON_WEB';
    case 'APPROVAL_STALE':
    case 'INVALID_STATE':
    case 'VERSION_CONFLICT':
      return 'STALE';
    case 'FORBIDDEN':
    case 'NOT_FOUND':
      return 'NOT_ALLOWED';
    default:
      // Includes an approval no longer pending, already decided or overdue.
      return error.code.startsWith('APPROVAL_') ? 'STALE' : 'FAILED';
  }
}

async function findRef(tx: Tx, command: PendingCommand, now: Date) {
  if (!command.refCode) return null;
  const [ref] = await tx
    .select()
    .from(telegramRefs)
    .where(
      and(eq(telegramRefs.channelId, command.channelId), eq(telegramRefs.code, command.refCode)),
    );
  if (!ref) return { missing: 'REF_UNKNOWN' as const };
  if (ref.expiresAt <= now) return { missing: 'REF_EXPIRED' as const };
  return { ref };
}

/**
 * What waits for this person, with a fresh code each. Only steps decidable in a chat get a code. The worker
 * reads it as itself, holding each row to what the person can read, and confidential work is left out:
 * its title never goes to Telegram (ADR-052 D4).
 */
async function list(
  database: AppDatabase,
  service: TenantContext,
  person: TenantContext,
  command: PendingCommand,
  now: Date,
): Promise<Outcome> {
  const found = await withTenantTx(database, service, async (tx) => {
    const waiting = await tx
      .select({
        id: approvals.id,
        workUnitId: approvals.workUnitId,
        toolName: approvals.toolName,
        actionHash: approvals.actionHash,
        workTitle: workUnits.title,
        classification: workUnits.classification,
      })
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .where(
        and(
          eq(approvals.approverMembershipId, person.membershipId),
          eq(approvals.status, 'pending'),
          gt(approvals.expiresAt, now),
          visibleTo(person),
        ),
      )
      .orderBy(asc(approvals.expiresAt))
      .limit(LIST_LIMIT);
    const mine = await tx
      .select({ id: workUnits.id, title: workUnits.title, dueAt: workUnits.dueAt })
      .from(workUnits)
      .where(
        and(
          eq(workUnits.ownerMembershipId, person.membershipId),
          notInArray(workUnits.status, [...TERMINAL_STATES]),
          inArray(workUnits.classification, ['public', 'internal']),
          visibleTo(person),
        ),
      )
      .orderBy(sql`${workUnits.dueAt} asc nulls last`, asc(workUnits.createdAt))
      .limit(LIST_LIMIT);
    return { waiting, mine };
  });
  const items: ListedItem[] = [];
  const refs: Array<typeof telegramRefs.$inferInsert> = [];
  const expiresAt = new Date(now.getTime() + REF_TTL_MS);
  const taken = new Set<string>();
  const code = () => {
    let next = newRefCode();
    while (taken.has(next)) next = newRefCode();
    taken.add(next);
    return next;
  };
  let elsewhere = 0;
  for (const step of found.waiting) {
    if (!decidableInChat(step)) {
      elsewhere += 1;
      continue;
    }
    const ref = code();
    items.push({ kind: 'approval', ref, workTitle: step.workTitle, step: step.toolName });
    refs.push({
      organizationId: service.organizationId,
      channelId: command.channelId,
      code: ref,
      targetKind: 'approval',
      targetId: step.id,
      workUnitId: step.workUnitId,
      shownHash: step.actionHash,
      expiresAt,
    });
  }
  for (const work of found.mine) {
    if (items.length >= LIST_LIMIT) break;
    const ref = code();
    items.push({
      kind: 'work',
      ref,
      workTitle: work.title,
      dueOn: work.dueAt ? work.dueAt.toISOString().slice(0, 10) : null,
    });
    refs.push({
      organizationId: service.organizationId,
      channelId: command.channelId,
      code: ref,
      targetKind: 'work',
      targetId: work.id,
      workUnitId: work.id,
      expiresAt,
    });
  }
  await withTenantTx(database, service, async (tx) => {
    // Codes from an earlier list are replaced, so one chat never holds two meanings for a code.
    await tx.delete(telegramRefs).where(eq(telegramRefs.channelId, command.channelId));
    if (refs.length > 0) await tx.insert(telegramRefs).values(refs);
  });
  const note = elsewhere > 0 ? `\n${elsewhere} more need a decision in Ensemus itself.` : '';
  return { status: 'done', code: 'LISTED', reply: listText(items) + note };
}

async function carryOut(
  database: AppDatabase,
  service: TenantContext,
  command: PendingCommand,
  now: Date,
): Promise<Outcome> {
  const kind = command.kind as TelegramCommandKind;
  if (kind === 'help') return { status: 'done', code: 'HELP', reply: TELEGRAM_HELP };
  const allowed = await withTenantTx(database, service, async (tx) => {
    const [setting] = await tx.select().from(telegramSettings);
    // The worker cannot read a linked chat, only ask whether this one is still its person's own (0916).
    const [chat] = await tx
      .select({
        live: sql<boolean>`platform.telegram_chat_live(${telegramCommandChats.channelId}, ${telegramCommandChats.membershipId})`,
      })
      .from(telegramCommandChats)
      .where(
        and(
          eq(telegramCommandChats.channelId, command.channelId),
          eq(telegramCommandChats.membershipId, command.membershipId),
        ),
      );
    const ref = await findRef(tx, command, now);
    return { on: Boolean(setting?.workInTelegram && chat?.live), ref };
  });
  if (!allowed.on) return refused('NOT_ENABLED');

  let person: TenantContext;
  try {
    person = await createDelegatedContext(database, service.organizationId, command.membershipId);
  } catch (error) {
    if (error instanceof TenantAccessDenied) return refused('PERSON_LEFT');
    throw error;
  }

  try {
    if (kind === 'list') return await list(database, service, person, command, now);
    if (kind === 'new') {
      await withTenantTx(database, person, (tx) =>
        createScheduledWorkInTx(tx, person, { title: command.body ?? '', requestKey: command.id }),
      );
      return { status: 'done', code: 'CREATED', reply: DONE_TEXT.new };
    }
    // Said back, and nothing more: only a /yes after it does anything.
    if (kind === 'heard')
      return { status: 'done', code: 'HEARD', reply: heardText(command.body ?? '') };
    if (kind === 'ask' || kind === 'yes') {
      const asking = withStandingInstruction(person, { kind: 'telegram', ref: command.id });
      const message =
        kind === 'ask' ? command.body : await heardWordsFor(database, asking, command.id);
      if (!message) return refused('NOTHING_HEARD');
      try {
        await askMyAssistantFromChat(database, asking, { message, requestKey: command.id });
      } catch (error) {
        // None chosen, none published, its model off or no budget: the person can do nothing about any of them.
        if (
          error instanceof AppError &&
          ['INVALID_STATE', 'MODEL_PROFILE_NOT_ACTIVE', 'BUDGET_NOT_CONFIGURED'].includes(
            error.code,
          )
        )
          return refused('NO_ASSISTANT');
        throw error;
      }
      return { status: 'done', code: 'ASKED', reply: DONE_TEXT.ask };
    }
    if (!allowed.ref) return refused('REF_UNKNOWN');
    if ('missing' in allowed.ref) return refused(allowed.ref.missing);
    const { ref } = allowed.ref;
    if (!ref.workUnitId) return refused('REF_UNKNOWN');
    // This command, and through its code this one piece of work, is all the worker may read as them (0914).
    const acting = withStandingInstruction(person, { kind: 'telegram', ref: command.id });
    if (kind === 'reply') {
      await addDelegatedWorkComment(database, acting, {
        workUnitId: ref.workUnitId,
        requestKey: command.id,
        body: command.body ?? '',
      });
      return { status: 'done', code: 'COMMENTED', reply: DONE_TEXT.reply };
    }
    // approve or reject
    if (ref.targetKind !== 'approval' || !ref.shownHash) return refused('NOT_ALLOWED');
    await decideApprovalFromChat(database, acting, {
      approvalId: ref.targetId,
      decision: kind === 'approve' ? 'approve' : 'deny',
      shownHash: ref.shownHash,
      ...(kind === 'reject' && command.body ? { reason: command.body } : {}),
    });
    return kind === 'approve'
      ? { status: 'done', code: 'APPROVED', reply: DONE_TEXT.approve }
      : { status: 'done', code: 'REJECTED', reply: DONE_TEXT.reject };
  } catch (error) {
    return refused(refusalOf(error));
  }
}

/**
 * Carries out one company's queued commands, oldest first, each on its own, and answers each one. A command
 * that cannot be done is settled as refused with its reason, so nothing is tried twice. Also drops codes
 * that have run out. Returns how many were settled.
 */
export async function runTelegramCommands(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const pending = await withTenantTx(database, service, async (tx) => {
    await tx.delete(telegramRefs).where(lte(telegramRefs.expiresAt, now));
    return tx
      .select()
      .from(telegramCommands)
      .where(eq(telegramCommands.status, 'pending'))
      .orderBy(asc(telegramCommands.receivedAt))
      .limit(PASS_LIMIT);
  });
  let settled = 0;
  for (const command of pending) {
    const outcome = await carryOut(database, service, command, now);
    await withTenantTx(database, service, async (tx) => {
      const updated = await tx
        .update(telegramCommands)
        .set({ status: outcome.status, resultCode: outcome.code, settledAt: now })
        .where(and(eq(telegramCommands.id, command.id), eq(telegramCommands.status, 'pending')))
        .returning({ id: telegramCommands.id });
      // Another pass got here first: its reply is the one that goes.
      if (updated.length === 0) return;
      await tx.insert(telegramOutbox).values({
        organizationId: service.organizationId,
        channelId: command.channelId,
        body: outcome.reply.slice(0, 4000),
      });
      settled += 1;
    });
  }
  return settled;
}
