// The front page for people who are not signed in.
import Link from 'next/link';
import { Cloud, KeyRound, LockKeyhole, Server, ShieldCheck, UserCheck } from 'lucide-react';
import { SHOWCASE } from '@/lib/marketing/showcase';
import { MODES } from '@/lib/marketing/site';
import { siteLanguage } from '@/server/marketing';
import { Arrow, SectionHead } from './shell';
import { ShowcaseCard, Vignette } from './vignettes';

function Cursor({ className, label }: { className: string; label: string }) {
  return (
    <div className={`mk-cursor ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M3.5 2.8 20.6 9.6c.9.4.8 1.7-.1 1.9l-7 1.7-2.6 6.9c-.3.9-1.6.9-1.9 0L2.3 4.1c-.3-.8.4-1.6 1.2-1.3Z" />
      </svg>
      <i className="mk-cursor-click" />
      <span>{label}</span>
    </div>
  );
}

const PROMISES = [
  {
    icon: UserCheck,
    title: 'Every task has an owner',
    body: 'Work belongs to a named person. An assistant works on it with that person’s access, and no more.',
  },
  {
    icon: ShieldCheck,
    title: 'People approve what matters',
    body: 'Consequential actions wait for a person’s approval. An approval is one named person’s decision on exactly what they were shown.',
  },
  {
    icon: LockKeyhole,
    title: 'Your data stays yours',
    body: 'Each organization’s data is kept apart from every other’s, and your policy decides what any model may receive.',
  },
];

const MODE_ICONS = { cloud: Cloud, byom: KeyRound, sovereign: Server } as const;

export async function Landing({ signUpHref }: { signUpHref: string }) {
  const { t } = await siteLanguage();
  return (
    <>
      <section className="mk-stage-panel">
        <Cursor className="mk-cursor-owner" label={t('Owner')} />
        <Cursor className="mk-cursor-approver" label={t('Approver')} />
        <div className="mk-wrap mk-hero">
          <p className="mk-eyebrow">
            <span className="mk-eyebrow-dot" aria-hidden="true" />
            <strong>{t('Early access')}</strong>
            <span className="mk-eyebrow-more">{t('— Governed AI assistants')}</span>
          </p>
          <h1>
            <span>{t('AI assistants that work')}</span>{' '}
            <span className="mk-metal">{t('beside your people')}</span>
          </h1>
          <p className="mk-hero-lead">
            {t(
              'Ensemus is where your company runs AI assistants next to the people it already trusts. Every task has an owner, consequential actions wait for a person’s approval, and your organization’s data stays its own.',
            )}
          </p>
          <div className="mk-hero-actions">
            <Link className="mk-button" href={signUpHref}>
              {t('Get started')}
              <Arrow />
            </Link>
            <Link className="mk-button mk-button-ghost mk-button-plain" href="/product">
              {t('See how it works')}
            </Link>
          </div>
        </div>
        <div className="mk-fan" role="list" aria-label={t('What Ensemus does')}>
          {SHOWCASE.map((item) => (
            <div key={item.id} role="listitem">
              <ShowcaseCard
                id={item.id}
                cta={
                  item.id === 'approve' ? (
                    <Link className="mk-button" href={signUpHref}>
                      {t('Get started')}
                      <Arrow />
                    </Link>
                  ) : undefined
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead
            kicker={t('Why Ensemus')}
            title={t('Assistants you can hand real work to')}
            center
          >
            {t(
              'The work is still yours. Ensemus makes sure every assistant answers to a person, and that you can see what it did.',
            )}
          </SectionHead>
          <div className="mk-grid">
            {PROMISES.map(({ icon: Icon, title, body }) => (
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
          <SectionHead kicker={t('How it works')} title={t('From a request to a recorded result')}>
            {t('The same steps every time, whoever or whatever does the work.')}
          </SectionHead>
          <ol className="mk-steps">
            <li>
              <strong>{t('Someone owns the work')}</strong>
              <p>
                {t('A piece of work has an owner, a status, people who can see it, and its files.')}
              </p>
            </li>
            <li>
              <strong>{t('An assistant takes it on')}</strong>
              <p>
                {t(
                  'Start a published assistant, or tell one what you need in your own words. It runs with your access and within its limits and budget.',
                )}
              </p>
            </li>
            <li>
              <strong>{t('A person approves')}</strong>
              <p>
                {t(
                  'Anything consequential pauses until the person it is waiting on approves or turns it down.',
                )}
              </p>
            </li>
            <li>
              <strong>{t('Everything is on record')}</strong>
              <p>
                {t(
                  'Each run shows its steps and what it cost, and each assistant earns a track record you can read.',
                )}
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead kicker={t('Run it your way')} title={t('Three ways to run Ensemus')}>
            {t(
              'Start on our cloud, bring your own models, or run the whole thing on infrastructure you control.',
            )}
          </SectionHead>
          <div className="mk-grid">
            {MODES.map((mode) => {
              const Icon = MODE_ICONS[mode.id];
              return (
                <div className="mk-tile" key={mode.id}>
                  <span className="mk-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3>{t(mode.name)}</h3>
                  <p>{t(mode.summary)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-band">
            <div>
              <h2>{t('Put an assistant to work, with a person in charge')}</h2>
              <p>
                {t(
                  'Create your account, set up your organization and invite your colleagues. You can add an example company to try things first.',
                )}
              </p>
              <Link className="mk-button" href={signUpHref}>
                {t('Get started')}
                <Arrow />
              </Link>
            </div>
            <div className="mk-band-art">
              <Vignette id="approve" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
