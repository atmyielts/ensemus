// Shared inbox triage (ADR-054), the platform worker's half. A fixed triage assistant reads each new message,
// files it as work as the inbox's person, and drafts a reply that waits for the inbox's approver through the
// ordinary approval of an email send (ADR-027). Nothing is sent without that approval. It also tells the
// company's rules an email arrived (ADR-053).
import {
  automationEvents,
  connections,
  sharedInboxes,
  sharedInboxMessages,
  TenantAccessDenied,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext, withStandingInstruction } from '@ensemus/database/service';
import { EMAIL_SEND_TOOL, EMAIL_SEND_VERSION } from '@ensemus/domain/external-action';
import {
  TRIAGE_PER_PASS,
  canReplyTo,
  draftReply,
  triageMessage,
  workObjective,
} from '@ensemus/domain/inbox-triage';
import { and, asc, eq } from 'drizzle-orm';
import { keyedId } from './automation-rule-pass';
import { AppError } from './errors';
import { proposeExternalActionInTx } from './external-actions';
import { createScheduledWorkInTx } from './work';

type Inbox = typeof sharedInboxes.$inferSelect;
type Message = typeof sharedInboxMessages.$inferSelect;

function codeOf(error: unknown): string {
  if (error instanceof TenantAccessDenied) return 'PERSON_LEFT';
  if (!(error instanceof AppError)) return 'FAILED';
  return /^[A-Z_]{1,40}$/.test(error.code) ? error.code : 'FAILED';
}

async function file(
  database: AppDatabase,
  service: TenantContext,
  message: Message,
  outcome: {
    status: 'filed' | 'skipped';
    category?: string;
    urgent?: boolean;
    language?: string;
    workUnitId?: string | null;
    replyActionId?: string | null;
    code: string;
  },
) {
  await withTenantTx(database, service, (tx) =>
    tx
      .update(sharedInboxMessages)
      .set({
        status: outcome.status,
        category: outcome.category ?? null,
        urgent: outcome.urgent ?? false,
        language: outcome.language ?? null,
        // Work already named for it stays named, even when a later step failed.
        ...(outcome.workUnitId ? { workUnitId: outcome.workUnitId } : {}),
        replyActionId: outcome.replyActionId ?? null,
        resultCode: outcome.code,
        filedAt: new Date(),
      })
      .where(and(eq(sharedInboxMessages.id, message.id), eq(sharedInboxMessages.status, 'new'))),
  );
}

async function triageOne(
  database: AppDatabase,
  service: TenantContext,
  person: TenantContext,
  inbox: Inbox,
  message: Message,
) {
  const triage = triageMessage({ subject: message.subject, text: message.bodyText });
  const workUnitId = await withTenantTx(database, person, (tx) =>
    createScheduledWorkInTx(tx, person, {
      title: triage.title,
      objective: workObjective({
        from: message.fromAddress,
        name: message.fromName,
        text: message.bodyText,
      }),
      ...(inbox.projectId ? { projectId: inbox.projectId } : {}),
      classification: 'internal',
      requestKey: keyedId(inbox.id, `message:${message.id}`),
    }),
  );
  let replyActionId: string | null = null;
  let code = 'FILED';
  if (inbox.replyConnectionId && inbox.approverMembershipId && canReplyTo(message.fromAddress)) {
    const reply = draftReply(triage, message.subject, inbox.signature);
    // Named on the message first: the inbox's person may then be read that work, and no other (0914).
    await withTenantTx(database, service, (tx) =>
      tx
        .update(sharedInboxMessages)
        .set({ workUnitId })
        .where(and(eq(sharedInboxMessages.id, message.id), eq(sharedInboxMessages.status, 'new'))),
    );
    const replying = withStandingInstruction(person, { kind: 'inbox', ref: message.id });
    try {
      const proposed = await withTenantTx(database, replying, (tx) =>
        proposeExternalActionInTx(tx, replying, {
          workUnitId,
          connectionId: inbox.replyConnectionId!,
          toolName: EMAIL_SEND_TOOL,
          toolVersion: EMAIL_SEND_VERSION,
          payload: { to: [message.fromAddress], subject: reply.subject, text_body: reply.text },
          approverMembershipId: inbox.approverMembershipId!,
        }),
      );
      replyActionId = proposed.externalActionId;
      code = 'FILED_WITH_REPLY';
    } catch (error) {
      // The work is filed either way; the person drafts the reply themself.
      code = `REPLY_${codeOf(error)}`.slice(0, 40);
    }
  } else if (inbox.replyConnectionId) {
    code = 'FILED_NO_REPLY_ADDRESS';
  }
  await file(database, service, message, {
    status: 'filed',
    category: triage.category,
    urgent: triage.urgent,
    language: triage.language,
    workUnitId,
    replyActionId,
    code,
  });
  // The company's email rules hear of it, once (ADR-053).
  await withTenantTx(database, service, (tx) =>
    tx.insert(automationEvents).values({
      organizationId: service.organizationId,
      kind: 'email_received',
      title: message.subject.slice(0, 200) || null,
      sender: message.fromAddress,
      detail: { inbox_id: inbox.id, category: triage.category },
    }),
  );
}

/** Files every new message of one company's active inboxes, oldest first. Returns how many were settled. */
export async function runSharedInboxTriage(
  database: AppDatabase,
  service: TenantContext,
  _now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const inboxes = await withTenantTx(database, service, (tx) =>
    tx.select().from(sharedInboxes).where(eq(sharedInboxes.status, 'active')),
  );
  let settled = 0;
  for (const inbox of inboxes) {
    const waiting = await withTenantTx(database, service, (tx) =>
      tx
        .select()
        .from(sharedInboxMessages)
        .where(
          and(eq(sharedInboxMessages.inboxId, inbox.id), eq(sharedInboxMessages.status, 'new')),
        )
        .orderBy(asc(sharedInboxMessages.receivedAt))
        .limit(TRIAGE_PER_PASS),
    );
    if (waiting.length === 0) continue;
    let person: TenantContext;
    try {
      person = await createDelegatedContext(
        database,
        service.organizationId,
        inbox.ownerMembershipId,
      );
    } catch (error) {
      if (!(error instanceof TenantAccessDenied)) throw error;
      await withTenantTx(database, service, (tx) =>
        tx
          .update(sharedInboxes)
          .set({
            status: 'paused',
            stopCode: 'PERSON_LEFT',
            version: inbox.version + 1,
            updatedAt: new Date(),
          })
          .where(and(eq(sharedInboxes.id, inbox.id), eq(sharedInboxes.version, inbox.version))),
      );
      continue;
    }
    // A reply connection that stopped working stops drafts, not filing.
    if (inbox.replyConnectionId) {
      const [connection] = await withTenantTx(database, service, (tx) =>
        tx
          .select({ state: connections.state })
          .from(connections)
          .where(eq(connections.id, inbox.replyConnectionId!)),
      );
      if (connection?.state !== 'active') inbox.replyConnectionId = null;
    }
    for (const message of waiting) {
      try {
        await triageOne(database, service, person, inbox, message);
      } catch (error) {
        await file(database, service, message, { status: 'skipped', code: codeOf(error) });
      }
      settled += 1;
    }
  }
  return settled;
}
