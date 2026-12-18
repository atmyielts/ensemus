import Link from 'next/link';
import { Arrow, PageHero, SectionHead } from '@/components/marketing/shell';
import { FOUNDERS, initials } from '@/lib/marketing/site';
import { signUpHref, siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('About')} | Ensemus`,
    description: t('Why we are building Ensemus, and who we are.'),
  };
}

const BELIEFS = [
  {
    title: 'Someone is always answerable',
    body: 'Every task has an owner. An assistant works with a person’s access, never its own.',
  },
  {
    title: 'People decide what matters',
    body: 'Anything consequential waits for a person, who sees exactly what they are approving.',
  },
  {
    title: 'Your data is yours',
    body: 'Each organization is kept apart, its rules decide what a model may see, and it can run Ensemus itself.',
  },
];

export default async function AboutPage() {
  const { t } = await siteLanguage();
  return (
    <>
      <PageHero eyebrow={t('About')} title={t('We build AI that answers to people')} />
      <section className="mk-section">
        <div className="mk-wrap">
          <p className="mk-statement">
            {t('Companies want the speed of AI assistants without handing them the keys.')}{' '}
            <span className="mk-metal-ink">
              {t('We are building Ensemus so they never have to choose.')}
            </span>
          </p>
        </div>
      </section>
      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead
            kicker={t('What we believe')}
            title={t('Three ideas behind everything we build')}
          />
          <ol className="mk-steps">
            {BELIEFS.map((belief) => (
              <li key={belief.title}>
                <strong>{t(belief.title)}</strong>
                <p>{t(belief.body)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead kicker={t('The team')} title={t('Founded by')} />
          <div className="mk-founders">
            {FOUNDERS.map((founder, index) => (
              <div className="mk-founder" key={founder.name}>
                <span
                  className={index === 0 ? 'mk-monogram' : 'mk-monogram mk-monogram-alt'}
                  aria-hidden="true"
                >
                  {initials(founder.name)}
                </span>
                <div>
                  <h3>{founder.name}</h3>
                  <p>{t(founder.role)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-band mk-band-slim">
            <SectionHead title={t('See what we are building')} />
            <div className="mk-band-actions">
              <Link className="mk-button" href={signUpHref()}>
                {t('Get started')}
                <Arrow />
              </Link>
              <Link className="mk-button mk-button-ghost mk-button-plain" href="/product">
                {t('Explore the product')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
