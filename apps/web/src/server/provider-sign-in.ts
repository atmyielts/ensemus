'use server';
// Starts sign-in with the one provider an operator set up for the whole deployment (ADR-073 D5). It asks the
// same route the browser could, so the route's own origin check, limits and cookies apply.
import { parseSetCookieHeader, toCookieOptions } from 'better-auth/cookies';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { safeReturnPath, withReturnPath } from '@/lib/return-path';
import { getRuntime } from './runtime';

export async function startProviderSignInAction(form: FormData) {
  const { auth, config, signInProvider } = getRuntime();
  const next = safeReturnPath(form.get('next'));
  const failed = withReturnPath('/sign-in?provider=refused', next);
  if (!signInProvider) redirect(failed);
  const incoming = await headers();
  const forwarded = new Headers({
    'content-type': 'application/json',
    origin: new URL(config.publicUrl).origin,
  });
  for (const key of ['cookie', 'x-forwarded-for', 'user-agent']) {
    const value = incoming.get(key);
    if (value) forwarded.set(key, value);
  }
  let target = failed;
  try {
    const response = await auth.handler(
      new Request(new URL('/api/auth/sign-in/social', config.publicUrl), {
        method: 'POST',
        headers: forwarded,
        body: JSON.stringify({
          provider: signInProvider.id,
          callbackURL: new URL(next ?? '/', config.publicUrl).href,
          errorCallbackURL: new URL(failed, config.publicUrl).href,
        }),
      }),
    );
    const answer = (await response.json().catch(() => null)) as {
      url?: unknown;
      code?: unknown;
    } | null;
    if (response.status === 429) target = withReturnPath('/sign-in?error=rate', next);
    else if (response.status === 503 && answer?.code === 'RESTORE_PENDING') target = '/restoring';
    else if (response.ok && typeof answer?.url === 'string') {
      const url = new URL(answer.url);
      if (url.protocol === 'https:' && !url.username && !url.password) {
        const jar = await cookies();
        for (const [key, value] of parseSetCookieHeader(response.headers.get('set-cookie') ?? ''))
          jar.set(key, value.value, toCookieOptions(value));
        target = url.href;
      }
    }
  } catch {
    // The page says it could not be completed. The auth package has logged the code.
  }
  redirect(target);
}
