// ADR-052: the alert sender's half of working from Telegram, with every port faked.
import type { DueReply, QueuedCommand } from '@ensemus/database/alerts';
import { TELEGRAM_HELP, TELEGRAM_NOT_ENABLED } from '@ensemus/domain/telegram-commands';
import { describe, expect, it, vi } from 'vitest';
import { linkTelegramChats, sendTelegramReplies, type AlertStore } from './loop';
import type { TelegramApi, TelegramOutcome } from './telegram';

function store(queue: NonNullable<AlertStore['queueTelegramCommand']>, replies: DueReply[] = []) {
  const settled: Array<[string, string]> = [];
  const value: AlertStore = {
    readTelegramCursor: vi.fn(async () => 0),
    moveTelegramCursor: vi.fn(async () => undefined),
    activateTelegramChannel: vi.fn(async () => false),
    gatherDueAlerts: vi.fn(async () => []),
    claimAlert: vi.fn(async () => true),
    skipAlert: vi.fn(async () => undefined),
    recordAlertOutcome: vi.fn(async () => undefined),
    queueTelegramCommand: queue,
    gatherTelegramReplies: vi.fn(async () => replies),
    settleTelegramReply: vi.fn(async (reply: DueReply, outcome: string) => {
      settled.push([reply.id, outcome]);
    }),
  };
  return { value, settled };
}

const api = (texts: string[], send?: () => Promise<TelegramOutcome>): TelegramApi => ({
  sendMessage: vi.fn(send ?? (async () => ({ status: 'sent' }) as const)),
  getUpdates: vi.fn(async () =>
    texts.map((text, i) => ({ updateId: i + 1, privateMessage: { chatId: '42', text } })),
  ),
});
const log = { info: vi.fn() };
const publicUrl = 'https://app.ensemus.test';

describe('commands from a chat', () => {
  it('queues a command, with its code and text, and answers nothing itself', async () => {
    const queue = vi.fn(async (_chat: string, _command: QueuedCommand) => 'queued' as const);
    const { value } = store(queue);
    const telegram = api(['/reject ab2cd wrong price', '/new Order paper']);
    await linkTelegramChats({ store: value, telegram, publicUrl, log });
    expect(queue).toHaveBeenCalledWith('42', {
      kind: 'reject',
      refCode: 'AB2CD',
      body: 'wrong price',
    });
    expect(queue).toHaveBeenCalledWith('42', { kind: 'new', body: 'Order paper' });
    expect(telegram.sendMessage).not.toHaveBeenCalled();
  });

  it('answers help, and a chat that is not set up, without queueing either', async () => {
    const queue = vi.fn(async () => 'not_enabled' as const);
    const { value } = store(queue);
    const telegram = api(['/help', '/frobnicate', '/list']);
    await linkTelegramChats({ store: value, telegram, publicUrl, log });
    expect(telegram.sendMessage).toHaveBeenCalledWith('42', TELEGRAM_HELP);
    expect(telegram.sendMessage).toHaveBeenCalledWith('42', TELEGRAM_NOT_ENABLED);
    expect(queue).toHaveBeenCalledTimes(1);
  });

  it('ignores plain text, as before, and says nothing when a chat sends too much', async () => {
    const queue = vi.fn(async () => 'rate_limited' as const);
    const { value } = store(queue);
    const telegram = api(['hello there', '/list']);
    await linkTelegramChats({ store: value, telegram, publicUrl, log });
    expect(queue).toHaveBeenCalledTimes(1);
    expect(telegram.sendMessage).not.toHaveBeenCalled();
  });

  it('still links a chat whose code arrives, with commands on', async () => {
    const queue = vi.fn(async () => 'queued' as const);
    const { value } = store(queue);
    value.activateTelegramChannel = vi.fn(async () => true);
    const telegram = api([`/start ${'c'.repeat(40)}`]);
    await expect(linkTelegramChats({ store: value, telegram, publicUrl, log })).resolves.toBe(1);
    expect(queue).not.toHaveBeenCalled();
  });
});

describe('sending replies', () => {
  const reply = (id: string, chatId: string | null, attempts = 0): DueReply => ({
    organizationId: 'org-1',
    id,
    chatId,
    body: 'Comment added.',
    attempts,
  });

  it('sends each, fails one whose chat has gone, and retries a busy Telegram a few times', async () => {
    const { value, settled } = store(
      vi.fn(async () => 'queued' as const),
      [reply('a', '42'), reply('b', null), reply('c', '43', 0), reply('d', '44', 2)],
    );
    const results: TelegramOutcome[] = [
      { status: 'sent' },
      { status: 'retry', code: 'RATE_LIMITED' },
      { status: 'retry', code: 'RATE_LIMITED' },
    ];
    const telegram = api([], async () => results.shift()!);
    await expect(sendTelegramReplies({ store: value, telegram, publicUrl, log })).resolves.toBe(1);
    expect(settled).toEqual([
      ['a', 'sent'],
      ['b', 'failed'],
      ['c', 'retry'],
      ['d', 'failed'],
    ]);
  });

  it('does nothing without a bot', async () => {
    const { value } = store(
      vi.fn(async () => 'queued' as const),
      [reply('a', '42')],
    );
    await expect(sendTelegramReplies({ store: value, publicUrl, log })).resolves.toBe(0);
  });
});
