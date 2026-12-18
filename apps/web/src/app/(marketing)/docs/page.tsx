import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Building2, Compass, ListChecks, Plug, Search, Sparkles, type LucideIcon } from 'lucide-react';
import { Arrow, PageHero } from '@/components/marketing/shell';
import { pagesFor, sectionTitleFor, sectionsFor, titleFor } from '@/lib/guides';
import { DOCS_SECTION_COPY, docsHrefOf, featuredGuides } from '@/lib/marketing/docs';
import { siteGuideCount } from '@/lib/marketing/i18n';
import { showcaseOf } from '@/lib/marketing/showcase';
import { siteLanguage } from '@/server/marketing';
import { getRuntime } from '@/server/runtime';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('Docs')} | Ensemus`,
    description: t(
      'Guides to every part of Ensemus, from your first sign-in to your first approved run.',
    ),
  };
}

const SECTION_ICONS: Record<string, LucideIcon> = {
  start: Compass,
  work: ListChecks,
  connections: Plug,
  knowledge: Search,
  agents: Sparkles,
  admin: Building2,
};

// The featured guides wear the landing page's card colours, in its order.
const FEATURED_COLOURS = (['ask', 'approve', 'record'] as const).map((id) => showcaseOf(id).card);

export default async function DocsPage() {
  const { language, t } = await siteLanguage();
  const mode = getRuntime().config.mode;
  const sections = sectionsFor(mode);
  const featured = featuredGuides(pagesFor(mode));
  return (
    <>
      <PageHero eyebrow={t('Docs')} title={t('Learn Ensemus')}>
        <p>
          {t(
            'Guides to every part of Ensemus, from your first sign-in to your first approved run.',
          )}
        </p>
        {sections.length > 0 && (
          <nav className="mk-chips" aria-label={t('Sections')}>
            {sections.map(({ section }) => (
              <a key={section.id} href={`#docs-${section.id}`}>
                {sectionTitleFor(section, language)}
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      {featured.length > 0 && (
        <section className="mk-section mk-section-tight">
          <div className="mk-wrap">
            <h2 className="mk-label">{t('Start here')}</h2>
            <div className="mk-featured">
              {featured.map(({ page, line }, index) => {
                const [a, b] = FEATURED_COLOURS[index % FEATURED_COLOURS.length] ?? showcaseOf('ask').card;
                const style = { '--card-a': a, '--card-b': b } as CSSProperties;
                return (
                  <Link className="mk-featured-card" href={docsHrefOf(page.slug)} key={page.slug} style={style}>
                    <span className="mk-featured-step">{String(index + 1).padStart(2, '0')}</span>
                    <strong>{titleFor(page, language)}</strong>
                    <span>{t(line)}</span>
                    <Arrow />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="mk-section">
        <div className="mk-wrap">
          <h2 className="mk-label">{t('Browse by topic')}</h2>
          {sections.map(({ section, pages }) => {
            const Icon = SECTION_ICONS[section.id] ?? Compass;
            return (
              <section className="mk-docs-row" key={section.id} id={`docs-${section.id}`} aria-labelledby={`docs-${section.id}-title`}>
                <div className="mk-docs-head">
                  <span className="mk-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3 id={`docs-${section.id}-title`}>{sectionTitleFor(section, language)}</h3>
                  {DOCS_SECTION_COPY[section.id]?.blurb && (
                    <p>{t(DOCS_SECTION_COPY[section.id]?.blurb ?? '')}</p>
                  )}
                  <span className="mk-docs-count">{siteGuideCount(pages.length, language)}</span>
                </div>
                <ul className="mk-docs-links">
                  {pages.map((page) => (
                    <li key={page.slug}>
                      <Link href={docsHrefOf(page.slug)}>{titleFor(page, language)}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>
    </>
  );
}
