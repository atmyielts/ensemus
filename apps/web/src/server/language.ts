import 'server-only';
import { cookies } from 'next/headers';
import { LANGUAGE_COOKIE, parseLanguage, type Language } from '@/lib/i18n';

/** The person's chosen language. Anything unknown is English. */
export async function getLanguage(): Promise<Language> {
  return parseLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value);
}
