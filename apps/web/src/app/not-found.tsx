import Link from 'next/link';
import { Arrow, MarketingFrame } from '@/components/marketing/shell';
import { signUpHref, siteLanguage } from '@/server/marketing';

export const metadata = { title: 'Not found | Ensemus' };

// The same page for "does not exist" and "you may not see this", so neither one leaks the other. Its
// title, sentence and link are copied into the no-JavaScript fallback (no-script-not-found.mjs). It must not
// read the session: Next.js sends this page inside every other page, so /help would stop being the same for
// everyone (tests/stack/help.test.ts). Inside an organization, its own not-found page is shown instead.
export default async function NotFound() {
  const { t } = await siteLanguage();
  return (
    <MarketingFrame signUpHref={signUpHref()}>
      <section className="mk-stage-panel">
        <div className="mk-wrap mk-lost">
          <span className="mk-lost-code mk-metal" aria-hidden="true">
            404
          </span>
          <h1>{t('Page not found')}</h1>
          <p>{t('This page does not exist, or you do not have access to it.')}</p>
          <p>
            {t(
              'If someone sent you this link, check that it is complete, or ask them to share it with you again.',
            )}
          </p>
          <div className="mk-hero-actions">
            <Link className="mk-button" href="/">
              {t('Go to your home page')}
              <Arrow />
            </Link>
            <Link className="mk-button mk-button-ghost mk-button-plain" href="/sign-in">
              {t('Sign in')}
            </Link>
          </div>
        </div>
      </section>
    </MarketingFrame>
  );
}
