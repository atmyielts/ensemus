// Comments on a piece of work. They live under the work's own access rules: whoever can read the work can
// read and write here, and losing the work loses these. The database holds the same rule (0820), and an
// assistant's login can read none of them. No event, audit row or notice ever carries what was written.
import { randomUUID } from 'node:crypto';
import {
  memberships,
  tombstones,
  users,
  withTenantTx,
  workComments,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { TOMBSTONE_RECORDED } from '@ensemus/domain/tombstone-ledger';
import {
  canChangeComment,
  MAX_COMMENT_LENGTH,
  MAX_COMMENT_MENTIONS,
  mentionedIn,
  NOTIFY_WORK_ANSWERED,
  NOTIFY_WORK_MENTIONED,
  TOMBSTONE_WORK_COMMENT,
  WORK_COMMENT_ADDED,
  WORK_COMMENT_DELETED,
  WORK_COMMENT_EDITED,
} from '@ensemus/domain/work-comment';
import type { WorkState } from '@ensemus/domain/work-unit';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { emit } from './events';
import { canonicalId, idSchema } from './ids';
import { idFromRequest } from './request-id';
import { decodeTimeCursor, encodeTimeCursor } from './time-cursor';
import { auditAction, loadReadable, memberCanRead, notify, type WorkRow } from './work';

const COMMENT_PAGE = 30;

const contentInput = z.strictObject({
  body: z.string().trim().min(1).max(MAX_COMMENT_LENGTH),
  /** People picked from the list, as well as anyone named with @ in the text. */
  mentions: z.array(idSchema).max(MAX_COMMENT_MENTIONS).default([]),
});

type CommentRow = typeof workComments.$inferSelect;

const targetRef = (id: string) => `${TOMBSTONE_WORK_COMMENT}:${id}`;

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

function parseContent(raw: z.input<typeof contentInput>) {
  const parsed = contentInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return parsed.data;
}

/**
 * Who a comment names, each checked against the work. Being mentioned is not an access grant, so naming
 * someone who cannot see the work refuses the whole comment and says so, rather than dropping them.
 */
async function resolveMentions(
  tx: Tx,
  context: TenantContext,
  work: WorkRow,
  content: z.output<typeof contentInput>,
) {
  const active = await tx
    .select({ membershipId: memberships.id, role: memberships.role, name: users.name })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.status, 'active'));
  const byId = new Map(active.map((person) => [person.membershipId, person]));
  const named = new Set([
    ...content.mentions.map(canonicalId),
    ...mentionedIn(content.body, active),
  ]);
  named.delete(context.membershipId);
  if (named.size > MAX_COMMENT_MENTIONS) throw new AppError('INVALID_INPUT');
  for (const id of named) {
    const person = byId.get(id);
    if (!person) throw new AppError('INVALID_INPUT');
    if (!(await memberCanRead(tx, work, person))) throw new AppError('MENTION_NO_ACCESS');
  }
  return [...named];
}

/** The facts every change to the thread records: IDs only, never the words. */
async function recordChange(
  tx: Tx,
  context: TenantContext,
  work: Pick<WorkRow, 'id' | 'version' | 'classification'>,
  commentId: string,
  eventType: string,
  safeReason?: string,
) {
  await emit(tx, context, {
    eventType,
    aggregateType: 'work_unit',
    aggregateId: work.id,
    aggregateVersion: work.version,
    classification: work.classification,
    payload: { work_unit_id: work.id, comment_id: commentId },
  });
  await auditAction(tx, context, eventType, targetRef(commentId), safeReason);
}

/**
 * Work somebody gave to a colleague is often a question, and the colleague's comment is its answer (ADR-083). So
 * whoever gave it is told, once: not when they are named anyway, and only while they can still read the work.
 */
async function tellWhoAsked(
  tx: Tx,
  context: TenantContext,
  work: WorkRow,
  mentioned: readonly string[],
) {
  const asker = work.createdByMembershipId;
  if (!asker || asker === context.membershipId || mentioned.includes(asker)) return;
  if (work.ownerMembershipId !== context.membershipId) return;
  const [person] = await tx
    .select({ membershipId: memberships.id, role: memberships.role, name: users.name })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(and(eq(memberships.id, asker), eq(memberships.status, 'active')));
  if (!person || !(await memberCanRead(tx, work, person))) return;
  await notify(tx, context, [asker], NOTIFY_WORK_ANSWERED, `work_unit:${work.id}`);
}

