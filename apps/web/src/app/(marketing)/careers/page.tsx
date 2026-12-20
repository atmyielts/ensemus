import { HeartHandshake, MessageSquareText, ShieldCheck } from 'lucide-react';
import { PageHero, SectionHead } from '@/components/marketing/shell';
import { siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return { title: `${t('Careers')} | Ensemus`, description: t('Working at Ensemus.') };
}

const VALUES = [
  {
    icon: MessageSquareText,
    title: 'Plain words',
    body: 'We write for the people who use what we build, not for other engineers.',
  },
  {
    icon: ShieldCheck,
    title: 'Careful with data',
    body: 'Other people’s data is a responsibility, and we treat it as one.',
  },
  {
    icon: HeartHandshake,
    title: 'Honest software',
    body: 'What we build does what it says, and says what it does.',
  },
];

export default async function CareersPage() {
  const { t } = await siteLanguage();
  return (
    <>
      <PageHero eyebrow={t('Careers')} title={t('No open roles right now')}>
        <p>{t('We are a small team. When we hire, the roles will be listed here.')}</p>
      </PageHero>
      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead kicker={t('How we work')} title={t('What matters to us')} />
          <div className="mk-grid">
            {VALUES.map(({ icon: Icon, title, body }) => (
              <div className="mk-tile" key={title}>
                <span className="mk-icon" aria-hidden="true">
                  <Icon />
                </span>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
