// The public website's frame: a header with a pill of links, a language menu and a footer, in the visitor's
// language. Used only by the marketing pages; the product keeps its own shell.
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { FOOTER_NAV, PRIMARY_NAV } from '@/lib/marketing/site';
import { siteLanguage } from '@/server/marketing';
import { Brand } from './brand';
import { InstantTheme } from './instant-theme';
import { LanguageMenu } from './language-menu';
import { HeaderNav, MenuNav } from './nav';
import './marketing.css';

export { Arrow, Brand } from './brand';

export async function MarketingHeader({ signUpHref }: { signUpHref: string }) {
  const { language, t } = await siteLanguage();
  const links = PRIMARY_NAV.map((link) => ({ href: link.href, label: t(link.label) }));
  return (
    <header className="mk-header">
      <div className="mk-header-row">
        <Brand />
        <HeaderNav links={links} label={t('Main')} />
        <div className="mk-header-actions">
          <LanguageMenu current={language} label={t('Language')} />
          <ThemeToggle />
          <Link className="mk-link mk-hide-small" href="/sign-in">
            {t('Sign in')}
          </Link>
          <Link
            className="mk-button mk-button-plain mk-button-compact mk-hide-small"
            href={signUpHref}
          >
            {t('Get started')}
          </Link>
          <MenuNav
            links={links}
            signUpHref={signUpHref}
            words={{
              menu: t('Menu'),
              home: t('Home'),
              signIn: t('Sign in'),
              getStarted: t('Get started'),
            }}
          />
        </div>
      </div>
    </header>
  );
}

export async function MarketingFooter() {
  const { t } = await siteLanguage();
  return (
    <footer className="mk-footer">
      <div className="mk-wrap">
        <div className="mk-footer-grid">
          <div className="mk-footer-about">
            <Brand />
            <p>
              {t(
                'Governed AI assistants that work beside your people. Every task has an owner, and consequential actions wait for a person.',
              )}
            </p>
          </div>
          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={t(group.title)}>
              <h2>{t(group.title)}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{t(link.label)}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mk-footer-base">
          <span>© {new Date().getFullYear()} Ensemus</span>
          <span>{t('AI assistants that work beside your people.')}</span>
        </div>
      </div>
    </footer>
  );
}

/** Everything a marketing page sits in. `signUpHref` is sign-up where it is open, else sign-in. */
export async function MarketingFrame({
  signUpHref,
  children,
}: {
  signUpHref: string;
  children: ReactNode;
}) {
  const { t } = await siteLanguage();
  return (
    <div className="mk">
      <InstantTheme />
      <a className="mk-skip" href="#mk-main">
        {t('Skip to content')}
      </a>
      <MarketingHeader signUpHref={signUpHref} />
      <main id="mk-main" className="mk-main">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}

/**
 * How an inner page opens: on the paper, not the dark stage (that belongs to the landing page). A large title
 * on the left, the introduction beside it, and a hairline before the content.
 */
export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="mk-page-head">
      <div className="mk-wrap mk-page-head-inner">
        <div className="mk-page-head-title">
          {eyebrow && <p className="mk-kicker">{eyebrow}</p>}
          <h1>{title}</h1>
        </div>
        {children && <div className="mk-page-head-intro">{children}</div>}
      </div>
    </section>
  );
}

export function SectionHead({
  kicker,
  title,
  children,
  center = false,
}: {
  kicker?: string;
  title: ReactNode;
  children?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={center ? 'mk-section-head mk-center' : 'mk-section-head'}>
      {kicker && <span className="mk-kicker">{kicker}</span>}
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
