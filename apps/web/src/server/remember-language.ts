import 'server-only';
import { errorCode } from '@ensemus/telemetry';
import { cookies, headers } from 'next/headers';
import { isLanguage, LANGUAGE_COOKIE, parseLanguage, type Language } from '@/lib/languages';
import { getRuntime } from './runtime';

async function keepInBrowser(language: Language) {
  (await cookies()).set(LANGUAGE_COOKIE, language, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
}

/** Choosing or reading a language must never stand in the way of anything else, so a failure is only logged. */
async function quietly(work: () => Promise<void>) {
  try {
    await work();
  } catch (error) {
    getRuntime().log.warn('language.not_kept', { errorCode: errorCode(error) });
  }
}

/**
 * Keeps a language someone chose: in this browser, for every page, and with them when they are signed in, for their
 * emails and for the next browser they sign in on (ADR-075).
 */
export async function rememberLanguage(chosen: unknown) {
  const language = parseLanguage(chosen);
  await keepInBrowser(language);
  await quietly(async () => {
    const runtime = getRuntime();
    const session = await runtime.readInteractiveSession(await headers());
    if (session) await runtime.language.save(session.user.id, language);
  });
}

/**
 * Right after someone signs in, with their new session already in the cookie jar. A browser that has no language yet
 * takes the one they chose before. One that has a language keeps it, and it is kept with them if they had none.
 */
export async function bringLanguageAlong() {
  await quietly(async () => {
    const jar = await cookies();
    const here = jar.get(LANGUAGE_COOKIE)?.value;
    const asThem = new Headers(await headers());
    asThem.set(
      'cookie',
      jar
        .getAll()
        .map(({ name, value }) => `${name}=${encodeURIComponent(value)}`)
        .join('; '),
    );
    const runtime = getRuntime();
    const session = await runtime.readInteractiveSession(asThem);
    if (!session) return;
    if (isLanguage(here)) {
      await runtime.language.save(session.user.id, here, { onlyIfUnset: true });
      return;
    }
    const chosen = await runtime.language.read(session.user.id);
    if (chosen) await keepInBrowser(chosen);
  });
}
