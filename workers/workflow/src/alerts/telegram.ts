// The Telegram Bot API, for alerts (ADR-044). The token is in the request path, so no error, log line or
// outcome here ever carries a URL or anything Telegram said: only codes.
export type TelegramOutcome =
  | { status: 'sent' }
  | { status: 'retry'; code: 'RATE_LIMITED' | 'TELEGRAM_UNAVAILABLE' | 'NETWORK_FAILED' }
  | { status: 'revoke'; code: 'BOT_BLOCKED' | 'CHAT_NOT_FOUND' }
  | { status: 'failed'; code: 'TOKEN_REJECTED' | 'TELEGRAM_REJECTED' };

export type TelegramUpdate = {
  updateId: number;
  /** Set only for a text message in a private chat. Groups and channels cannot link anyone. */
  privateMessage?: { chatId: string; text: string };
  /** A voice message in a private chat, instead of text. */
  voice?: { chatId: string; fileId: string; seconds: number; bytes: number };
};

export type TelegramApi = {
  sendMessage(chatId: string, text: string): Promise<TelegramOutcome>;
  /** Null when Telegram could not be asked. The cursor then stays where it was. */
  getUpdates(offset: number): Promise<TelegramUpdate[] | null>;
  /** A voice message's sound, or null. Absent where this server does not listen. */
  readVoice?(fileId: string): Promise<Buffer | null>;
};

type Reply = {
  ok?: boolean;
  error_code?: number;
  description?: string;
  result?: unknown;
};

/** What Telegram said, as a code. Its description is read only to tell a missing chat apart. */
export function telegramOutcomeOf(httpStatus: number, reply: Reply | null): TelegramOutcome {
  if (reply?.ok === true) return { status: 'sent' };
  const code = reply?.error_code ?? httpStatus;
  if (code === 403) return { status: 'revoke', code: 'BOT_BLOCKED' };
  if (code === 400 && /chat not found/i.test(reply?.description ?? ''))
    return { status: 'revoke', code: 'CHAT_NOT_FOUND' };
  if (code === 429) return { status: 'retry', code: 'RATE_LIMITED' };
  if (code === 401 || code === 404) return { status: 'failed', code: 'TOKEN_REJECTED' };
  if (code >= 500) return { status: 'retry', code: 'TELEGRAM_UNAVAILABLE' };
  return { status: 'failed', code: 'TELEGRAM_REJECTED' };
}

const CHAT_ID = /^[0-9]{1,20}$/;
const FILE_ID = /^[A-Za-z0-9_-]{1,200}$/;
/** Where Telegram says a file is. Only a plain relative path is ever asked for. */
const FILE_PATH = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*(?:\.[A-Za-z0-9]+)?$/;
/** A whole command and its words. */
const TEXT_MAX = 2100;
const size = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : Infinity;

export function parseUpdates(result: unknown): TelegramUpdate[] {
  if (!Array.isArray(result)) return [];
  const updates: TelegramUpdate[] = [];
  for (const raw of result as Array<Record<string, unknown>>) {
    const updateId = raw?.update_id;
    if (typeof updateId !== 'number' || !Number.isSafeInteger(updateId) || updateId < 0) continue;
    const message = raw.message as
      | {
          chat?: { id?: unknown; type?: unknown };
          text?: unknown;
          voice?: { file_id?: unknown; duration?: unknown; file_size?: unknown };
        }
      | undefined;
    const chatId = message?.chat?.id;
    const update: TelegramUpdate = { updateId };
    if (
      message?.chat?.type === 'private' &&
      typeof chatId === 'number' &&
      CHAT_ID.test(String(chatId))
    ) {
      const fileId = message.voice?.file_id;
      if (typeof message.text === 'string')
        update.privateMessage = {
          chatId: String(chatId),
          text: message.text.slice(0, TEXT_MAX),
        };
      else if (typeof fileId === 'string' && FILE_ID.test(fileId))
        update.voice = {
          chatId: String(chatId),
          fileId,
          seconds: size(message.voice?.duration),
          bytes: size(message.voice?.file_size),
        };
    }
    updates.push(update);
  }
  return updates;
}

export function createTelegramApi(
  token: string,
  fetchImpl: typeof fetch = fetch,
  base = 'https://api.telegram.org',
  /** Fetches a sound, which is larger than any other answer. Without it, voice is not listened to. */
  voiceFetch?: typeof fetch,
): TelegramApi {
  if (!/^[0-9]{1,20}:[A-Za-z0-9_-]{30,64}$/.test(token)) throw new Error('TELEGRAM_TOKEN_INVALID');
  const call = async (method: string, body: unknown) => {
    const response = await fetchImpl(`${base}/bot${token}/${method}`, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const reply = (await response.json().catch(() => null)) as Reply | null;
    return { status: response.status, reply };
  };
  return {
    async sendMessage(chatId, text) {
      try {
        const { status, reply } = await call('sendMessage', {
          chat_id: chatId,
          text,
          link_preview_options: { is_disabled: true },
        });
        return telegramOutcomeOf(status, reply);
      } catch {
        return { status: 'retry', code: 'NETWORK_FAILED' };
      }
    },
    async getUpdates(offset) {
      try {
        const { reply } = await call('getUpdates', {
          offset,
          timeout: 0,
          limit: 100,
          allowed_updates: ['message'],
        });
        return reply?.ok === true ? parseUpdates(reply.result) : null;
      } catch {
        return null;
      }
    },
    ...(voiceFetch
      ? {
          async readVoice(fileId: string) {
            try {
              const { reply } = await call('getFile', { file_id: fileId });
              const path = (reply?.result as { file_path?: unknown } | undefined)?.file_path;
              if (reply?.ok !== true || typeof path !== 'string' || !FILE_PATH.test(path))
                return null;
              const response = await voiceFetch(`${base}/file/bot${token}/${path}`, {
                redirect: 'error',
                signal: AbortSignal.timeout(20_000),
              });
              return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
            } catch {
              return null;
            }
          },
        }
      : {}),
  };
}