/** One rendered form sent twice writes one comment, and one since deleted does not come back. */
export function addWorkComment(
  database: AppDatabase,
  context: TenantContext,
  input: { workUnitId: string; requestKey?: string } & z.input<typeof contentInput>,
): Promise<{ id: string }> {
  assertPerson(context);
  const { workUnitId, requestKey, ...raw } = input;
  const content = parseContent(raw);
  return withTenantTx(database, context, async (tx) => {
    const work = await loadReadable(tx, context, workUnitId);
    const id = requestKey
      ? idFromRequest('work_comment', context.membershipId, requestKey, [work.id, content.body])
      : randomUUID();
    if (requestKey) {
      const [gone] = await tx
        .select({ id: tombstones.targetId })
        .from(tombstones)
        .where(and(eq(tombstones.targetType, TOMBSTONE_WORK_COMMENT), eq(tombstones.targetId, id)));
      if (gone) return { id };
    }
    const mentioned = await resolveMentions(tx, context, work, content);
    const inserted = await tx
      .insert(workComments)
      .values({
        organizationId: context.organizationId,
        id,
        workUnitId: work.id,
        authorMembershipId: context.membershipId,
        body: content.body,
        mentionedMembershipIds: mentioned,
      })
      .onConflictDoNothing()
      .returning({ id: workComments.id });
    if (inserted.length === 0) return { id };
    await recordChange(tx, context, work, id, WORK_COMMENT_ADDED);
    await notify(tx, context, mentioned, NOTIFY_WORK_MENTIONED, `work_unit:${work.id}`);
    await tellWhoAsked(tx, context, work, mentioned);
    return { id };
  });
}

/**
 * A comment written by the platform worker acting for its person: one they sent from their own linked chat
 * (ADR-052 D5), or one their rule adds (ADR-053). Plain text and nobody named, so it notifies no one. The
 * request key, the command's or the firing's, makes it safe to repeat.
 */
export function addDelegatedWorkComment(
  database: AppDatabase,
  context: TenantContext,
  input: { workUnitId: string; requestKey: string; body: string },
): Promise<{ id: string }> {
  if (context.actorType !== 'delegated') throw new AppError('FORBIDDEN');
  const content = parseContent({ body: input.body });
  return withTenantTx(database, context, async (tx) => {
    const work = await loadReadable(tx, context, input.workUnitId);
    const id = idFromRequest('work_comment', context.membershipId, input.requestKey, [
      work.id,
      content.body,
    ]);
    const [gone] = await tx
      .select({ id: tombstones.targetId })
      .from(tombstones)
      .where(and(eq(tombstones.targetType, TOMBSTONE_WORK_COMMENT), eq(tombstones.targetId, id)));
    if (gone) return { id };
    const inserted = await tx
      .insert(workComments)
      .values({
        organizationId: context.organizationId,
        id,
        workUnitId: work.id,
        authorMembershipId: context.membershipId,
        body: content.body,
        mentionedMembershipIds: [],
      })
      .onConflictDoNothing()
      .returning({ id: workComments.id });
    if (inserted.length > 0) await recordChange(tx, context, work, id, WORK_COMMENT_ADDED);
    return { id };
  });
}

/** Their own comment, on work they can still read, whose record is still open. */
async function loadOwn(
  tx: Tx,
  context: TenantContext,
  input: { commentId: string; expectedVersion: number },
): Promise<{ comment: CommentRow; work: WorkRow }> {
  const id = idSchema.safeParse(input.commentId);
  if (!id.success || !Number.isSafeInteger(input.expectedVersion))
    throw new AppError('INVALID_INPUT');
  const [comment] = await tx.select().from(workComments).where(eq(workComments.id, id.data));
  if (!comment) throw new AppError('NOT_FOUND');
  const work = await loadReadable(tx, context, comment.workUnitId);
  if (comment.authorMembershipId !== context.membershipId) throw new AppError('FORBIDDEN');
  if (!canChangeComment(work.status as WorkState)) throw new AppError('INVALID_STATE');
  if (comment.version !== input.expectedVersion) throw new AppError('VERSION_CONFLICT');
  return { comment, work };
}

/** Only people the edit newly names are told. Those already named have had their notice. */
export function editWorkComment(
  database: AppDatabase,
  context: TenantContext,
  input: { commentId: string; expectedVersion: number } & z.input<typeof contentInput>,
): Promise<{ version: number }> {
  assertPerson(context);
  const { commentId, expectedVersion, ...raw } = input;
  const content = parseContent(raw);
  return withTenantTx(database, context, async (tx) => {
    const { comment, work } = await loadOwn(tx, context, { commentId, expectedVersion });
    const mentioned = await resolveMentions(tx, context, work, content);
    const version = comment.version + 1;
    const saved = await tx
      .update(workComments)
      .set({
        body: content.body,
        mentionedMembershipIds: mentioned,
        version,
        editedAt: new Date(),
      })
      .where(and(eq(workComments.id, comment.id), eq(workComments.version, comment.version)))
      .returning({ id: workComments.id });
    if (saved.length === 0) throw new AppError('VERSION_CONFLICT');
    await recordChange(tx, context, work, comment.id, WORK_COMMENT_EDITED);
    const before = new Set(comment.mentionedMembershipIds);
    await notify(
      tx,
      context,
      mentioned.filter((id) => !before.has(id)),
      NOTIFY_WORK_MENTIONED,
      `work_unit:${work.id}`,
    );
    return { version };
  });
}

