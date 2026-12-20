'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSyncExternalStore, useTransition } from 'react';
import { Arrow, Brand } from '@/components/marketing/brand';
import { InstantTheme } from '@/components/marketing/instant-theme';
import { ThemeToggle } from '@/components/theme-toggle';
import { parseLanguage, siteTranslator } from '@/lib/marketing/i18n';
// This page can be the first to use the website's look, so it brings the styles itself.
import '@/components/marketing/marketing.css';

// Shown when a page outside an organization fails for a reason nobody can act on here, in the public website's
// look (pages inside an organization have their own). The cause stays in the server's logs,
// reduced to a code, and only the digest reaches the browser, for quoting to an administrator.
// The page's language does not change while this page is shown, so there is nothing to subscribe to.
const noChanges = () => () => {};

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Asks the server again: on its own, reset only redraws what the browser already has, which here is
  // the failure.
  const router = useRouter();
  // The page's language is already on <html>, set from the visitor's choice; English until it is read.
  const language = parseLanguage(
    useSyncExternalStore(
      noChanges,
      () => document.documentElement.lang,
      () => 'en',
    ),
  );
  const t = siteTranslator(language);
  const [, startTransition] = useTransition();
  const tryAgain = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });
  return (
    <div className="mk mk-error">
      <InstantTheme />
      <section className="mk-stage-panel mk-error-panel">
        <div className="mk-wrap mk-error-top">
          <Brand />
          <ThemeToggle
            {...(language !== 'en' && {
              toLight: t('Switch to light theme'),
              toDark: t('Switch to dark theme'),
            })}
          />
        </div>
        <main className="mk-wrap mk-lost">
          <span className="mk-eyebrow">
            <span className="mk-eyebrow-dot" aria-hidden="true" />
            {t('Something interrupted this page')}
          </span>
          <h1>{t('Something went wrong')}</h1>
          <p role="alert">{t('This page could not be shown. Nothing you saved has been lost.')}</p>
          <p>{t('Try again in a moment, or start again from your home page.')}</p>
          <div className="mk-hero-actions">
            <button type="button" className="mk-button" onClick={tryAgain}>
              {t('Try again')}
              <Arrow />
            </button>
            <Link className="mk-button mk-button-ghost mk-button-plain" href="/">
              {t('Go to your home page')}
            </Link>
          </div>
          {error.digest && (
            <details className="mk-error-reference">
              <summary>{t('If this keeps happening')}</summary>
              <p>
                {t('Give your administrator this reference, so they can find what went wrong:')}{' '}
                <code>{error.digest}</code>
              </p>
            </details>
          )}
        </main>
      </section>
    </div>
  );
}
