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

describe('voice messages', () => {
  const voice = (over: object = {}, chat: object = { id: 42, type: 'private' }) =>
    parseUpdates([
      {
        update_id: 1,
        message: { chat, voice: { file_id: 'AbC-1', duration: 4, file_size: 9, ...over } },
      },
    ])[0];

  it('are read from private chats only, and an odd one counts as too large', () => {
    expect(voice()?.voice).toEqual({ chatId: '42', fileId: 'AbC-1', seconds: 4, bytes: 9 });
    expect(voice({}, { id: -1, type: 'group' })?.voice).toBeUndefined();
    expect(voice({ file_id: '../x' })?.voice).toBeUndefined();
    expect(voice({ file_size: undefined })?.voice?.bytes).toBe(Infinity);
  });

  it('are fetched only from a plain path, over the connection made for them', async () => {
    const answer = (path: string) =>
      (async () =>
        new Response(
          JSON.stringify({ ok: true, result: { file_path: path } }),
        )) as unknown as typeof fetch;
    const files = vi.fn(async () => new Response('sound'));
    const read = (path: string) =>
      createTelegramApi(TOKEN, answer(path), 'https://tg.test', files as unknown as typeof fetch)
        .readVoice!('AbC-1');
    expect((await read('voice/file_1.oga'))?.toString()).toBe('sound');
    expect(files.mock.calls[0]).toEqual([
      `https://tg.test/file/bot${TOKEN}/voice/file_1.oga`,
      expect.anything(),
    ]);
    expect(await read('../../secret')).toBeNull();
    expect(await read('https://elsewhere.test/x')).toBeNull();
    expect(files).toHaveBeenCalledTimes(1);
    expect(createTelegramApi(TOKEN, answer('x')).readVoice).toBeUndefined();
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
