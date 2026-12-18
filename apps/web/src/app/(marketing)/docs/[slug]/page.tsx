import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DocBlocks } from '@/components/marketing/doc-blocks';
import {
  blocksFor,
  languageOf,
  pageFor,
  sectionTitleFor,
  sectionsFor,
  titleFor,
} from '@/lib/guides';
import { docsHrefOf, neighboursOf, outlineOf, readerBlocks } from '@/lib/marketing/docs';
import { siteLanguage } from '@/server/marketing';
import { getRuntime } from '@/server/runtime';

type Props = { params: Promise<{ slug: string }> };

/** The slug is the only input, and it is only compared with the compiled list, as Help does (ADR-036 D5). */
async function requested({ params }: Props) {
  const { slug } = await params;
  const mode = getRuntime().config.mode;
  return { mode, page: pageFor(slug, mode) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page } = await requested(props);
  const { language, t } = await siteLanguage();
  return { title: page ? `${titleFor(page, language)} | Ensemus Docs` : `${t('Not found')} | Ensemus` };
}

export default async function DocPage(props: Props) {
  const { mode, page } = await requested(props);
  if (!page) notFound();
  const { language, t } = await siteLanguage();
  const sections = sectionsFor(mode);
  const section = sections.find((entry) => entry.section.id === page.section)?.section;
  const blocks = readerBlocks(blocksFor(page, mode, language), page.blocks);
  const outline = outlineOf(blocks);
  const { previous, next } = neighboursOf(
    sections.flatMap((entry) => entry.pages),
    page.slug,
  );
  return (
    <>
      <section className="mk-page-head mk-doc-head">
        <div className="mk-wrap mk-page-head-inner">
          <div className="mk-page-head-title">
            <nav className="mk-crumbs" aria-label={t('Breadcrumb')}>
              <Link href="/docs">{t('Docs')}</Link>
              {section && (
                <>
                  <span aria-hidden="true">/</span>
                  <Link href={`/docs#docs-${section.id}`}>{sectionTitleFor(section, language)}</Link>
                </>
              )}
            </nav>
            <h1>{titleFor(page, language)}</h1>
          </div>
        </div>
      </section>
      <div className="mk-wrap mk-doc">
        <nav className="mk-doc-nav" aria-label={t('All guides')}>
          {sections.map(({ section: group, pages }) => (
            <div key={group.id}>
              <span>{sectionTitleFor(group, language)}</span>
              <ul>
                {pages.map((one) => (
                  <li key={one.slug}>
                    <Link
                      href={docsHrefOf(one.slug)}
                      aria-current={one.slug === page.slug ? 'page' : undefined}
                    >
                      {titleFor(one, language)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <article className="mk-doc-article" lang={languageOf(page, language)}>
          <DocBlocks blocks={blocks} />
          {(previous || next) && (
            <nav className="mk-doc-pager" aria-label={t('More guides')}>
              {previous ? (
                <Link href={docsHrefOf(previous.slug)}>
                  <span>{t('Previous')}</span>
                  {titleFor(previous, language)}
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link href={docsHrefOf(next.slug)} className="mk-doc-next">
                  <span>{t('Next')}</span>
                  {titleFor(next, language)}
                </Link>
              )}
            </nav>
          )}
        </article>
        {outline.length > 1 && (
          <nav className="mk-doc-outline" aria-label={t('On this page')}>
            <span>{t('On this page')}</span>
            <ul>
              {outline.map((heading) => (
                <li key={heading.id}>
                  <a href={`#${heading.id}`}>{heading.text}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
