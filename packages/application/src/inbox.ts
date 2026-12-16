// In-app notifications (UX-17). They work offline, and hold references, never content: the page
// resolves each one with the reader's own permissions when it is opened.
import {
  approvals,
  notifications,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { and, eq, isNull, lte, sql } from 'drizzle-orm';
import { AppError } from './errors';
import { idSchema } from './ids';
import { closeNoticesForLostAccess, noticeIsHidden } from './work';

export const INBOX_SIZE = 50;

/**
 * What this person may be told about. A notice outlives the access it was sent under, and even a line with
 * no title says that something is there, so one about work they can no longer read is left out.
 */
const isForMe = (context: TenantContext) =>
  and(
    eq(notifications.recipientMembershipId, context.membershipId),
    sql`not ${noticeIsHidden(sql`${context.membershipId}::uuid`)}`,
    // An approval follows its work, and the database answers only for approvals this person may read.
    sql`(${notifications.targetRef} !~ '^approval:[0-9a-f-]{36}$' or exists (
      select 1 from ${approvals} where ${approvals.organizationId} = ${notifications.organizationId}
        and ${approvals.id} = case when ${notifications.targetRef} ~ '^approval:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
          then substring(${notifications.targetRef} from 10)::uuid end))`,
  );

/**
 * Someone's inbox, ordered in SQL so the cap only ever drops what they have already read. A reminder
 * comes first, then anything else unread, then what has been read, and each group is most recent
 * first. Something unread can sit past the cap only when more than a full page is unread, and the page
 * says so, and each one opened brings the next up.
 */
export function listMyNotifications(database: AppDatabase, context: TenantContext) {
  return withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: notifications.id,
        kind: notifications.kind,
        targetRef: notifications.targetRef,
        remindersSent: notifications.remindersSent,
        lastRemindedAt: notifications.lastRemindedAt,
        readAt: notifications.readAt,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .where(isForMe(context))
      .orderBy(
        sql`case when ${notifications.readAt} is not null then 2
                 when ${notifications.remindersSent} > 0 then 0
                 else 1 end`,
        sql`coalesce(${notifications.lastRemindedAt}, ${notifications.createdAt}) desc`,
        sql`${notifications.id} desc`,
      )
      .limit(INBOX_SIZE),
  );
}

export async function countUnreadInTx(tx: Tx, context: TenantContext) {
  const [row] = await tx
    .select({ n: sql<number>`count(*)::int` })
    .from(notifications)
    .where(and(isForMe(context), isNull(notifications.readAt)));
  return row?.n ?? 0;
}

export const countUnread = (database: AppDatabase, context: TenantContext) =>
  withTenantTx(database, context, (tx) => countUnreadInTx(tx, context));

export async function markRead(database: AppDatabase, context: TenantContext, id: string) {
  // Checked here, because a value the database cannot read as an ID would otherwise fail in SQL.
  if (!idSchema.safeParse(id).success) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, (tx) =>
    tx
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.id, id),
          eq(notifications.recipientMembershipId, context.membershipId),
        ),
      ),
  );
}

const REMINDER_INTERVAL_MS = 24 * 60 * 60 * 1000;
const MAX_REMINDERS = 3;

/**
 * Raises due reminders for one tenant. A reminder moves its notification back to the top of the
 * recipient's inbox, unread again, up to a limit, so an approval nobody has answered keeps coming back
 * without nagging forever. Opening the request is not answering it, so having read it stops nothing.
 * A request that can no longer be decided is never raised. This is the only channel for now, and it
 * reaches someone when they next open Ensemus: nothing goes out by email until M3. It works the same
 * offline.
 */
export function sendDueReminders(database: AppDatabase, context: TenantContext, now: Date) {
  return withTenantTx(database, context, async (tx) => {
    // First, so nobody is reminded about work that has since been taken away from them.
    await closeNoticesForLostAccess(tx, null);
    const updated = await tx
      .update(notifications)
      .set({
        readAt: null,
        remindersSent: sql`${notifications.remindersSent} + 1`,
        lastRemindedAt: now,
        remindAt: sql`case when ${notifications.remindersSent} + 1 >= ${MAX_REMINDERS}
          then null else ${new Date(now.getTime() + REMINDER_INTERVAL_MS).toISOString()}::timestamptz end`,
      })
      .where(
        and(
          lte(notifications.remindAt, now),
          sql`not exists (
            select 1 from ${approvals}
            where ${notifications.targetRef} = 'approval:' || ${approvals.id}::text
              and (${approvals.status} <> 'pending' or ${approvals.expiresAt} <= ${now.toISOString()}::timestamptz)
          )`,
        ),
      )
      .returning({ id: notifications.id });
    return updated.length;
  });
}
