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
import { messageLanguage } from '@ensemus/domain/mail-words';
import {
  COMMANDS_PER_HOUR,
  TELEGRAM_HELP,
  TELEGRAM_NOT_ENABLED,
  VOICE_NOT_HEARD,
  VOICE_OFF,
  VOICE_TOO_LONG,
  parseTelegramCommand,
} from '@ensemus/domain/telegram-commands';
import type {
  AlertKey,
  AlertOutcome,
  DueAlert,
  DueReply,
  QueueOutcome,
  QueuedCommand,
} from '@ensemus/database/alerts';
import { VOICE_BYTES_MAX, VOICE_SECONDS_MAX, type SpeechReader } from './speech';
import type { TelegramApi, TelegramUpdate } from './telegram';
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
  /** Working from Telegram (ADR-052). Absent in a sender that only alerts. */
  queueTelegramCommand?(chatId: string, command: QueuedCommand): Promise<QueueOutcome>;
  /** Whether this chat's company lets the bot listen (ADR-079 D7). */
  telegramVoiceAllowed?(chatId: string): Promise<'yes' | 'off' | 'not_enabled' | 'rate_limited'>;
  gatherTelegramReplies?(limit: number): Promise<DueReply[]>;
  settleTelegramReply?(reply: DueReply, outcome: 'sent' | 'failed' | 'retry'): Promise<void>;
};

export type AlertDeps = {
  store: AlertStore;
  /** Absent when the operator has not set up a bot. */
  telegram?: TelegramApi | undefined;
  /** Absent when the operator has not set up a speech service. */
  hear?: SpeechReader | undefined;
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
    if (update.voice) {
      await takeVoice(deps, update.voice);
      continue;
    }
    const code = telegramLinkCode(update.privateMessage?.text);
    if (update.privateMessage && !code) {
      await takeCommand(deps, update.privateMessage.chatId, update.privateMessage.text);
      continue;
    }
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

/**
 * A message that is a command (ADR-052). Help is answered here. Anything else is queued for the platform
 * worker, which answers it, and only if the chat is set up for commands in a company that allows them.
 * Plain text that is not a command is ignored, as before.
 */
async function takeCommand(deps: AlertDeps, chatId: string, text: string) {
  const { telegram, store } = deps;
  if (!telegram || !store.queueTelegramCommand || !text.trimStart().startsWith('/')) return;
  const command = parseTelegramCommand(text);
  if (!command || command.kind === 'help') {
    await telegram.sendMessage(chatId, TELEGRAM_HELP);
    return;
  }
  const queued: QueuedCommand = { kind: command.kind };
  if ('ref' in command) queued.refCode = command.ref;
  if (command.kind === 'new') queued.body = command.title;
  if (command.kind === 'ask') queued.body = command.body;
  if (command.kind === 'reply') queued.body = command.body;
  if (command.kind === 'reject') queued.body = command.reason;
  const outcome = await store.queueTelegramCommand(chatId, queued);
  if (outcome === 'not_enabled') await telegram.sendMessage(chatId, TELEGRAM_NOT_ENABLED);
  if (outcome === 'queued') deps.log.info('alerts.telegram_command_queued', { kind: command.kind });
}

/**
 * A voice message (ADR-079 D7). The company is asked first, so nobody's sound is fetched or sent to the speech
 * service where that is not allowed. What was heard is queued as words, to be said back: it does nothing until
 * the person answers /yes. The sound is held only while this runs.
 */
async function takeVoice(deps: AlertDeps, voice: NonNullable<TelegramUpdate['voice']>) {
  const { telegram, store, hear } = deps;
  if (!telegram || !store.queueTelegramCommand) return;
  const say = (text: string) => telegram.sendMessage(voice.chatId, text);
  const allowed = await store.telegramVoiceAllowed?.(voice.chatId);
  if (allowed === 'rate_limited') return;
  if (allowed === 'not_enabled') {
    await say(TELEGRAM_NOT_ENABLED);
    return;
  }
  if (allowed !== 'yes' || !hear || !telegram.readVoice) {
    await say(VOICE_OFF);
    return;
  }
  if (voice.seconds > VOICE_SECONDS_MAX || voice.bytes > VOICE_BYTES_MAX) {
    await say(VOICE_TOO_LONG);
    return;
  }
  const sound = await telegram.readVoice(voice.fileId);
  const words = sound && (await hear(sound));
  if (!words) {
    await say(VOICE_NOT_HEARD);
    return;
  }
  const outcome = await store.queueTelegramCommand(voice.chatId, { kind: 'heard', body: words });
  if (outcome === 'not_enabled') await say(TELEGRAM_NOT_ENABLED);
  if (outcome === 'queued') deps.log.info('alerts.telegram_command_queued', { kind: 'heard' });
}

const REPLY_BATCH = 50;

/** Sends the platform worker's replies. A chat that has gone fails its reply; a refusal is not retried. */
export async function sendTelegramReplies(deps: AlertDeps): Promise<number> {
  const { telegram, store } = deps;
  if (!telegram || !store.gatherTelegramReplies || !store.settleTelegramReply) return 0;
  let sent = 0;
  for (const reply of await store.gatherTelegramReplies(REPLY_BATCH)) {
    if (!reply.chatId) {
      await store.settleTelegramReply(reply, 'failed');
      continue;
    }
    const outcome = await telegram.sendMessage(reply.chatId, reply.body);
    if (outcome.status === 'sent') {
      sent += 1;
      await store.settleTelegramReply(reply, 'sent');
    } else if (outcome.status === 'retry' && reply.attempts + 1 < MAX_ALERT_ATTEMPTS) {
      await store.settleTelegramReply(reply, 'retry');
    } else {
      await store.settleTelegramReply(reply, 'failed');
    }
  }
  return sent;
}

export { COMMANDS_PER_HOUR };

async function deliver(deps: AlertDeps, due: DueAlert, now: Date): Promise<AlertOutcome> {
  const sentence = alertSentence(due.notificationKind, messageLanguage(due.language));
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
  await sendTelegramReplies(deps);
  return { linked, sent, skipped };
}
