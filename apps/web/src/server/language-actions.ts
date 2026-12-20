'use server';

import { redirect } from 'next/navigation';
import { canonicalId, idSchema } from '@ensemus/application';
import { rememberLanguage } from '@/server/remember-language';
import { requireAccountTenant } from '@/server/tenant';

/**
 * Remembers the language for the person, in this browser and with their account. It holds no secret and grants
 * nothing, so it is a plain preference: an unknown value is English, and the person must be signed in to set it here.
 */
export async function setLanguageAction(form: FormData) {
  const raw = form.get('organizationId');
  const organizationId = idSchema.safeParse(canonicalId(typeof raw === 'string' ? raw : ''));
  if (!organizationId.success) redirect('/');
  await requireAccountTenant(organizationId.data);
  await rememberLanguage(form.get('language'));
  redirect(`/o/${organizationId.data}/account?language=saved`);
}
