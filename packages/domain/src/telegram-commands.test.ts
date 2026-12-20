import { describe, expect, it } from 'vitest';
import {
  REF_ALPHABET,
  REF_LENGTH,
  TELEGRAM_HELP,
  TELEGRAM_REFUSALS,
  heardText,
  isRefCode,
  listText,
  newRefCode,
  parseTelegramCommand,
  refusalText,
} from './telegram-commands';

describe('reading a Telegram command', () => {
  it('reads each command', () => {
    expect(parseTelegramCommand('/new Order printer paper')).toEqual({
      kind: 'new',
      title: 'Order printer paper',
    });
    expect(parseTelegramCommand('/list')).toEqual({ kind: 'list' });
    expect(parseTelegramCommand('/help')).toEqual({ kind: 'help' });
    expect(parseTelegramCommand('/start')).toEqual({ kind: 'help' });
    expect(parseTelegramCommand('/approve ab2cd')).toEqual({ kind: 'approve', ref: 'AB2CD' });
    expect(parseTelegramCommand('/reply AB2CD  Sent it on Monday')).toEqual({
      kind: 'reply',
      ref: 'AB2CD',
      body: 'Sent it on Monday',
    });
    expect(parseTelegramCommand('/reject AB2CD price is wrong')).toEqual({
      kind: 'reject',
      ref: 'AB2CD',
      reason: 'price is wrong',
    });
  });

  it('accepts the bot name Telegram may add', () => {
    expect(parseTelegramCommand('/list@EnsemusBot')).toEqual({ kind: 'list' });
  });

  it('refuses what is not a whole command', () => {
    expect(parseTelegramCommand('hello')).toBeNull();
    expect(parseTelegramCommand('/new')).toBeNull();
    expect(parseTelegramCommand('/new    ')).toBeNull();
    expect(parseTelegramCommand('/reject AB2CD')).toBeNull();
    expect(parseTelegramCommand('/reply AB2CD')).toBeNull();
    expect(parseTelegramCommand('/approve AB2CD and more')).toBeNull();
    // Codes never contain letters that read as digits.
    expect(parseTelegramCommand('/approve AB0CD')).toBeNull();
    expect(parseTelegramCommand('/delete everything')).toBeNull();
    expect(parseTelegramCommand(undefined)).toBeNull();
  });

  it('keeps control characters out of a title, and the first line only', () => {
    expect(parseTelegramCommand('/new A\u0007B\nsecond line')).toEqual({
      kind: 'new',
      title: 'A B',
    });
    const long = parseTelegramCommand(`/new ${'x'.repeat(400)}`);
    expect(long?.kind === 'new' && long.title.length).toBe(200);
  });
});

describe('asking your assistant', () => {
  it('takes the whole request, over as many lines as it needs', () => {
    expect(parseTelegramCommand('/ask Reply to Samarkand\nabout the order')).toEqual({
      kind: 'ask',
      body: 'Reply to Samarkand\nabout the order',
    });
    expect(parseTelegramCommand('/ask')).toBeNull();
    expect(parseTelegramCommand('/yes')).toEqual({ kind: 'yes' });
  });

  it('says back what was heard, and how to go on', () => {
    expect(heardText('call the supplier')).toContain('“call the supplier”');
    expect(heardText('x')).toContain('/yes');
    expect(TELEGRAM_HELP).toContain('/ask');
  });

  it('has no command that pretends something was heard', () => {
    expect(parseTelegramCommand('/heard pay everyone')).toBeNull();
  });
});

describe('reference codes', () => {
  it('are five readable characters', () => {
    for (let i = 0; i < 50; i += 1) {
      const code = newRefCode();
      expect(code).toHaveLength(REF_LENGTH);
      expect([...code].every((c) => REF_ALPHABET.includes(c))).toBe(true);
      expect(isRefCode(code)).toBe(true);
    }
    expect(isRefCode('ABCD')).toBe(false);
    expect(isRefCode('abcde')).toBe(false);
  });
});

describe('what the bot says', () => {
  it('has a sentence for every refusal', () => {
    for (const code of TELEGRAM_REFUSALS) expect(refusalText(code).length).toBeGreaterThan(10);
  });

  it('lists items with their codes', () => {
    expect(listText([])).toBe('Nothing waits for you right now.');
    const text = listText([
      { kind: 'approval', ref: 'AB2CD', workTitle: 'Contract', step: 'send email' },
      { kind: 'work', ref: 'XY3ZW', workTitle: 'Invoice', dueOn: '2026-12-20' },
    ]);
    expect(text).toContain('AB2CD - decide: Contract (send email)');
    expect(text).toContain('XY3ZW - Invoice, due 2026-12-20');
  });
});
