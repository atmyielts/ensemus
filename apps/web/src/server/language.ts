import 'server-only';
import { cookies } from 'next/headers';
import { LANGUAGE_COOKIE, parseLanguage, type Language } from '@/lib/i18n';
import { messageFor } from '@/lib/messages';
import type { Text } from '@/lib/text';
import { textIn } from '@/lib/words';

/** The person's chosen language. Anything unknown is English. */
export async function getLanguage(): Promise<Language> {
  return parseLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value);
}

/** The words of the app in the person's language (ADR-075). */
export async function getText(): Promise<Text> {
  return textIn(await getLanguage());
}

/** A page's browser title: `export const generateMetadata = titled('Sign in');` */
export const titled = (english: string) => async () => ({
  title: `${(await getText())(english)} | Ensemus`,
});

/**
 * A refusal on its way back to a form in the browser. The form holds the English for every code and no other
 * language, so the one sentence it needs goes with the code. In English nothing is added.
 */
export async function inWords<const State extends { code?: string }>(
  state: State,
): Promise<State & { message?: string }> {
  if (!state.code) return state;
  const t = await getText();
  return t.language === 'en' ? state : { ...state, message: t(messageFor(state.code)) };
}
