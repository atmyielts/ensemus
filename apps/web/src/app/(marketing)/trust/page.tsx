import Link from 'next/link';
import { Building2, EyeOff, Server, ShieldCheck, UserCheck, Waypoints } from 'lucide-react';
import { Arrow, PageHero, SectionHead } from '@/components/marketing/shell';
import { siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('Security and trust')} | Ensemus`,
    description: t(
      'How Ensemus keeps each organization’s data its own, and keeps people in charge of assistants.',
    ),
  };
}

const PRINCIPLES = [
  {
    icon: UserCheck,
    title: 'Assistants work with a person’s access',
    body: 'An assistant can only reach what the person who started it can reach, and nothing more.',
  },
  {
    icon: ShieldCheck,
    title: 'People approve what matters',
    body: 'Consequential actions wait for a named person, and every decision is kept on record.',
  },
  {
    icon: Waypoints,
    title: 'Your rules decide what reaches a model',
    body: 'Mark how sensitive each source is. Ensemus applies your rules before anything is sent, and holds back secrets.',
  },
  {
    icon: EyeOff,
    title: 'Your content stays private',
    body: 'Ensemus support has no role or tool that can open your organization’s work, files or connections.',
  },
  {
    icon: Server,
    title: 'Run it yourself',
    body: 'Ensemus Sovereign runs on infrastructure you control, independently of Ensemus.',
  },
];

export default async function TrustPage() {
  const { t } = await siteLanguage();
  return (
    <>
      <PageHero eyebrow={t('Security and trust')} title={t('Built so that people stay in charge')}>
        <p>
          {t(
            'The rules that keep your data and your decisions yours are part of how Ensemus is built, not settings you have to find.',
          )}
        </p>
      </PageHero>
      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-bento">
            <div className="mk-bento-lead">
              <span className="mk-icon" aria-hidden="true">
                <Building2 />
              </span>
              <h2>{t('Each organization’s data stays its own')}</h2>
              <p>
                {t(
                  'Every organization is kept apart in the database itself, so one organization’s work does not appear in another’s, whatever screen or assistant asks.',
                )}
              </p>
            </div>
            {PRINCIPLES.map(({ icon: Icon, title, body }) => (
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
      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-band mk-band-slim">
            <div>
              <SectionHead title={t('Found something we should know about?')}>
                {t('Tell us, and we will look into it.')}
              </SectionHead>
            </div>
            <div className="mk-band-actions">
              <Link className="mk-button" href="/security">
                {t('Report a concern')}
                <Arrow />
              </Link>
              <Link className="mk-button mk-button-ghost mk-button-plain" href="/status">
                {t('Service status')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
