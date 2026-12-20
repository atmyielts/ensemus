// The alert sender (ADR-044): links Telegram chats and sends Telegram and phone alerts. The web tier only
// stores channels. It runs under the `alerts` compose profile on the internal `mail` network, and reaches
// Telegram and each push service only through that host's own egress gateway. It reads the bot token and
// the VAPID private key from mounted files, and shares the mail worker's database login (D5).
import { writeFileSync } from 'node:fs';
import { readSecret } from '@ensemus/config';
import {
  activateTelegramChannel,
  claimAlert,
  openAlertDatabase,
  gatherDueAlerts,
  gatherTelegramReplies,
  moveTelegramCursor,
  pruneAlerts,
  pruneTelegramReplies,
  queueTelegramCommand,
  readTelegramCursor,
  recordAlertOutcome,
  settleStuckAlerts,
  settleTelegramReply,
  skipAlert,
  telegramVoiceAllowed,
} from '@ensemus/database/alerts';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { loadAlertConfig } from './alerts/config';
import { COMMANDS_PER_HOUR, runAlertPass, type AlertDeps } from './alerts/loop';
import { routedFetch } from './alerts/routed-fetch';
import { createSpeechReader, VOICE_BYTES_MAX } from './alerts/speech';
import { createTelegramApi } from './alerts/telegram';
import { createPushSender } from './alerts/web-push';

const log = createLogger('alert-worker');
const PASS_INTERVAL_MS = 5_000;
const PRUNE_INTERVAL_MS = 60 * 60_000;
const LEASE_MS = 5 * 60_000;

async function main() {
  const config = loadAlertConfig();
  const { db, close } = openAlertDatabase(readSecret('DATABASE_URL_MAILER'));
  const outside = config.routes === 'direct' ? fetch : routedFetch(config.routes);
  // A sound is larger and slower than any other answer, so it has a connection of its own.
  const voice =
    config.routes === 'direct' ? fetch : routedFetch(config.routes, 30_000, VOICE_BYTES_MAX);
  const deps: AlertDeps = {
    store: {
      readTelegramCursor: () => readTelegramCursor(db),
      moveTelegramCursor: (next) => moveTelegramCursor(db, next),
      activateTelegramChannel: (sha, chatId) => activateTelegramChannel(db, sha, chatId),
      gatherDueAlerts: (options) => gatherDueAlerts(db, options),
      claimAlert: (due) => claimAlert(db, due),
      skipAlert: (due, code) => skipAlert(db, due, code),
      recordAlertOutcome: (key, outcome) => recordAlertOutcome(db, key, outcome),
      queueTelegramCommand: (chatId, command) =>
        queueTelegramCommand(db, chatId, command, COMMANDS_PER_HOUR),
      telegramVoiceAllowed: (chatId) => telegramVoiceAllowed(db, chatId, COMMANDS_PER_HOUR),
      gatherTelegramReplies: (limit) => gatherTelegramReplies(db, limit),
      settleTelegramReply: (reply, outcome) => settleTelegramReply(db, reply, outcome),
    },
    telegram: config.telegramToken
      ? createTelegramApi(
          config.telegramToken,
          outside,
          undefined,
          config.speech ? voice : undefined,
        )
      : undefined,
    hear: config.speech ? createSpeechReader(config.speech, voice) : undefined,
    push: config.push ? createPushSender(config.push, outside) : undefined,
    publicUrl: config.publicUrl,
    log: { info: (event, fields) => log.info(event, fields ?? {}) },
  };

  // The container health check reads this file. A stuck pass stops updates, so it is never hidden.
  const beat = () => writeFileSync('/tmp/worker-alive', String(Date.now()));
  beat();
  let stopping = false;
  const stop = () => {
    stopping = true;
  };
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);

  log.info('alert_worker.started', {
    telegram: Boolean(config.telegramToken),
    push: Boolean(config.push),
    speech: Boolean(config.speech),
  });
  let lastPrune = 0;
  while (!stopping) {
    try {
      if (Date.now() - lastPrune > PRUNE_INTERVAL_MS) {
        await pruneAlerts(db);
        await pruneTelegramReplies(db);
        lastPrune = Date.now();
      }
      await settleStuckAlerts(db, LEASE_MS);
      const { linked, sent, skipped } = await runAlertPass(deps);
      if (linked || sent || skipped) log.info('alert_worker.pass', { linked, sent, skipped });
    } catch (error) {
      // The durable state is in the rows, so the next pass picks up where this one stopped.
      log.warn('alert_worker.pass_failed', { errorCode: errorCode(error) });
    }
    beat();
    await new Promise((resolve) => setTimeout(resolve, PASS_INTERVAL_MS));
  }
  log.info('alert_worker.stopped', {});
  await close();
}

main().catch((error: unknown) => {
  log.error('alert_worker.crashed', { errorCode: errorCode(error) });
  process.exit(1);
});
