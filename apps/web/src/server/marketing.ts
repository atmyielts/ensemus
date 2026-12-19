import 'server-only';
import { isRestoreAdmissionDenied } from '@ensemus/database';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { siteTranslator } from '@/lib/marketing/i18n';
import { getLanguage } from './language';
import { getRuntime } from './runtime';

/**
 * Whether the visitor has a session, read exactly as requireActor reads it, but without sending anyone to sign
 * in. Only the public website uses it, to choose between the landing page and the product. It decides nothing
 * about access: every product page still calls requireActor.
 */
export async function hasSession() {
  const session = await getRuntime()
    .readInteractiveSession(await headers())
    .catch((error: unknown) => {
      if (isRestoreAdmissionDenied(error)) redirect('/restoring');
      throw error;
    });
  return Boolean(session);
}

/** Where "Get started" goes: creating an account where sign-up is open, otherwise signing in. */
export function signUpHref() {
  return getRuntime().config.allowSignup ? '/sign-up' : '/sign-in';
}

/** The visitor's language and its translator, read once per request. */
export const siteLanguage = cache(async () => {
  const language = await getLanguage();
  return { language, t: siteTranslator(language) };
});
