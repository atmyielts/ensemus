import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KeptInput } from '@/components/kept-field';
import { SubmitButton } from '@/components/submit-button';
import { Wordmark } from '@/components/ui';
import { safeReturnPath, withReturnPath } from '@/lib/return-path';
import { signUpAction } from '@/server/actions';
import { getRuntime } from '@/server/runtime';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Create your account');

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string | string[] }>;
}) {
  const t = await getText();
  if (!getRuntime().config.allowSignup) notFound();
  const { error, next: requested } = await searchParams;
  const next = safeReturnPath(requested);
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t('Create your account')}</h1>
        <p className="lede">
          {t(
            'Your account is how you sign in. Next, you set up your organization or accept an invitation to join one.',
          )}
        </p>
        {error && (
          <p className="notice error" role="alert">
            {error === 'rate'
              ? t('Too many attempts from here. Wait a minute, then try again.')
              : t(
                  'We could not create that account. Check your details, and use a password of at least 12 characters.',
                )}
          </p>
        )}
        <form className="fields" action={signUpAction}>
          {next && <input type="hidden" name="next" value={next} />}
          <Label>
            {t('Name', undefined, 'person')}
            <KeptInput keep="name" name="name" autoComplete="name" required />
          </Label>
          <Label>
            {t('Email')}
            <KeptInput keep="email" name="email" type="email" autoComplete="username" required />
          </Label>
          <Label>
            {t('Password')}
            <Input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
            <small>{t('At least 12 characters. A short sentence is easy to remember.')}</small>
          </Label>
          <div>
            <SubmitButton working={t('Creating your account')}>{t('Create account')}</SubmitButton>
          </div>
        </form>
      </div>
      <ul className="sheet-links" aria-label={t('Other ways in')}>
        <li>
          {t.parts('Already have an account? {link}', {
            link: <Link href={withReturnPath('/sign-in', next)}>{t('Sign in')}</Link>,
          })}
        </li>
      </ul>
    </main>
  );
}
