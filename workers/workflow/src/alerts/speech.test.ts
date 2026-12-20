import { describe, expect, it, vi } from 'vitest';
import { createSpeechReader, speechForm, VOICE_BYTES_MAX } from './speech';

const config = {
  url: 'https://speech.test/v1/audio/transcriptions',
  key: 'k'.repeat(40),
  model: 'm',
};
const answering = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));

describe('reading a voice message', () => {
  it('sends the sound whole, with the key in a header and never in the address', async () => {
    const call = answering({ text: ' Javob yoz,\u0000 iltimos ' });
    expect(await createSpeechReader(config, call)(Buffer.from('OggS-sound'))).toBe(
      'Javob yoz, iltimos',
    );
    const [url, init] = call.mock.calls[0]!;
    expect(url).toBe(config.url);
    expect(new Headers(init?.headers).get('authorization')).toBe(`Bearer ${config.key}`);
    expect(init?.redirect).toBe('error');
    expect(Buffer.from(init?.body as Uint8Array).toString('utf8')).toContain('OggS-sound');
  });

  it('keeps the bytes of the sound exactly as they came', () => {
    const sound = Buffer.from([0, 255, 13, 10, 45, 45, 7]);
    expect(speechForm(sound, 'm', 'b').includes(sound)).toBe(true);
  });

  it('says nothing was heard when the service fails, refuses or answers oddly', async () => {
    const sound = Buffer.from('x');
    expect(await createSpeechReader(config, answering({ text: 'x' }, 401))(sound)).toBeNull();
    expect(await createSpeechReader(config, answering({ words: 'x' }))(sound)).toBeNull();
    expect(await createSpeechReader(config, answering({ text: '  ' }))(sound)).toBeNull();
    const broken = vi.fn<typeof fetch>(async () => Promise.reject(new Error('down')));
    expect(await createSpeechReader(config, broken)(sound)).toBeNull();
  });

  it('never sends a sound that is empty or too large', async () => {
    const call = answering({ text: 'x' });
    expect(await createSpeechReader(config, call)(Buffer.alloc(0))).toBeNull();
    expect(await createSpeechReader(config, call)(Buffer.alloc(VOICE_BYTES_MAX + 1))).toBeNull();
    expect(call).not.toHaveBeenCalled();
  });
});
