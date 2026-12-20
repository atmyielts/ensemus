import Link from 'next/link';
import { Arrow, PageHero, SectionHead } from '@/components/marketing/shell';
import { SceneCard } from '@/components/marketing/vignettes';
import type { ShowcaseId } from '@/lib/marketing/showcase';
import { FOUNDERS, initials } from '@/lib/marketing/site';
import { signUpHref, siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('About')} | Ensemus`,
    description: t('Why we are building Ensemus, and who we are.'),
  };
}

// An invented example, told with the same scenes as the landing page. Each step is something Ensemus does.
const STORY: { id: ShowcaseId; title: string; body: string }[] = [
  {
    id: 'own',
    title: 'Aziza owns the work',
    body: 'It carries her name, and she adds the people she needs.',
  },
  {
    id: 'ask',
    title: 'She asks an assistant for a draft',
    body: 'It can open what Aziza can open. Everything else in the company stays closed to it.',
  },
  {
    id: 'approve',
    title: 'A colleague approves the email',
    body: 'They read the exact words and the exact addresses. Nothing is sent until they agree.',
  },
  {
    id: 'record',
    title: 'The record stays with the work',
    body: 'Anyone who can see the work can look back and find out what was done and who approved it.',
  },
];

const BELIEFS = [
  {
    title: 'Someone is always answerable',
    body: 'Every task has an owner. An assistant works with a person’s access, never its own.',
    link: { href: '/docs/assistants', label: 'How assistants work' },
  },
  {
    title: 'People decide what matters',
    body: 'Anything consequential waits for a person, who sees exactly what they are approving.',
    link: { href: '/docs/approvals', label: 'How approvals work' },
  },
  {
    title: 'Your data is yours',
    body: 'Each organization is kept apart, its rules decide what a model may see, and it can run Ensemus itself.',
    link: { href: '/docs/data-classes-and-egress', label: 'What a model may see' },
  },
  {
    title: 'Leaving should be easy',
    body: 'An owner can ask for an encrypted copy of the organization’s work, files and decisions. Only a key you hold can open it.',
    link: { href: '/docs/exporting-your-organization', label: 'How an export works' },
  },
];

const LIMITS = [
  {
    title: 'Score your people',
    body: 'Company Pulse points out work that is late or stuck. It does not rate or compare the people doing it.',
  },
  {
    title: 'Hand an assistant the whole company',
    body: 'An assistant is limited to what the person it works for can open, and it never reads the comments colleagues leave each other.',
  },
  {
    title: 'Send your work to a model you have not allowed',
    body: 'Your rules are checked before anything leaves. If they do not allow it, it stays where it is.',
  },
];

export default async function AboutPage() {
  const { t } = await siteLanguage();
  return (
    <>
      <PageHero eyebrow={t('About')} title={t('We build AI that answers to people')}>
        <p>
          {t(
            'Ensemus is where a company gives work to AI assistants and always knows which person is responsible for it.',
          )}
        </p>
      </PageHero>

      <section className="mk-section">
        <div className="mk-wrap mk-why">
          <p className="mk-statement">
            {t('Companies want the speed of AI assistants without handing them the keys.')}{' '}
            <span className="mk-metal-ink">
              {t('We are building Ensemus so they never have to choose.')}
            </span>
          </p>
          <div className="mk-why-text">
            <p>
              {t(
                'AI can already draft the proposal, read the contract and prepare the report. The difficulty starts when it does so inside a company. Who asked for this? What was it allowed to read? Who agreed to send it?',
              )}
            </p>
            <p>
              {t(
                'Good companies settled those questions for people long ago. Work has an owner, access follows the job, and someone signs before anything important goes out.',
              )}
            </p>
            <p>{t('We built Ensemus so that assistants work by the same rules.')}</p>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead
            kicker={t('An example')}
            title={t('One piece of work, from start to finish')}
          />
          <ol className="mk-story">
            {STORY.map((step) => (
              <li key={step.id}>
                <SceneCard id={step.id} />
                <div>
                  <h3>{t(step.title)}</h3>
                  <p>{t(step.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead
            kicker={t('What we believe')}
            title={t('Four ideas behind everything we build')}
          />
          <ol className="mk-beliefs">
            {BELIEFS.map((belief) => (
              <li key={belief.title}>
                <h3>{t(belief.title)}</h3>
                <div>
                  <p>{t(belief.body)}</p>
                  <Link className="mk-tile-link" href={belief.link.href}>
                    {t(belief.link.label)}
                    <Arrow />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-limits">
            <SectionHead
              kicker={t('Where we draw the line')}
              title={t('What Ensemus will not do')}
            />
            <ul>
              {LIMITS.map((limit) => (
                <li key={limit.title}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m7 7 10 10M17 7 7 17" />
                  </svg>
                  <div>
                    <h3>{t(limit.title)}</h3>
                    <p>{t(limit.body)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead kicker={t('Language')} title={t('Written for everyone in the company')}>
            {t(
              'A person can only approve what they understand. So our menus and guides are in plain English, Uzbek and Russian.',
            )}
          </SectionHead>
          {/* The same sentence in each language, whichever one the visitor reads. */}
          <ul className="mk-voices">
            <li lang="en">
              <span>People decide.</span>
              <small>English</small>
            </li>
            <li lang="uz">
              <span>Qarorni odamlar qabul qiladi.</span>
              <small>Ózbekça</small>
            </li>
            <li lang="ru">
              <span>Решают люди.</span>
              <small>Русский</small>
            </li>
          </ul>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead kicker={t('The team')} title={t('Founded by')}>
            {t('We build Ensemus, and we answer for it.')}
          </SectionHead>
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
