import type { ReactNode } from 'react';
import { siteLanguage } from '@/server/marketing';

export type LegalSection = { id: string; title: string; body: ReactNode };

/**
 * A legal page's text, with a list of its sections that stays in view beside it on a wide screen. In a
 * translation it says, at the end, that the English text is the one that applies.
 */
export async function LegalBody({ sections }: { sections: readonly LegalSection[] }) {
  const { language, t } = await siteLanguage();
  return (
    <section className="mk-section">
      <div className="mk-wrap mk-legal">
        <nav className="mk-legal-toc" aria-label={t('On this page')}>
          <span>{t('On this page')}</span>
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mk-prose">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id}>{section.title}</h2>
              {section.body}
            </section>
          ))}
          {language !== 'en' && (
            <p className="mk-legal-note">
              {t('If a translation differs from the English text, the English text applies.')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
