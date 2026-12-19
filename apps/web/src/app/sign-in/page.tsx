import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { UNNAMED_SIGN_IN_PROVIDER } from '@ensemus/config';
import Link from 'next/link';
import { KeptInput } from '@/components/kept-field';
import { SubmitButton } from '@/components/submit-button';
import { Wordmark } from '@/components/ui';
import { safeReturnPath, withReturnPath } from '@/lib/return-path';
import { signInAction } from '@/server/actions';
import { startProviderSignInAction } from '@/server/provider-sign-in';
import { getRuntime } from '@/server/runtime';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Sign in');

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; provider?: string; next?: string | string[] }>;
}) {
  const t = await getText();
  const { error, provider: refused, next: requested } = await searchParams;
  const next = safeReturnPath(requested);
  const {
    config: { allowSignup },
    signInProvider,
  } = getRuntime();
  const unnamed = signInProvider?.name === UNNAMED_SIGN_IN_PROVIDER;
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t('Sign in to Ensemus')}</h1>
        <p className="lede">
          {t(
            'Welcome back. Sign in to pick up your work, approvals and messages where you left them.',
          )}
        </p>
        {signInProvider && refused && (
          <p className="notice error" role="alert">
            {t.parts(
              'Sign-in with {name} did not finish. Try again, or ask your administrator for help.',
              {
                name: unnamed
                  ? t('your company account', undefined, 'sign-in')
                  : signInProvider.name,
              },
            )}
          </p>
        )}
        {error && !refused && (
          <p className="notice error" role="alert">
            {error === 'rate'
              ? t('Too many attempts from here. Wait a minute, then try again.')
              : t('That email and password did not match.')}
          </p>
        )}
        <form className="fields" action={signInAction}>
          {next && <input type="hidden" name="next" value={next} />}
          <Label>
            {t('Email')}
            <KeptInput keep="email" name="email" type="email" autoComplete="username" required />
          </Label>
          <Label>
            {t('Password')}
            <Input name="password" type="password" autoComplete="current-password" required />
          </Label>
          <div>
            <SubmitButton working={t('Signing in')}>{t('Sign in')}</SubmitButton>
          </div>
        </form>
        {signInProvider && (
          <form className="fields" action={startProviderSignInAction}>
            {next && <input type="hidden" name="next" value={next} />}
            <div>
              <SubmitButton className="secondary" working={t('Continuing')}>
                {unnamed
                  ? t('Continue with your company account')
                  : t.parts('Continue with {name}', { name: signInProvider.name })}
              </SubmitButton>
            </div>
          </form>
        )}
      </div>
      <ul className="sheet-links" aria-label={t('Other ways in')}>
        {allowSignup ? (
          <li>
            {t.parts('New here? {link}', {
              link: <Link href={withReturnPath('/sign-up', next)}>{t('Create an account')}</Link>,
            })}
          </li>
        ) : (
          <li>
            {t.parts('Given a setup code? {link}', {
              link: <Link href={withReturnPath('/setup', next)}>{t('Use it here')}</Link>,
            })}
          </li>
        )}
        <li>
          {t.parts('Does your company have its own sign-in? {link}', {
            link: <Link href="/sign-in/sso">{t('Sign in through your company')}</Link>,
          })}
        </li>
        <li>
          <Link href="/help">{t('Help')}</Link>
        </li>
      </ul>
    </main>
  );
}
