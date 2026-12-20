import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { Wordmark } from '@/components/ui';
import { resetPasswordAction } from '@/server/account-mail-actions';
import { getText, titled } from '@/server/language';
import { phrase, phrases } from '@/lib/text';

export const generateMetadata = titled('Choose a new password');

const ERRORS: Record<string, string> = phrases({
  match: 'The two passwords were not the same. Type them again.',
  weak: 'Use a password of at least 12 characters, and no more than 128.',
  rate: 'Too many attempts from here. Wait a minute, then try again.',
});

// This page never checks the link. It looks the same for a real token, a used one and a guessed one,
// and only choosing a password tells the two apart, through Better Auth's limits.
export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { token } = await params;
  const { error } = await searchParams;
  if (!/^[A-Za-z0-9._~-]{16,2048}$/.test(token)) notFound();
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t('Choose a new password')}</h1>
        <p className="lede">
          {t(
            'Once it’s saved, you’re signed out everywhere else, and you sign in again with the new password.',
          )}
        </p>
        {error && (
          <p className="notice error" role="alert">
            {t(ERRORS[error] ?? phrase('That did not work. Try again.'))}
          </p>
        )}
        <form className="fields" action={resetPasswordAction}>
          <input type="hidden" name="token" value={token} />
          <Label>
            {t('New password')}
            <Input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
            <small>{t('At least 12 characters. A short sentence is easy to remember.')}</small>
          </Label>
          <Label>
            {t('Type it again')}
            <Input
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </Label>
          <div>
            <SubmitButton working={t('Saving')}>{t('Save new password')}</SubmitButton>
          </div>
        </form>
      </div>
      <ul className="sheet-links" aria-label={t('Other ways in')}>
        <li>
          {t.parts('Need a new link? {link}', {
            link: <Link href="/forgot-password">{t('Ask for another')}</Link>,
          })}
        </li>
      </ul>
    </main>
  );
}
