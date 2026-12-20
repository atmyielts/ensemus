import Link from 'next/link';
import { Wordmark } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { CodeFields, FactorError } from '@/components/security/code-fields';
import { safeReturnPath, withReturnPath } from '@/lib/return-path';
import { completeTwoFactorSignInAction } from '@/server/security-actions';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('Confirm sign-in');
export const dynamic = 'force-dynamic';
export default async function TwoFactorSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string | string[] }>;
}) {
  const t = await getText();
  const query = await searchParams,
    next = safeReturnPath(query.next);
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t('Confirm your sign-in')}</h1>
        <p className="lede">
          {t(
            'One more step. Enter the code your authenticator app shows now, or one of the recovery codes you saved.',
          )}
        </p>
        <FactorError code={query.error} t={t} />
        <form className="fields" action={completeTwoFactorSignInAction}>
          {next && <input type="hidden" name="next" value={next} />}
          <CodeFields t={t} />
          <div>
            <SubmitButton working={t('Confirming')}>{t('Confirm sign-in')}</SubmitButton>
          </div>
        </form>
      </div>
      <ul className="sheet-links" aria-label={t('Other ways in')}>
        <li>
          <Link href={withReturnPath('/sign-in', next)}>
            {t('Start again with your email and password')}
          </Link>
        </li>
        <li>
          {t(
            'Lost your phone and your recovery codes? Ask whoever runs Ensemus for your company to reset your two-step sign-in.',
          )}
        </li>
      </ul>
    </main>
  );
}