/**
 * Removes one comment the way a file goes (LIFE-01): the tombstone first, then the row, then the event
 * that carries the tombstone outside the database so a restore cannot bring the words back.
 */
export async function removeWorkCommentInTx(
  tx: Tx,
  context: TenantContext,
  work: Pick<WorkRow, 'id' | 'version' | 'classification'>,
  commentId: string,
  reasonCode: 'USER_DELETED' | 'RETENTION_EXPIRED',
) {
  await tx
    .insert(tombstones)
    .values({
      organizationId: context.organizationId,
      targetType: TOMBSTONE_WORK_COMMENT,
      targetId: commentId,
      reasonCode,
    })
    .onConflictDoNothing();
  const removed = await tx
    .delete(workComments)
    .where(eq(workComments.id, commentId))
    .returning({ id: workComments.id });
  if (removed.length !== 1) throw new AppError('NOT_FOUND');
  await recordChange(tx, context, work, commentId, WORK_COMMENT_DELETED, reasonCode);
  await emit(tx, context, {
    eventType: TOMBSTONE_RECORDED,
    aggregateType: TOMBSTONE_WORK_COMMENT,
    aggregateId: commentId,
    aggregateVersion: 1,
    classification: work.classification,
    payload: { work_comment_id: commentId },
  });
}

export function deleteWorkComment(
  database: AppDatabase,
  context: TenantContext,
  input: { commentId: string; expectedVersion: number },
): Promise<void> {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const { comment, work } = await loadOwn(tx, context, input);
    await removeWorkCommentInTx(tx, context, work, comment.id, 'USER_DELETED');
  });
}

export type WorkCommentView = {
  id: string;
  authorName: string;
  isMine: boolean;
  body: string;
  mentioned: readonly { membershipId: string; name: string }[];
  version: number;
  createdAt: Date;
  editedAt: Date | null;
};

/** The newest page, oldest first within it, so the latest words sit beside the box that answers them. */
export function listWorkComments(
  database: AppDatabase,
  context: TenantContext,
  input: { workUnitId: string; before?: string },
) {
  const before = input.before ? decodeTimeCursor(input.before) : null;
  return withTenantTx(database, context, async (tx) => {
    const work = await loadReadable(tx, context, input.workUnitId);
    const onWork = eq(workComments.workUnitId, work.id);
    const rows = await tx
      .select({
        comment: workComments,
        authorName: users.name,
        at: sql<string>`${workComments.createdAt}::text`,
      })
      .from(workComments)
      .innerJoin(memberships, eq(memberships.id, workComments.authorMembershipId))
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(
        and(
          onWork,
          before
            ? sql`(${workComments.createdAt}, ${workComments.id}) < (${before.at}::timestamptz, ${before.id}::uuid)`
            : undefined,
        ),
      )
      .orderBy(desc(workComments.createdAt), desc(workComments.id))
      .limit(COMMENT_PAGE + 1);
    const [summary] = await tx
      .select({
        total: sql<number>`count(*)::int`,
        newestAt: sql<string | null>`max(${workComments.createdAt})::text`,
      })
      .from(workComments)
      .where(onWork);
    const page = rows.slice(0, COMMENT_PAGE);
    const named = [...new Set(page.flatMap((row) => row.comment.mentionedMembershipIds))];
    const people = named.length
      ? await tx
          .select({ membershipId: memberships.id, name: users.name })
          .from(memberships)
          .innerJoin(users, eq(users.id, memberships.userId))
          .where(inArray(memberships.id, named))
      : [];
    const nameOf = new Map(people.map((person) => [person.membershipId, person.name]));
    const oldest = page.at(-1);
    return {
      items: page
        .map(({ comment, authorName }): WorkCommentView => ({
          id: comment.id,
          authorName,
          isMine: comment.authorMembershipId === context.membershipId,
          body: comment.body,
          mentioned: comment.mentionedMembershipIds.flatMap((membershipId) => {
            const name = nameOf.get(membershipId);
            return name ? [{ membershipId, name }] : [];
          }),
          version: comment.version,
          createdAt: comment.createdAt,
          editedAt: comment.editedAt,
        }))
        .reverse(),
      earlier:
        rows.length > COMMENT_PAGE && oldest
          ? encodeTimeCursor(oldest.at, oldest.comment.id)
          : null,
      total: summary?.total ?? 0,
      newestAt: summary?.newestAt ? new Date(summary.newestAt) : null,
      canChangeOwn: canChangeComment(work.status as WorkState),
    };
  });
}
