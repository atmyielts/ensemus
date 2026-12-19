import type { Metadata } from 'next';
import Link from 'next/link';
import { Empty, Wordmark } from '@/components/ui';
import { hrefOf, languageOf, sectionsFor, sectionTitleFor, titleFor } from '@/lib/guides';
import { say } from '@/lib/i18n';
import { getLanguage, getText } from '@/server/language';
import { getRuntime } from '@/server/runtime';

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${say(await getLanguage(), 'Help')} | Ensemus` };
}

// No sign-in, because "I cannot sign in" has to be answerable, and so no session and no tenant data
// either: everyone in a deployment gets the same page, in the language they chose (ADR-036 D5, ADR-050).
export default async function HelpPage() {
  const t = await getText();
  const { language } = t;
  const sections = sectionsFor(getRuntime().config.mode);
  return (
    <main className="centered help">
      <Wordmark t={t} />
      {/* The same link for everyone: it opens the reader's workspace, or asks them to sign in first. */}
      <p className="back">
        <Link href="/">{say(language, 'Back to your workspace')}</Link>
      </p>
      <div className="sheet">
        <h1>{say(language, 'Help')}</h1>
        {sections.length === 0 ? (
          <Empty>
            {t(
              'This version of Ensemus has no help pages yet. If you need help now, ask an administrator in your organization.',
            )}
          </Empty>
        ) : (
          sections.map(({ section, pages }) => (
            <section key={section.id} className="help-section">
              <h2>{sectionTitleFor(section, language)}</h2>
              <ul className="list">
                {pages.map((page) => (
                  <li key={page.slug}>
                    <Link href={hrefOf(page.slug)} lang={languageOf(page, language)}>
                      {titleFor(page, language)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </main>
  );
}
