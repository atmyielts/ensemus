import { describe, expect, it, vi } from 'vitest';
import { createTelegramApi, parseUpdates, telegramOutcomeOf } from './telegram';

const TOKEN = `123456:${'A'.repeat(35)}`;

describe('what Telegram said', () => {
  it('reads each answer as a code', () => {
    expect(telegramOutcomeOf(200, { ok: true })).toEqual({ status: 'sent' });
    expect(telegramOutcomeOf(403, { ok: false, error_code: 403 })).toMatchObject({
      status: 'revoke',
      code: 'BOT_BLOCKED',
    });
    expect(
      telegramOutcomeOf(400, {
        ok: false,
        error_code: 400,
        description: 'Bad Request: chat not found',
      }),
    ).toMatchObject({ status: 'revoke', code: 'CHAT_NOT_FOUND' });
    expect(telegramOutcomeOf(429, { ok: false, error_code: 429 }).status).toBe('retry');
    expect(telegramOutcomeOf(502, null).status).toBe('retry');
    expect(telegramOutcomeOf(401, { ok: false, error_code: 401 })).toMatchObject({
      code: 'TOKEN_REJECTED',
    });
    expect(
      telegramOutcomeOf(400, { ok: false, error_code: 400, description: 'other' }),
    ).toMatchObject({ code: 'TELEGRAM_REJECTED' });
  });
});

describe('reading the bot’s updates', () => {
  it('keeps the text of private messages only', () => {
    const updates = parseUpdates([
      { update_id: 10, message: { chat: { id: 42, type: 'private' }, text: '/start abc' } },
      { update_id: 11, message: { chat: { id: -100, type: 'group' }, text: '/start abc' } },
      { update_id: 12, edited_message: {} },
      { update_id: 'x' },
    ]);
    expect(updates).toEqual([
      { updateId: 10, privateMessage: { chatId: '42', text: '/start abc' } },
      { updateId: 11 },
      { updateId: 12 },
    ]);
  });
});

describe('the API client', () => {
  it('posts the message without a link preview, and never throws', async () => {
    const fetchImpl = vi.fn(
      async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    const api = createTelegramApi(TOKEN, fetchImpl as unknown as typeof fetch, 'https://tg.test');
    await expect(api.sendMessage('42', 'Hello')).resolves.toEqual({ status: 'sent' });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`https://tg.test/bot${TOKEN}/sendMessage`);
    expect(JSON.parse(String(init.body))).toEqual({
      chat_id: '42',
      text: 'Hello',
      link_preview_options: { is_disabled: true },
    });

    const failing = createTelegramApi(TOKEN, (async () => {
      throw new Error(`refused https://tg.test/bot${TOKEN}`);
    }) as unknown as typeof fetch);
    await expect(failing.sendMessage('42', 'x')).resolves.toEqual({
      status: 'retry',
      code: 'NETWORK_FAILED',
    });
    await expect(failing.getUpdates(0)).resolves.toBeNull();
  });

  it('refuses something that is not a bot token', () => {
    expect(() => createTelegramApi('nope')).toThrow('TELEGRAM_TOKEN_INVALID');
  });
});
