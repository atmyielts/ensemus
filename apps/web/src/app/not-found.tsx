import Link from 'next/link';
import { use } from 'react';
import { Wordmark } from '@/components/ui';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Not found');

// The same page for "does not exist" and "you may not see this", so neither one leaks the other. Its
// title, sentence and link are copied into the no-JavaScript fallback (no-script-not-found.mjs). Next.js sends it
// inside every other page, so it asks for nothing but the language.
export default function NotFound() {
  const t = use(getText());
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet">
        <h1>{t('Page not found')}</h1>
        <p className="lede">{t('This page does not exist, or you do not have access to it.')}</p>
        <p>
          {t(
            'If someone sent you this link, check that it is complete, or ask them to share it with you again.',
          )}
        </p>
        <div className="row gap-above-large">
          <Link className="button" href="/">
            {t('Go to your home page')}
          </Link>
        </div>
      </div>
      <ul className="sheet-links" aria-label={t('More help')}>
        <li>
          {t.parts('Not signed in yet? {link} and try the link again.', {
            link: <Link href="/sign-in">{t('Sign in')}</Link>,
          })}
        </li>
      </ul>
    </main>
  );
}
