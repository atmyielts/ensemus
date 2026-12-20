import { ActionLink, Wordmark } from '@/components/ui';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Password reset');

export default async function ResetPasswordStatePage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const t = await getText();
  const { state } = await searchParams;
  const done = state === 'done';
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{done ? t('Your password is changed') : t('That link doesn’t work any more')}</h1>
        <p className="lede">
          {done
            ? t('You’ve been signed out everywhere. Sign in with your new password to carry on.')
            : t(
                'A reset link works once, for 30 minutes. Ask for a new one and use the latest email.',
              )}
        </p>
        <div className="row">
          {done ? (
            <ActionLink href="/sign-in">{t('Sign in')}</ActionLink>
          ) : (
            <ActionLink href="/forgot-password">{t('Ask for a new link')}</ActionLink>
          )}
        </div>
      </div>
    </main>
  );
}
