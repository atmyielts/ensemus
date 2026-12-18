// For the alert worker only (enforced by lint). It shares the mail worker's ensemus_mailer login in its
// own process (ADR-044 D5), and reaches only what 0862 grants it: channels across tenants, its own
// delivery log, the bot's update cursor, and what a notification is and when it came. Every transaction
// checks restore admission first. A delivery is claimed and committed before anything is sent, so a crash
// leaves a trace and never a second alert.
import { sql } from 'drizzle-orm';
import { openDatabase, type EnsemusDrizzle } from './connection';
import { assertRestoreAdmission } from './restore-authority';
import type { Tx } from './tenant';

/** The alert worker's own connection, on the mailer's login (D5). Small: one pass at a time. */
export function openAlertDatabase(url: string) {
  return openDatabase(url, { max: 2 });
}
export type AlertDb = EnsemusDrizzle;
type MailerDb = AlertDb;

function inAlertTx<T>(db: MailerDb, fn: (tx: Tx) => Promise<T>, organizationId?: string) {
  return db.transaction(async (tx) => {
    await assertRestoreAdmission(tx);
    if (organizationId)
      await tx.execute(sql`select set_config('app.organization_id', ${organizationId}, true)`);
    return fn(tx);
  });
}

type Rows<T> = { rows: T[] };

// --- Telegram linking

/** The update after the last one the bot has handled. */
export async function readTelegramCursor(db: MailerDb): Promise<number> {
  return inAlertTx(db, async (tx) => {
    const result = (await tx.execute(
      sql`select next_update_id from platform.alert_telegram_cursor where singleton`,
    )) as unknown as Rows<{ next_update_id: string | number }>;
    return Number(result.rows[0]?.next_update_id ?? 0);
  });
}

/** Moves it forward only, so two senders at once cannot make the bot read an update twice. */
export async function moveTelegramCursor(db: MailerDb, next: number): Promise<void> {
  await inAlertTx(db, (tx) =>
    tx.execute(sql`
      update platform.alert_telegram_cursor set next_update_id = ${next}, updated_at = now()
       where singleton and next_update_id < ${next}`),
  );
}

/**
 * Makes a pending Telegram channel active when its code arrives in time from a private chat. The code is
 * spent either way. Returns whether one was linked.
 */
export async function activateTelegramChannel(
  db: MailerDb,
  codeSha256: string,
  chatId: string,
): Promise<boolean> {
  if (!/^[0-9a-f]{64}$/.test(codeSha256) || !/^[0-9]{1,20}$/.test(chatId)) return false;
  return inAlertTx(db, async (tx) => {
    const result = await tx.execute(sql`
      update platform.alert_channels
         set status = 'active', telegram_chat_id = ${chatId}, link_code_sha256 = null,
             activated_at = now(), updated_at = now()
       where link_code_sha256 = ${codeSha256} and kind = 'telegram' and status = 'pending'
         and link_expires_at >= now()`);
    return (result.rowCount ?? 0) === 1;
  });
}

// --- What is due

export type DueAlert = {
  organizationId: string;
  channelId: string;
  notificationId: string;
  notificationKind: string;
  channelKind: 'telegram' | 'web_push';
  channelTopics: string[];
  telegramChatId: string | null;
  push: { endpoint: string; p256dh: string; auth: string } | null;
  recipientActive: boolean;
  read: boolean;
  /** The person's email choices, by topic. A topic with no row has its default. */
  deliveries: Record<string, string>;
  sentThisHour: number;
  /** Set when this is another try of one that failed for a reason worth trying again. */
  retryAttempts: number | null;
};

type DueRow = {
  organization_id: string;
  channel_id: string;
  notification_id: string;
  notification_kind: string;
  channel_kind: 'telegram' | 'web_push';
  topics: string[];
  telegram_chat_id: string | null;
  push_endpoint: string | null;
  push_p256dh: string | null;
  push_auth: string | null;
  member_status: string | null;
  read_at: Date | null;
  deliveries: Record<string, string> | null;
  sent_this_hour: number;
  retry_attempts: number | null;
};

/**
 * New notifications for people with a live channel, from the last `windowMs`, at least `settleMs` old and
 * never looked at for that channel; and earlier tries now due again. Read across tenants.
 */
