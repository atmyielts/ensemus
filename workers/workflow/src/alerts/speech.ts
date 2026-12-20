// Turning a voice message into words (ADR-079 D7), by the one speech service an operator has set up. It takes
// the request most of them share: a POST of the sound as a form, answered with `{"text": "…"}`. Off unless
// configured. Nothing here logs the sound, the words, the key or the address: only whether it worked.
import { randomBytes } from 'node:crypto';

export type SpeechConfig = { url: string; key: string; model: string };
/** The words, or null when they could not be had. */
export type SpeechReader = (sound: Buffer) => Promise<string | null>;

export const VOICE_SECONDS_MAX = 120;
export const VOICE_BYTES_MAX = 2 * 1024 * 1024;
/** One command's body, as the queue holds it. */
const WORDS_MAX = 2000;

/** The form by hand, because the routed connection sends bytes and nothing else. */
export function speechForm(sound: Buffer, model: string, boundary: string): Buffer {
  const line = (text: string) => Buffer.from(`${text}\r\n`, 'utf8');
  return Buffer.concat([
    line(`--${boundary}`),
    line('Content-Disposition: form-data; name="model"'),
    line(''),
    line(model),
    line(`--${boundary}`),
    line('Content-Disposition: form-data; name="response_format"'),
    line(''),
    line('json'),
    line(`--${boundary}`),
    line('Content-Disposition: form-data; name="file"; filename="voice.ogg"'),
    line('Content-Type: audio/ogg'),
    line(''),
    sound,
    line(''),
    line(`--${boundary}--`),
  ]);
}

export function createSpeechReader(
  config: SpeechConfig,
  fetchImpl: typeof fetch = fetch,
): SpeechReader {
  return async (sound) => {
    if (sound.length === 0 || sound.length > VOICE_BYTES_MAX) return null;
    const boundary = `ensemus-${randomBytes(16).toString('hex')}`;
    try {
      const response = await fetchImpl(config.url, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(30_000),
        headers: {
          authorization: `Bearer ${config.key}`,
          'content-type': `multipart/form-data; boundary=${boundary}`,
        },
        body: speechForm(sound, config.model, boundary) as Uint8Array<ArrayBuffer>,
      });
      if (!response.ok) return null;
      const reply = (await response.json()) as { text?: unknown } | null;
      if (typeof reply?.text !== 'string') return null;
      const words = reply.text
        .replace(/[^\P{Cc}\n]/gu, ' ')
        .replace(/[ \t]+/g, ' ')
        .trim()
        .slice(0, WORDS_MAX);
      return words || null;
    } catch {
      return null;
    }
  };
}
