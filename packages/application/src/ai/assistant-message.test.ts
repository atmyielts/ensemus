import { describe, expect, it } from 'vitest';
import { assistantMessage } from './run-control';

describe('what a person may say to an assistant (ADR-046)', () => {
  it('keeps plain words, lines and tabs, trimmed at the ends', () => {
    expect(assistantMessage.parse('  Draft it.\n\tThen send me the file.  ')).toBe(
      'Draft it.\n\tThen send me the file.',
    );
    expect(assistantMessage.parse('Отчёт за март, iltimos.')).toBe('Отчёт за март, iltimos.');
  });

  it('refuses nothing at all, too much, other control characters and anything but text', () => {
    for (const refused of [
      '',
      '   \n ',
      'x'.repeat(4001),
      'bell \u0007',
      'nul \u0000',
      'del \u007f',
      42,
      null,
    ]) {
      expect(assistantMessage.safeParse(refused).success).toBe(false);
    }
    expect(assistantMessage.safeParse('x'.repeat(4000)).success).toBe(true);
  });
});
