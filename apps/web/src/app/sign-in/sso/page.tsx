import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isRestoreAdmissionDenied } from '@ensemus/database';
import { SubmitButton } from '@/components/submit-button';
import { Wordmark } from '@/components/ui';
import { safeReturnPath, withReturnPath } from '@/lib/return-path';
import { startSsoSignInAction, startSsoSelfLinkAction } from '@/server/sso-actions';
import { getRuntime } from '@/server/runtime';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('Company sign-in');
export default async function SsoSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string | string[] }>;
}) {
  const t = await getText();
  const query = await searchParams,
    next = safeReturnPath(query.next),
    current = await getRuntime()
      .readInteractiveSession(await headers())
      .catch((error: unknown) => {
        if (isRestoreAdmissionDenied(error)) redirect('/restoring');
        throw error;
      });
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t('Sign in through your company')}</h1>
        <p className="lede">
          {t(
            'Enter your work email. We take you to your company’s own sign-in page, then bring you back here.',
          )}
        </p>
        {query.error && (
          <p className="notice error" role="alert">
            {query.error === 'rate'
              ? t('Too many attempts from here. Wait a minute, then try again.')
              : query.error === 'connect'
                ? t(
                    'We could not connect company sign-in to this account. Check your password, or sign in again, then try once more. If it still does not work, ask your company administrator to check your access.',
                  )
                : t(
                    'Company sign-in could not be completed. Check your work email, or ask your company administrator for help.',
                  )}
          </p>
        )}
        <form className="fields" action={startSsoSignInAction}>
          {next && <input type="hidden" name="next" value={next} />}
          <Label>
            {t('Work email')}
            <Input type="email" name="email" autoComplete="username" maxLength={320} required />
          </Label>
          <div>
            <SubmitButton working={t('Continuing')}>
              {t('Continue with company sign-in')}
            </SubmitButton>
          </div>
        </form>
        {current && (
          <section aria-labelledby="connect-company-heading" className="stack">
            <h2 id="connect-company-heading">{t('Connect company sign-in to this account')}</h2>
            <p>
              {t.parts(
                'Want to use company sign-in for the account you are signed in to now? Confirm below, and your company will sign you in as {email} from now on. Your name and email stay the same.',
                { email: current.user.email },
              )}
            </p>
            <form className="fields" action={startSsoSelfLinkAction}>
              {next && <input type="hidden" name="next" value={next} />}
              <Label>
                {t('Password for this Ensemus account')}
                <Input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  maxLength={128}
                  aria-describedby="connect-password-help"
                />
              </Label>
              <p className="muted" id="connect-password-help">
                {t(
                  'Enter your password if this account has one. If you sign in another way, sign in that way again first. It counts for five minutes.',
                )}
              </p>
              <Label className="check">
                <input type="checkbox" name="consent" value="yes" required />
                {t('I want to connect company sign-in to this Ensemus account.')}
              </Label>
              <div>
                <SubmitButton working={t('Connecting')}>
                  {t('Connect company sign-in')}
                </SubmitButton>
              </div>
            </form>
          </section>
        )}
      </div>
      <ul className="sheet-links" aria-label={t('Other ways in')}>
        {current ? (
          <li>
            <Link href={withReturnPath('/sign-in', next)}>
              {t('Sign in with a password instead')}
            </Link>
          </li>
        ) : (
          <li>
            {t.parts(
              'Want company sign-in on an account you already have? {link} first, then come back to this page.',
              {
                link: (
                  <Link href={withReturnPath('/sign-in', next)}>
                    {t('Sign in with a password')}
                  </Link>
                ),
              },
            )}
          </li>
        )}
      </ul>
    </main>
  );
}
