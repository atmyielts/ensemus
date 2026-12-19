// Shared inboxes (ADR-054), the web tier's half. An owner or admin sets one up: who it acts as, who approves
// its replies, and the email connection replies go through. Mail reaches it only through its forwarding
// address, which keeps the message and nothing more. The platform worker files it (shared-inbox-triage.ts).
import { createHash, randomBytes } from 'node:crypto';
import {
  connections,
  memberships,
  projects,
  sharedInboxes,
  sharedInboxMessages,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { withInboxIntakeTx } from '@ensemus/database/inbox-intake';
import { EMAIL_CONNECTOR_TYPE } from '@ensemus/domain/external-action';
import { MAX_MESSAGE_TEXT, MAX_SUBJECT } from '@ensemus/domain/inbox-triage';
import { can } from '@ensemus/domain/policy';
import { and, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId, idSchema } from './ids';
import { passesRestoreLock, type RestoreLock } from './public-doors';

export const MAX_INBOXES = 10;

const isAdmin = (context: TenantContext) =>
  context.actorType === 'user' && can(context.role, 'member.manage');
function assertAdmin(context: TenantContext) {
  if (!isAdmin(context)) throw new AppError('FORBIDDEN');
}

const plain = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((text) => !/\p{Cc}/u.test(text));

const inboxInput = z.strictObject({
  name: plain(80).pipe(z.string().min(1)),
  addressLabel: plain(254).pipe(z.string().min(1)),
  ownerMembershipId: idSchema,
  approverMembershipId: idSchema.optional(),
  replyConnectionId: idSchema.optional(),
  projectId: idSchema.optional(),
  signature: plain(120).default(''),
});

export type InboxView = {
  id: string;
  name: string;
  addressLabel: string;
  status: string;
  stopCode: string | null;
  version: number;
  repliesOn: boolean;
  isOwner: boolean;
  messages: Array<{
    id: string;
    fromAddress: string;
    subject: string;
    receivedAt: Date;
    status: string;
    category: string | null;
    urgent: boolean;
    workUnitId: string | null;
    replyActionId: string | null;
    resultCode: string | null;
  }>;
};

async function assertActive(tx: Tx, id: string | undefined) {
  if (!id) return;
  const [member] = await tx
    .select({ id: memberships.id })
    .from(memberships)
    .where(and(eq(memberships.id, id), eq(memberships.status, 'active')));
  if (!member) throw new AppError('INVALID_INPUT');
}

/** Sets up an inbox. The forwarding address's secret is returned once and kept only as its SHA-256. */
export async function createSharedInbox(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof inboxInput>,
): Promise<{ id: string; intakeToken: string }> {
  assertAdmin(context);
  const parsed = inboxInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const input = parsed.data;
  // Replies need both a way to send and a second person to approve them, or neither.
  if (Boolean(input.approverMembershipId) !== Boolean(input.replyConnectionId))
    throw new AppError('INVALID_INPUT');
  if (input.approverMembershipId === input.ownerMembershipId) throw new AppError('INVALID_INPUT');
  const intakeToken = randomBytes(32).toString('base64url');
  return withTenantTx(database, context, async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`shared_inboxes:${context.organizationId}`},0))`,
    );
    const [{ n } = { n: 0 }] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(sharedInboxes);
    if (n >= MAX_INBOXES) throw new AppError('TOO_MANY_INBOXES');
    await assertActive(tx, input.ownerMembershipId);
    await assertActive(tx, input.approverMembershipId);
    if (input.replyConnectionId) {
      const [connection] = await tx
        .select({ id: connections.id })
        .from(connections)
        .where(
          and(
            eq(connections.id, input.replyConnectionId),
            eq(connections.connectorType, EMAIL_CONNECTOR_TYPE),
            eq(connections.state, 'active'),
          ),
        );
      if (!connection) throw new AppError('INVALID_INPUT');
    }
    if (input.projectId) {
      const [project] = await tx
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, input.projectId));
      if (!project) throw new AppError('INVALID_INPUT');
    }
    const [row] = await tx
      .insert(sharedInboxes)
      .values({
        organizationId: context.organizationId,
        name: input.name,
        addressLabel: input.addressLabel,
        ownerMembershipId: input.ownerMembershipId,
        approverMembershipId: input.approverMembershipId ?? null,
        replyConnectionId: input.replyConnectionId ?? null,
        projectId: input.projectId ?? null,
        signature: input.signature,
        intakeTokenSha256: createHash('sha256').update(intakeToken).digest('hex'),
        createdByMembershipId: context.membershipId,
      })
      .returning({ id: sharedInboxes.id });
    return { id: row!.id, intakeToken };
  });
}

/** The inboxes the reader runs or approves for, or all of them for an admin, each with its latest mail. */
export async function listSharedInboxes(
  database: AppDatabase,
  context: TenantContext,
): Promise<InboxView[]> {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
  return withTenantTx(database, context, async (tx) => {
    const inboxes = await tx
      .select()
      .from(sharedInboxes)
      .orderBy(sharedInboxes.name)
      .limit(MAX_INBOXES);
    const views: InboxView[] = [];
    for (const inbox of inboxes) {
      const messages = await tx
        .select({
          id: sharedInboxMessages.id,
          fromAddress: sharedInboxMessages.fromAddress,
          subject: sharedInboxMessages.subject,
          receivedAt: sharedInboxMessages.receivedAt,
          status: sharedInboxMessages.status,
          category: sharedInboxMessages.category,
          urgent: sharedInboxMessages.urgent,
          workUnitId: sharedInboxMessages.workUnitId,
          replyActionId: sharedInboxMessages.replyActionId,
          resultCode: sharedInboxMessages.resultCode,
        })
        .from(sharedInboxMessages)
        .where(eq(sharedInboxMessages.inboxId, inbox.id))
        .orderBy(desc(sharedInboxMessages.receivedAt))
        .limit(20);
      views.push({
        id: inbox.id,
        name: inbox.name,
        addressLabel: inbox.addressLabel,
        status: inbox.status,
        stopCode: inbox.stopCode,
        version: inbox.version,
        repliesOn: inbox.replyConnectionId !== null,
        isOwner: inbox.ownerMembershipId === context.membershipId,
        messages,
      });
    }
    return views;
  });
}

export async function setSharedInboxActive(
  database: AppDatabase,
  context: TenantContext,
  input: { id: string; version: number; active: boolean },
): Promise<void> {
  assertAdmin(context);
  if (!Number.isSafeInteger(input.version)) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const updated = await tx
      .update(sharedInboxes)
      .set({
        status: input.active ? 'active' : 'paused',
        stopCode: null,
        version: input.version + 1,
        updatedAt: new Date(),
      })
      .where(
        and(eq(sharedInboxes.id, canonicalId(input.id)), eq(sharedInboxes.version, input.version)),
      )
      .returning({ id: sharedInboxes.id });
    if (updated.length === 0) throw new AppError('VERSION_CONFLICT');
  });
}

/** Removes an inbox and the mail kept in it. Work it already filed stays. */
export async function removeSharedInbox(
  database: AppDatabase,
  context: TenantContext,
  id: string,
): Promise<void> {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const removed = await tx
      .delete(sharedInboxes)
      .where(eq(sharedInboxes.id, canonicalId(id)))
      .returning({ id: sharedInboxes.id });
    if (removed.length === 0) throw new AppError('NOT_FOUND');
  });
}

const intakeBody = z.object({
  from: z.string().trim().toLowerCase().max(320),
  name: z.string().trim().max(120).optional(),
  subject: z.string().max(2000).default(''),
  text: z.string().max(200_000).default(''),
  message_id: z.string().trim().max(998).optional(),
});

const clean = (text: string) => text.replace(/[^\P{Cc}\n\t]/gu, ' ');

/**
 * One message forwarded to an inbox's address: {from, name?, subject, text, message_id?}. Kept as text and
 * believed as nothing else; the same message twice is kept once. Answers false when no active inbox has
 * that secret, the message cannot be read, the inbox is full, or the company takes nothing in; the caller
 * is told the same either way. `lock` throws while the company is being restored, so the mail is sent again.
 */
export async function receiveSharedInboxMessage(
  database: AppDatabase,
  token: string,
  body: unknown,
  lock: RestoreLock,
): Promise<boolean> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
  const parsed = intakeBody.safeParse(body);
  if (!parsed.success || !/^[^\s@<>"]{1,64}@[^\s@<>"]{1,253}$/.test(parsed.data.from)) return false;
  const message = parsed.data;
  const subject = clean(message.subject).replace(/\s+/g, ' ').trim().slice(0, MAX_SUBJECT);
  const text = clean(message.text).slice(0, MAX_MESSAGE_TEXT);
  const key = createHash('sha256')
    .update(
      message.message_id ? `id:${message.message_id}` : `body:${message.from}\n${subject}\n${text}`,
    )
    .digest('hex');
  const sha = createHash('sha256').update(token).digest('hex');
  const find = () => withInboxIntakeTx(database, sha, async (_tx, scope) => scope.organizationId);
  if (!(await passesRestoreLock(find, lock))) return false;
  try {
    const result = await withInboxIntakeTx(database, sha, async (tx, scope) => {
      await tx
        .insert(sharedInboxMessages)
        .values({
          organizationId: scope.organizationId,
          inboxId: scope.inboxId,
          messageKey: key,
          fromAddress: message.from,
          fromName: message.name ? clean(message.name).trim() || null : null,
          subject,
          bodyText: text,
        })
        .onConflictDoNothing();
      return true;
    });
    return result === true;
  } catch {
    return false;
  }
}
