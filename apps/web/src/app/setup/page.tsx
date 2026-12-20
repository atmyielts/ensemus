import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { KeptInput } from '@/components/kept-field';
import { SubmitButton } from '@/components/submit-button';
import { Wordmark } from '@/components/ui';
import { safeReturnPath, withReturnPath } from '@/lib/return-path';
import { completeSetupAction } from '@/server/actions';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';

export const generateMetadata = titled('Set up your account');

const ERRORS: Record<string, string> = phrases({
  code: 'That setup code does not work. It may have been used already, or run out. Ask the person who gave it to you for a new one.',
  details:
    'We could not create that account, and your setup code still works. Check your details, and use a password of at least 12 characters.',
});

/**
 * For someone whose operator gave them a setup code, which is how an account gets made where sign-up
 * is off. Holding the code is the only thing that lets anyone through. Without one this page does
 * nothing, whatever is sent to it.
 */
export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string | string[] }>;
}) {
  const t = await getText();
  const { error, next: requested } = await searchParams;
  const next = safeReturnPath(requested);
  const problem = error === 'code' || error === 'details' ? ERRORS[error] : undefined;
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t('Set up your account')}</h1>
        <p className="lede">
          {t(
            'Enter the setup code you were given, then your details. The code works once, for one account, and you can set up your organization as soon as you are in.',
          )}
        </p>
        {problem && (
          <p className="notice error" role="alert">
            {t(problem)}
          </p>
        )}
        <form className="fields" action={completeSetupAction}>
          {next && <input type="hidden" name="next" value={next} />}
          <Label>
            {t('Setup code')}
            <Input name="code" required autoComplete="off" spellCheck={false} />
            <small>{t('From the person who runs Ensemus for your company.')}</small>
          </Label>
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
