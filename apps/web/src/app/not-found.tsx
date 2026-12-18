import Link from 'next/link';
import { Wordmark } from '@/components/ui';
import { Arrow, MarketingFrame } from '@/components/marketing/shell';
import { hasSession, signUpHref, siteLanguage } from '@/server/marketing';

export const metadata = { title: 'Not found | Ensemus' };

// The same page for "does not exist" and "you may not see this", so neither one leaks the other. Its
// title, sentence and link are copied into the no-JavaScript fallback (no-script-not-found.mjs). Someone
// who is not signed in gets the same words in the public website's frame. If the session cannot be read, the
// page stays as it always was, so a not-found never turns into an error.
export default async function NotFound() {
  const signedOut = await hasSession().then(
    (has) => !has,
    () => false,
  );
  if (signedOut) {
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
  return (
    <main className="centered">
      <Wordmark />
      <div className="sheet">
        <h1>Page not found</h1>
        <p className="lede">This page does not exist, or you do not have access to it.</p>
        <p>
          If someone sent you this link, check that it is complete, or ask them to share it with you
          again.
        </p>
        <div className="row gap-above-large">
          <Link className="button" href="/">
            Go to your home page
          </Link>
        </div>
      </div>
      <ul className="sheet-links" aria-label="More help">
        <li>
          Not signed in yet? <Link href="/sign-in">Sign in</Link> and try the link again.
        </li>
      </ul>
    </main>
  );
}
