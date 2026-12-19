import type { Language } from './i18n';
import { ENGLISH, type Text } from './text';

/** Credits as people count them. They are kept in millionths, and no page should ask anyone to convert. */
export function creditText(microcredits: bigint, language: Language = 'en'): string {
  const size = microcredits < 0n ? -microcredits : microcredits;
  const english = new Intl.NumberFormat('en-GB').format(size / 1_000_000n);
  // Uzbek and Russian keep thousands apart with a space, and write a fraction after a comma.
  const whole = language === 'en' ? english : english.replaceAll(',', '\u00a0');
  const point = language === 'en' ? '.' : ',';
  const part = (size % 1_000_000n).toString().padStart(6, '0').replace(/0+$/, '');
  return `${microcredits < 0n ? '-' : ''}${whole}${part ? `${point}${part}` : ''}`;
}

/** The same with its word. Russian says a fraction the way it says two. */
export const creditAmount = (microcredits: bigint, t: Text = ENGLISH) =>
  t.count(
    microcredits % 1_000_000n === 0n ? Number(microcredits / 1_000_000n) : 2,
    '{credits} credit',
    '{credits} credits',
    { credits: creditText(microcredits, t.language) },
  );
