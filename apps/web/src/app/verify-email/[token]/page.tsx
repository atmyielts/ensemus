import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SubmitButton } from '@/components/submit-button';
import { Wordmark } from '@/components/ui';
import { claimMailboxAction, verifyEmailAction } from '@/server/account-mail-actions';
import { getRuntime } from '@/server/runtime';
import { getText, titled } from '@/server/language';
import { phrase, phrases } from '@/lib/text';

export const generateMetadata = titled('Confirm your email address');

const ERRORS: Record<string, string> = phrases({
  rate: 'Too many attempts from here. Wait a minute, then try again.',
  match: 'The two passwords were not the same. Type them again.',
  weak: 'Use a password of at least 12 characters, and no more than 128.',
});

// A button, not the link itself, so a mail program that opens links to check them changes nothing. The
// page says which account the link is about, because a stranger may have typed this address.
export default async function VerifyEmailPage({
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
  const view = await getRuntime().account.describeVerification(token, await headers());
  if (view.state === 'restoring') redirect('/restoring');
  if (view.state === 'settled') redirect('/verify-email?state=verified');
  if (view.state !== 'ready') redirect(`/verify-email?state=${view.state}`);
  const account = <strong>{view.email}</strong>;
  const link = (
    <>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="purpose" value={view.purpose} />
    </>
  );
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>
          {view.purpose === 'verify'
            ? t('Confirm your email address')
            : view.purpose === 'approve_change'
              ? t('Approve the new email address')
              : t('Use this email address')}
        </h1>
        {view.purpose === 'approve_change' ? (
          <p className="lede">
            {t.parts(
              'Someone asked to move the Ensemus account that signs in as {account} to {strong}. If that was you, approve it here, and we’ll send one last link to the new address.',
              { account, strong: <strong>{view.newEmail}</strong> },
            )}
          </p>
        ) : view.purpose === 'finish_change' ? (
          <p className="lede">
            {t.parts(
              'This moves the Ensemus account that signs in as {account} to {strong}. You sign in with the new address from then on.',
              { account, strong: <strong>{view.newEmail}</strong> },
            )}
          </p>
        ) : view.needs === 'password' ? (
          <p className="lede">
            {t.parts(
              'This is for the Ensemus account that signs in as {account}. You’re not signed in to it here, so choose a password for it. Then the address is confirmed, the account is yours alone, and anyone else who was using it is signed out.',
              { account },
            )}
          </p>
        ) : (
          <p className="lede">
            {t.parts(
              'This is for the Ensemus account that signs in as {account}. Confirm that the address is yours, and we can tell you when something needs you, and help you back in if you forget your password.',
              { account },
            )}
          </p>
        )}
        {error && (
          <p className="notice error" role="alert">
            {t(ERRORS[error] ?? phrase('That did not work. Try again.'))}
          </p>
        )}
        {view.needs === 'confirm' && (
          <form action={verifyEmailAction}>
            {link}
            <SubmitButton working={t('Confirming')}>
              {view.purpose === 'verify'
                ? t('Confirm my email address')
                : view.purpose === 'approve_change'
                  ? t('Approve the change')
                  : t('Use this address')}
            </SubmitButton>
          </form>
        )}
        {view.needs === 'password' && (
          <form className="fields" action={claimMailboxAction}>
            {link}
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
              <SubmitButton working={t('Saving')}>{t('Save password and confirm')}</SubmitButton>
            </div>
          </form>
        )}
        {view.needs === 'sign_in' && (
          <p>
            {t.parts('{link}, then open the link in your email again.', {
              link: (
                <Link href="/sign-in">{t.parts('Sign in as {email}', { email: view.email })}</Link>
              ),
            })}
          </p>
        )}
      </div>
      <ul className="sheet-links" aria-label={t('Other choices')}>
        {view.needs === 'password' && (
          <li>
            {t.parts(
              'Made this account yourself, and want to keep its password? {link}, then open the link in your email again.',
              { link: <Link href="/sign-in">{t('Sign in')}</Link> },
            )}
          </li>
        )}
        <li>
          {view.purpose === 'approve_change'
            ? t('Didn’t ask for this? Close this page, and change your password to be safe.')
            : t(
                'Not your account? Close this page. Nothing changes, and you don’t need to do anything else.',
              )}
        </li>
      </ul>
    </main>
  );
}