export async function gatherDueAlerts(
  db: MailerDb,
  options: { windowMs: number; settleMs: number; limit: number },
): Promise<DueAlert[]> {
  return inAlertTx(db, async (tx) => {
    const result = (await tx.execute(sql`
      with candidates as (
        select c.organization_id, c.id as channel_id, n.id as notification_id, null::integer as retry_attempts
          from platform.alert_channels c
          join platform.notifications n
            on n.organization_id = c.organization_id and n.recipient_membership_id = c.membership_id
         where c.status = 'active' and n.read_at is null
           and n.created_at >= greatest(c.activated_at, now() - make_interval(secs => ${options.windowMs / 1000}))
           and n.created_at <= now() - make_interval(secs => ${options.settleMs / 1000})
           and not exists (select 1 from platform.alert_deliveries d
             where d.organization_id = c.organization_id and d.channel_id = c.id and d.notification_id = n.id)
        union all
        select d.organization_id, d.channel_id, d.notification_id, d.attempts
          from platform.alert_deliveries d
         where d.status = 'retry' and d.next_attempt_at <= now()
         limit ${options.limit}
      )
      select k.organization_id, k.channel_id, k.notification_id, k.retry_attempts,
             n.kind as notification_kind, n.read_at,
             c.kind as channel_kind, c.topics, c.telegram_chat_id, c.push_endpoint, c.push_p256dh, c.push_auth,
             c.status as channel_status, m.status as member_status,
             (select jsonb_object_agg(p.topic, p.delivery) from org.notification_preferences p
               where p.organization_id = c.organization_id and p.membership_id = c.membership_id) as deliveries,
             (select count(*)::int from platform.alert_deliveries s
               where s.organization_id = c.organization_id and s.channel_id = c.id and s.status = 'sent'
                 and s.updated_at > now() - interval '1 hour') as sent_this_hour
        from candidates k
        join platform.alert_channels c on c.organization_id = k.organization_id and c.id = k.channel_id
        join platform.notifications n on n.organization_id = k.organization_id and n.id = k.notification_id
        left join org.memberships m on m.organization_id = c.organization_id and m.id = c.membership_id
       where c.status = 'active'
       limit ${options.limit}`)) as unknown as Rows<DueRow>;
    return result.rows.map((row) => ({
      organizationId: row.organization_id,
      channelId: row.channel_id,
      notificationId: row.notification_id,
      notificationKind: row.notification_kind,
      channelKind: row.channel_kind,
      channelTopics: row.topics,
      telegramChatId: row.telegram_chat_id,
      push:
        row.push_endpoint && row.push_p256dh && row.push_auth
          ? { endpoint: row.push_endpoint, p256dh: row.push_p256dh, auth: row.push_auth }
          : null,
      recipientActive: row.member_status === 'active',
      read: row.read_at !== null,
      deliveries: row.deliveries ?? {},
      sentThisHour: Number(row.sent_this_hour),
      retryAttempts: row.retry_attempts === null ? null : Number(row.retry_attempts),
    }));
  });
}

// --- Claims and outcomes

export type AlertKey = Pick<DueAlert, 'organizationId' | 'channelId' | 'notificationId'>;
const keyOf = (key: AlertKey) =>
  sql`organization_id = ${key.organizationId} and channel_id = ${key.channelId} and notification_id = ${key.notificationId}`;

/** Takes one to send, committed first. False when another sender has it, or it moved on. */
export async function claimAlert(db: MailerDb, due: DueAlert): Promise<boolean> {
  return inAlertTx(
    db,
    async (tx) => {
      const result =
        due.retryAttempts === null
          ? await tx.execute(sql`
              insert into platform.alert_deliveries (organization_id, channel_id, notification_id, status, attempts)
              values (${due.organizationId}, ${due.channelId}, ${due.notificationId}, 'sending', 1)
              on conflict do nothing`)
          : await tx.execute(sql`
              update platform.alert_deliveries
                 set status = 'sending', attempts = attempts + 1, next_attempt_at = null, updated_at = now()
               where ${keyOf(due)} and status = 'retry' and attempts = ${due.retryAttempts}`);
      return (result.rowCount ?? 0) === 1;
    },
    due.organizationId,
  );
}

/** Records that one will not be sent, and why, so it is not looked at again. */
export async function skipAlert(db: MailerDb, due: DueAlert, code: string): Promise<void> {
  await inAlertTx(
    db,
    (tx) =>
      due.retryAttempts === null
        ? tx.execute(sql`
            insert into platform.alert_deliveries (organization_id, channel_id, notification_id, status, attempts, last_code)
            values (${due.organizationId}, ${due.channelId}, ${due.notificationId}, 'skipped', 0, ${code})
            on conflict do nothing`)
        : tx.execute(sql`
            update platform.alert_deliveries
               set status = 'skipped', next_attempt_at = null, last_code = ${code}, updated_at = now()
             where ${keyOf(due)} and status = 'retry'`),
    due.organizationId,
  );
}

export type AlertOutcome =
  | { status: 'sent' }
  | { status: 'retry'; code: string; retryAt: Date }
  | { status: 'failed'; code: string }
  /** The far end refused the channel for good, so it is removed with this reason. */
  | { status: 'revoke'; code: string };

export async function recordAlertOutcome(
  db: MailerDb,
  key: AlertKey,
  outcome: AlertOutcome,
): Promise<void> {
  await inAlertTx(db, async (tx) => {
    const status = outcome.status === 'revoke' ? 'failed' : outcome.status;
    const code = 'code' in outcome ? outcome.code : null;
    const retryAt = outcome.status === 'retry' ? outcome.retryAt : null;
    await tx.execute(sql`
      update platform.alert_deliveries
         set status = ${status}, last_code = ${code}, next_attempt_at = ${retryAt}, updated_at = now()
       where ${keyOf(key)} and status = 'sending'`);
    if (outcome.status === 'revoke')
      await tx.execute(sql`
        update platform.alert_channels
           set status = 'revoked', revoked_at = now(), revoke_code = ${outcome.code}, updated_at = now()
         where organization_id = ${key.organizationId} and id = ${key.channelId} and status = 'active'`);
  });
}

// --- Housekeeping

/** A claim older than this belongs to a sender that stopped. Nobody knows if it went, so it is not sent again. */
export async function settleStuckAlerts(db: MailerDb, leaseMs: number): Promise<number> {
  return inAlertTx(db, async (tx) => {
    const result = await tx.execute(sql`
      update platform.alert_deliveries set status = 'failed', last_code = 'LEASE_EXPIRED', updated_at = now()
       where status = 'sending' and updated_at < now() - make_interval(secs => ${leaseMs / 1000})`);
    return result.rowCount ?? 0;
  });
}

/** Settled deliveries are kept thirty days. */
export async function pruneAlerts(db: MailerDb): Promise<number> {
  return inAlertTx(db, async (tx) => {
    const result = await tx.execute(sql`
      delete from platform.alert_deliveries
       where status in ('sent','skipped','failed') and updated_at < now() - interval '30 days'`);
    return result.rowCount ?? 0;
  });
}
