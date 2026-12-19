import { createHash } from 'node:crypto';
import type { AlertKey, AlertOutcome, DueAlert } from '@ensemus/database/alerts';
import { describe, expect, it, vi } from 'vitest';
import { linkTelegramChats, sendDueAlerts, type AlertStore } from './loop';
import type { TelegramApi } from './telegram';

const due = (overrides: Partial<DueAlert> = {}): DueAlert => ({
  organizationId: 'org-1',
  channelId: 'channel-1',
  notificationId: `n-${Math.random()}`,
  notificationKind: 'approval.requested',
  channelKind: 'telegram',
  channelTopics: ['approvals', 'answers'],
  telegramChatId: '42',
  push: null,
  recipientActive: true,
  language: null,
  read: false,
  deliveries: {},
  sentThisHour: 0,
  retryAttempts: null,
  ...overrides,
});

function fakeStore(items: DueAlert[], claimable = true) {
  const outcomes: Array<[AlertKey, AlertOutcome]> = [];
  const skips: Array<[DueAlert, string]> = [];
  const store: AlertStore = {
    readTelegramCursor: vi.fn(async () => 5),
    moveTelegramCursor: vi.fn(async () => undefined),
    activateTelegramChannel: vi.fn(
      async (sha: string) => sha === createHash('sha256').update('c'.repeat(40)).digest('hex'),
    ),
    gatherDueAlerts: vi.fn(async () => items),
    claimAlert: vi.fn(async () => claimable),
    skipAlert: vi.fn(async (item: DueAlert, code: string) => {
      skips.push([item, code]);
    }),
    recordAlertOutcome: vi.fn(async (key: AlertKey, outcome: AlertOutcome) => {
      outcomes.push([key, outcome]);
    }),
  };
  return { store, outcomes, skips };
}

const telegram = (send: TelegramApi['sendMessage'] = async () => ({ status: 'sent' })) => ({
  sendMessage: vi.fn(send),
  getUpdates: vi.fn(async () => [
    { updateId: 7, privateMessage: { chatId: '42', text: `/start ${'c'.repeat(40)}` } },
    { updateId: 8, privateMessage: { chatId: '43', text: `/start ${'d'.repeat(40)}` } },
    { updateId: 9 },
  ]),
});
const log = { info: vi.fn() };
const publicUrl = 'https://app.ensemus.test';

describe('linking a Telegram chat', () => {
  it('links the chat whose code is good, answers both, and moves past every update', async () => {
    const { store } = fakeStore([]);
    const api = telegram();
    await expect(linkTelegramChats({ store, telegram: api, publicUrl, log })).resolves.toBe(1);
    expect(store.activateTelegramChannel).toHaveBeenCalledTimes(2);
    expect(api.sendMessage).toHaveBeenNthCalledWith(1, '42', expect.stringContaining('Connected'));
    expect(api.sendMessage).toHaveBeenNthCalledWith(2, '43', expect.stringContaining('expired'));
    expect(store.moveTelegramCursor).toHaveBeenCalledWith(10);
  });

  it('does nothing without a bot', async () => {
    const { store } = fakeStore([]);
    await expect(linkTelegramChats({ store, publicUrl, log })).resolves.toBe(0);
    expect(store.readTelegramCursor).not.toHaveBeenCalled();
  });
});

describe('sending what is due', () => {
  it('sends one fixed sentence and the inbox link, and nothing about the item', async () => {
    const item = due();
    const { store, outcomes } = fakeStore([item]);
    const api = telegram();
    await expect(sendDueAlerts({ store, telegram: api, publicUrl, log })).resolves.toEqual({
      sent: 1,
      skipped: 0,
    });
    expect(api.sendMessage).toHaveBeenCalledWith(
      '42',
      'Something is waiting for your decision in Ensemus.\nhttps://app.ensemus.test/o/org-1/inbox',
    );
    expect(outcomes).toEqual([[item, { status: 'sent' }]]);
  });

  it('skips with a reason what the person would not want, and sends nothing for it', async () => {
    const daily = due({ deliveries: { approvals: 'daily' } });
    const left = due({ recipientActive: false });
    const { store, skips } = fakeStore([daily, left]);
    const api = telegram();
    await sendDueAlerts({ store, telegram: api, publicUrl, log });
    expect(skips.map(([, code]) => code)).toEqual(['PREFERENCE_OFF', 'RECIPIENT_GONE']);
    expect(api.sendMessage).not.toHaveBeenCalled();
  });

  it('sends nothing it could not claim first', async () => {
    const { store, outcomes } = fakeStore([due()], false);
    const api = telegram();
    await sendDueAlerts({ store, telegram: api, publicUrl, log });
    expect(api.sendMessage).not.toHaveBeenCalled();
    expect(outcomes).toEqual([]);
  });

  it('keeps to the hourly limit within one pass', async () => {
    const items = Array.from({ length: 3 }, () => due({ sentThisHour: 28 }));
    const { store, skips } = fakeStore(items);
    await sendDueAlerts({ store, telegram: telegram(), publicUrl, log });
    expect(skips.map(([, code]) => code)).toEqual(['THROTTLED']);
  });

  it('tries again later, and gives up after the third try', async () => {
    const now = new Date('2026-12-18T09:00:00Z');
    const busy = telegram(async () => ({ status: 'retry', code: 'RATE_LIMITED' }));
    const first = fakeStore([due()]);
    await sendDueAlerts({ store: first.store, telegram: busy, publicUrl, log, now: () => now });
    expect(first.outcomes[0]![1]).toEqual({
      status: 'retry',
      code: 'RATE_LIMITED',
      retryAt: new Date(now.getTime() + 60_000),
    });
    const last = fakeStore([due({ retryAttempts: 2 })]);
    await sendDueAlerts({ store: last.store, telegram: busy, publicUrl, log, now: () => now });
    expect(last.outcomes[0]![1]).toEqual({ status: 'failed', code: 'RATE_LIMITED' });
  });

  it('never calls a push address outside the known services, and removes that channel', async () => {
    const push = vi.fn();
    const item = due({
      channelKind: 'web_push',
      telegramChatId: null,
      push: { endpoint: 'https://169.254.169.254/latest', p256dh: 'x', auth: 'y' },
    });
    const { store, outcomes } = fakeStore([item]);
    await sendDueAlerts({ store, push, publicUrl, log });
    expect(push).not.toHaveBeenCalled();
    expect(outcomes[0]![1]).toEqual({ status: 'revoke', code: 'ENDPOINT_REFUSED' });
  });

  it('sends a phone the sentence and the path only', async () => {
    const push = vi.fn(async () => ({ status: 'sent' as const }));
    const subscription = {
      endpoint: 'https://fcm.googleapis.com/fcm/send/abc',
      p256dh: 'k',
      auth: 'a',
    };
    const { store } = fakeStore([
      due({ channelKind: 'web_push', telegramChatId: null, push: subscription }),
    ]);
    await sendDueAlerts({ store, push, publicUrl, log });
    expect(push).toHaveBeenCalledWith(subscription, {
      body: 'Something is waiting for your decision in Ensemus.',
      path: '/o/org-1/inbox',
    });
  });
});
