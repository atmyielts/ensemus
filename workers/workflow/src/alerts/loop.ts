// One pass of the alert sender (ADR-044): link any Telegram chats whose codes arrived, then send what is
// due. Everything outside is behind small ports, so the pass is tested without a database or a network.
import { createHash } from 'node:crypto';
import {
  ALERT_SETTLE_MS,
  ALERT_WINDOW_MS,
  MAX_ALERT_ATTEMPTS,
  alertPath,
  alertSentence,
  decideAlert,
  isAllowedPushEndpoint,
  telegramLinkCode,
} from '@ensemus/domain/alerts';
import { notificationTopicOf, type NotificationDelivery } from '@ensemus/domain/mail';
import type { AlertKey, AlertOutcome, DueAlert } from '@ensemus/database/alerts';
import type { TelegramApi } from './telegram';
import type { PushSender } from './web-push';

export type AlertStore = {
  readTelegramCursor(): Promise<number>;
  moveTelegramCursor(next: number): Promise<void>;
  activateTelegramChannel(codeSha256: string, chatId: string): Promise<boolean>;
  gatherDueAlerts(options: {
    windowMs: number;
    settleMs: number;
    limit: number;
  }): Promise<DueAlert[]>;
  claimAlert(due: DueAlert): Promise<boolean>;
  skipAlert(due: DueAlert, code: string): Promise<void>;
  recordAlertOutcome(key: AlertKey, outcome: AlertOutcome): Promise<void>;
};

export type AlertDeps = {
  store: AlertStore;
  /** Absent when the operator has not set up a bot. */
  telegram?: TelegramApi | undefined;
  /** Absent when the operator has not set up VAPID keys. */
  push?: PushSender | undefined;
  publicUrl: string;
  now?: () => Date;
  log: { info(event: string, fields?: Record<string, unknown>): void };
};

const LINKED =
  'Connected. Ensemus will alert you here. To stop, remove this chat on your alerts page in Ensemus.';
const NOT_LINKED =
  'That link has expired or was already used. Open your alerts page in Ensemus and connect Telegram again.';
const BATCH = 200;

/** Waits longer after each failed try: one minute, then four. */
const retryAt = (now: Date, attempts: number) =>
  new Date(now.getTime() + attempts * attempts * 60_000);

export async function linkTelegramChats(deps: AlertDeps): Promise<number> {
  const { telegram, store } = deps;
  if (!telegram) return 0;
  const offset = await store.readTelegramCursor();
  const updates = await telegram.getUpdates(offset);
  if (!updates || updates.length === 0) return 0;
  let linked = 0;
  for (const update of updates) {
    const code = telegramLinkCode(update.privateMessage?.text);
    if (!update.privateMessage || !code) continue;
    const sha = createHash('sha256').update(code).digest('hex');
    const ok = await store.activateTelegramChannel(sha, update.privateMessage.chatId);
    if (ok) linked += 1;
    // Best effort: the chat is linked whether or not this reply arrives.
    await telegram.sendMessage(update.privateMessage.chatId, ok ? LINKED : NOT_LINKED);
  }
  await store.moveTelegramCursor(Math.max(...updates.map((update) => update.updateId)) + 1);
  if (linked > 0) deps.log.info('alerts.telegram_linked', { count: linked });
  return linked;
}

async function deliver(deps: AlertDeps, due: DueAlert, now: Date): Promise<AlertOutcome> {
  const sentence = alertSentence(due.notificationKind);
  const path = alertPath(due.organizationId);
  if (due.channelKind === 'telegram') {
    if (!deps.telegram || !due.telegramChatId)
      return { status: 'failed', code: 'CHANNEL_NOT_SET_UP' };
    const outcome = await deps.telegram.sendMessage(
      due.telegramChatId,
      `${sentence}\n${new URL(path, deps.publicUrl).toString()}`,
    );
    return outcome.status === 'retry' ? { ...outcome, retryAt: retryAt(now, 1) } : outcome;
  }
  if (!deps.push || !due.push) return { status: 'failed', code: 'CHANNEL_NOT_SET_UP' };
  // Checked again here, so a row that somehow names another host is never called.
  if (!isAllowedPushEndpoint(due.push.endpoint))
    return { status: 'revoke', code: 'ENDPOINT_REFUSED' };
  const outcome = await deps.push(due.push, { body: sentence, path });
  return outcome.status === 'retry' ? { ...outcome, retryAt: retryAt(now, 1) } : outcome;
}

export async function sendDueAlerts(deps: AlertDeps): Promise<{ sent: number; skipped: number }> {
  const now = deps.now ?? (() => new Date());
  const due = await deps.store.gatherDueAlerts({
    windowMs: ALERT_WINDOW_MS,
    settleMs: ALERT_SETTLE_MS,
    limit: BATCH,
  });
  let sent = 0;
  let skipped = 0;
  // Counted as this pass goes, so one busy pass cannot pass the hourly limit either.
  const sentNow = new Map<string, number>();
  for (const item of due) {
    const delivery = item.deliveries[notificationTopicOf(item.notificationKind)] as
      NotificationDelivery | undefined;
    const decision = decideAlert({
      kind: item.notificationKind,
      delivery: delivery ?? null,
      channelTopics: item.channelTopics,
      read: item.read,
      recipientActive: item.recipientActive,
      sentThisHour: item.sentThisHour + (sentNow.get(item.channelId) ?? 0),
    });
    if (decision.action === 'skip') {
      await deps.store.skipAlert(item, decision.code);
      skipped += 1;
      continue;
    }
    if (!(await deps.store.claimAlert(item))) continue;
    const attempts = (item.retryAttempts ?? 0) + 1;
    let outcome = await deliver(deps, item, now());
    if (outcome.status === 'retry') {
      outcome =
        attempts >= MAX_ALERT_ATTEMPTS
          ? { status: 'failed', code: outcome.code }
          : { ...outcome, retryAt: retryAt(now(), attempts) };
    }
    await deps.store.recordAlertOutcome(item, outcome);
    if (outcome.status === 'sent') {
      sent += 1;
      sentNow.set(item.channelId, (sentNow.get(item.channelId) ?? 0) + 1);
    } else {
      deps.log.info('alerts.not_sent', { status: outcome.status, code: outcome.code });
    }
  }
  return { sent, skipped };
}

export async function runAlertPass(deps: AlertDeps) {
  const linked = await linkTelegramChats(deps);
  const { sent, skipped } = await sendDueAlerts(deps);
  return { linked, sent, skipped };
}
