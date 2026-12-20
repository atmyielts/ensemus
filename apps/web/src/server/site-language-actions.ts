'use server';

import { redirect } from 'next/navigation';
import { languageReturnPath } from '@/lib/marketing/i18n';
import { samePagePath } from '@/lib/return-path';
import { rememberLanguage } from './remember-language';

/**
 * The language choice on every page: the website's menu and the product's switch. It is the same plain preference as
 * the Account page's (ADR-050): it holds no secret and grants nothing, so no sign-in is needed. An unknown language
 * is English, and the person goes back to the page they were on, never to another site.
 */
export async function setSiteLanguageAction(form: FormData) {
  await rememberLanguage(form.get('language'));
  redirect(samePagePath(form.get('here')) ?? languageReturnPath(form.get('next')));
}
