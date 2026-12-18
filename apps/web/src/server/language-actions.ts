'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { canonicalId, idSchema } from '@ensemus/application';
import { LANGUAGE_COOKIE, parseLanguage } from '@/lib/i18n';
import { requireAccountTenant } from '@/server/tenant';

/**
 * Remembers the language in this browser. It holds no secret and grants nothing, so it is a plain
 * preference: an unknown value is English, and the person must be signed in to set it here.
 */
export async function setLanguageAction(form: FormData) {
  const raw = form.get('organizationId');
  const organizationId = idSchema.safeParse(canonicalId(typeof raw === 'string' ? raw : ''));
  if (!organizationId.success) redirect('/');
  await requireAccountTenant(organizationId.data);
  const chosen = form.get('language');
  (await cookies()).set(LANGUAGE_COOKIE, parseLanguage(typeof chosen === 'string' ? chosen : ''), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(`/o/${organizationId.data}/account?language=saved`);
}
