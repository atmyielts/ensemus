'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LANGUAGE_COOKIE, parseLanguage } from '@/lib/i18n';
import { languageReturnPath } from '@/lib/marketing/i18n';

/**
 * The public website's language choice. It sets the same plain preference as the Account page (ADR-050): it holds
 * no secret and grants nothing, so no sign-in is needed. An unknown language is English, and the visitor goes back
 * to the page they were on, never to another site.
 */
export async function setSiteLanguageAction(form: FormData) {
  const chosen = form.get('language');
  (await cookies()).set(LANGUAGE_COOKIE, parseLanguage(typeof chosen === 'string' ? chosen : ''), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(languageReturnPath(form.get('next')));
}
