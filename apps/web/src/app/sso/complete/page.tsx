import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { completeSsoSignIn } from '@ensemus/application/sso';
import { Wordmark } from '@/components/ui';
import { safeReturnPath } from '@/lib/return-path';
import { getRuntime } from '@/server/runtime';
import { getText, titled } from '@/server/language';
export const dynamic = 'force-dynamic';
export const generateMetadata = titled('Company sign-in');
export default async function SsoComplete({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const t = await getText();
  const runtime = getRuntime(),
    session = await runtime.auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/sign-in/sso?error=refused');
  // Neither URL provider/email/subject fields nor an ordinary password session is SAML evidence.
  const identity = await runtime.sso.verifiedSession({
    sessionId: session.session.id,
    userId: session.user.id,
  });
  const result = identity
    ? await completeSsoSignIn(runtime.app, identity)
    : { outcome: 'refused' as const };
  if (result.outcome === 'member') {
    const next = safeReturnPath((await searchParams).next),
      base = `/o/${result.organizationId}`;
    redirect(next && (next === base || next.startsWith(`${base}/`)) ? next : base);
  }
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>
          {result.outcome === 'no_membership'
            ? t('Ask to join your company')
            : t('Company sign-in needs attention')}
        </h1>
        <p className="lede">
          {result.outcome === 'no_membership'
            ? t(
                'Your company confirmed who you are, but you are not a member of its organization in Ensemus yet. Ask your company administrator to invite you, then sign in again.',
              )
            : t(
                'Something about your company access or its sign-in settings has changed, so we could not sign you in. Ask your company administrator to check it, then try again.',
              )}
        </p>
        <Link className="button" href="/">
          {t('Go to your organizations')}
        </Link>
      </div>
    </main>
  );
}
