import { PageHero } from '@/components/marketing/shell';
import { siteDate } from '@/lib/marketing/i18n';
import { RELEASES } from '@/lib/marketing/site';
import { siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('What’s new')} | Ensemus`,
    description: t('What we have shipped, newest first.'),
  };
}

export default async function ChangelogPage() {
  const { language, t } = await siteLanguage();
  return (
    <>
      <PageHero eyebrow={t('What’s new')} title={t('What we have shipped')}>
        <p>{t('New in Ensemus, newest first.')}</p>
      </PageHero>
      <section className="mk-section">
        <div className="mk-wrap">
          <ol className="mk-timeline">
            {RELEASES.map((release) => (
              <li key={release.date}>
                <time dateTime={release.date}>{siteDate(release.date, language)}</time>
                <article>
                  <h2>{t(release.title)}</h2>
                  <ul>
                    {release.items.map((item) => (
                      <li key={item}>{t(item)}</li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
