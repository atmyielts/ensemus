import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandWordmark } from '@/components/brand-wordmark';
import { marketingCopy } from '@/lib/marketing/copy';
import './marketing.css';

/** Header, footer and width for the public pages. Used by the (marketing) layout and by `/` signed out. */
export function MarketingShell({ children }: { children: ReactNode }) {
  const copy = marketingCopy();
  return (
    <div className="mk">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="mk-header">
        <div className="mk-container">
          <Link className="mk-logo" href="/" aria-label={copy.brand}>
            <BrandWordmark className="brand-wordmark" />
          </Link>
          <nav className="mk-nav" aria-label="Main">
            <Link href="/product">{copy.nav.product}</Link>
            <Link href="/pricing">{copy.nav.pricing}</Link>
            <Link href="/about">{copy.nav.about}</Link>
            <Link href="/contact">{copy.nav.contact}</Link>
          </nav>
          <div className="mk-actions">
            <Link href="/sign-in">{copy.nav.signIn}</Link>
            <Link className="button" href="/sign-up">
              {copy.nav.signUp}
            </Link>
          </div>
        </div>
      </header>
      <main id="main" className="mk-main">
        <div className="mk-container">{children}</div>
      </main>
      <footer className="mk-footer">
        <div className="mk-container">
          <div>
            <p className="muted">{copy.footer.tagline}</p>
          </div>
          <nav aria-label={copy.footer.product}>
            <h2>{copy.footer.product}</h2>
            <ul>
              <li>
                <Link href="/product">{copy.nav.product}</Link>
              </li>
              <li>
                <Link href="/pricing">{copy.nav.pricing}</Link>
              </li>
              <li>
                <Link href="/demo">{copy.footer.demo}</Link>
              </li>
              <li>
                <Link href="/status">{copy.footer.status}</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={copy.footer.company}>
            <h2>{copy.footer.company}</h2>
            <ul>
              <li>
                <Link href="/about">{copy.nav.about}</Link>
              </li>
              <li>
                <Link href="/contact">{copy.nav.contact}</Link>
              </li>
              <li>
                <Link href="/payments">{copy.footer.payments}</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={copy.footer.legal}>
            <h2>{copy.footer.legal}</h2>
            <ul>
              <li>
                <Link href="/terms">{copy.footer.terms}</Link>
              </li>
              <li>
                <Link href="/privacy">{copy.footer.privacy}</Link>
              </li>
              <li>
                <Link href="/security">{copy.footer.security}</Link>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}

/** A page heading and lead in the marketing type scale. */
export function MarketingHead({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="mk-hero">
      <h1 className="mk-page-title">{title}</h1>
      {lead && <p className="mk-lead">{lead}</p>}
    </header>
  );
}

/** The banner every legal draft carries. */
export function DraftNotice({ children }: { children: ReactNode }) {
  return (
    <p className="notice mk-draft" role="note">
      <strong>Draft.</strong> {children}
    </p>
  );
}
