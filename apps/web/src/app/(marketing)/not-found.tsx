import Link from 'next/link';
import { Arrow } from '@/components/marketing/shell';
import { siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return { title: `${t('Not found')} | Ensemus` };
}

// The website's not-found page, inside its frame, for an address that leads nowhere. The product and Help keep
// their own small one (app/not-found.tsx), which Next.js sends inside every one of their pages.
export default async function WebsiteNotFound() {
  const { t } = await siteLanguage();
  return (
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
  );
}
