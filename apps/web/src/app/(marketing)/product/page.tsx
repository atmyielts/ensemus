import Link from 'next/link';
import {
  Bell,
  Blocks,
  CalendarSync,
  Languages,
  Plug,
  Radio,
  Search,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { Arrow, PageHero, SectionHead } from '@/components/marketing/shell';
import { SceneCard } from '@/components/marketing/vignettes';
import type { ShowcaseId } from '@/lib/marketing/showcase';
import { signUpHref, siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('Product')} | Ensemus`,
    description: t(
      'Work with owners, assistants that answer to people, approvals before anything consequential, and a record of every run.',
    ),
  };
}

const FEATURES: {
  id: ShowcaseId;
  kicker: string;
  title: string;
  body: string;
  points: string[];
}[] = [
  {
    id: 'ask',
    kicker: 'Assistants',
    title: 'Ask for what you need, in your own words',
    body: 'Open a piece of work and tell an assistant what you need. It works with your access, within your budget, and asks before anything consequential.',
    points: [
      'An assistant works with your access, and no more.',
      'Its answer is saved to the work’s files, where everyone who can see the work finds it.',
      'Only you see your messages. Other people’s comments are never given to an assistant.',
    ],
  },
  {
    id: 'own',
    kicker: 'Work',
    title: 'Every piece of work has an owner',
    body: 'Work has an owner, a status, people who can see it, comments and files. See it as a list, a board or a calendar, filter and sort it, and change several pieces at once.',
    points: [
      'Clients, projects, people and teams each have a page of their own.',
      'Repeating work is saved once and created on its dates.',
      'Home says what needs you, and what is new since you were last there.',
    ],
  },
  {
    id: 'approve',
    kicker: 'Approvals',
    title: 'Nothing consequential happens without a person',
    body: 'An approval is one named person’s decision on exactly what they were shown. If the work changes, it needs a new approval.',
    points: [
      'One inbox for every decision waiting on a person.',
      'Work in progress pauses while it waits, and stops for good if it is turned down.',
      'A plan names its own reviewer, and nobody can swap that person afterwards.',
    ],
  },
  {
    id: 'record',
    kicker: 'Evidence',
    title: 'Every run is on record',
    body: 'See every step an assistant took, what it cost, and why it stopped. Pause, resume or stop a run when you need to.',
    points: [
      'Every assistant has a track record: what it did, what people turned down, and what it cost.',
      'A monthly report says what assistants did.',
      'Assistants are tested before they are published, and a published assistant does not change underneath you.',
    ],
  },
  {
    id: 'meet',
    kicker: 'Meetings',
    title: 'Meeting notes become suggested work',
    body: 'Once everyone in the meeting has agreed, an approved AI model summarizes the notes and suggests work and decisions. A person reviews each one before it becomes work.',
    points: [
      'Only the organizer and the people listed can read the notes.',
      'If someone withdraws consent, the notes, their summary and the suggestions are removed. Work already created stays.',
      'Notes marked restricted never go to an AI model.',
    ],
  },
];

const MORE = [
  {
    icon: Workflow,
    title: 'Automation studio',
    body: 'Build assistants and workflows, or describe one in plain words, and publish it once its checks pass.',
  },
  {
    icon: Sparkles,
    title: 'Skills',
    body: 'Teach assistants your team’s way of doing things, with skills your team reviews first.',
  },
  {
    icon: Blocks,
    title: 'Department packs',
    body: 'Ready-made setups for marketing and HR teams, added after a review and removed without losing anything.',
  },
  {
    icon: Plug,
    title: 'Connections',
    body: 'Google Workspace, Microsoft 365, webhooks and an API to connect your own systems.',
  },
  {
    icon: Search,
    title: 'Search',
    body: 'Search your whole company, and only ever find what you are allowed to open.',
  },
  {
    icon: Bell,
    title: 'Alerts',
    body: 'Notifications in your inbox and by email, and alerts through Telegram and on your phone.',
  },
  {
    icon: Radio,
    title: 'Always up to date',
    body: 'Home, approvals, your inbox and runs update as things happen, without reloading.',
  },
  {
    icon: CalendarSync,
    title: 'Example companies',
    body: 'Try Ensemus on an example company before you add your own.',
  },
  {
    icon: Languages,
    title: 'Your language',
    body: 'Menus in English, Uzbek and Russian.',
  },
];

export default async function ProductPage() {
  const { t } = await siteLanguage();
  return (
    <>
      <PageHero
        eyebrow={t('Product')}
        title={t('One place for work, people and the assistants that help them')}
      >
        <p>
          {t(
            'Ensemus keeps your organization’s work, people and approvals together, and lets AI assistants take part without ever acting on their own authority.',
          )}
        </p>
        <nav className="mk-chips" aria-label={t('Features')}>
          {FEATURES.map((feature) => (
            <a key={feature.id} href={`#feature-${feature.id}`}>
              {t(feature.kicker)}
            </a>
          ))}
        </nav>
      </PageHero>
      <section className="mk-section">
        <div className="mk-wrap">
          {FEATURES.map((feature) => {
            return (
              <article className="mk-feature" key={feature.id} id={`feature-${feature.id}`}>
                <div>
                  <span className="mk-kicker">{t(feature.kicker)}</span>
                  <h2>{t(feature.title)}</h2>
                  <p>{t(feature.body)}</p>
                  <ul>
                    {feature.points.map((point) => (
                      <li key={point}>{t(point)}</li>
                    ))}
                  </ul>
                </div>
                <SceneCard id={feature.id} className="mk-feature-art" />
              </article>
            );
          })}
        </div>
      </section>
      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead kicker={t('And more')} title={t('Everything around the work')} />
          <div className="mk-grid">
            {MORE.map(({ icon: Icon, title, body }) => (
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
          <div className="mk-band">
            <div>
              <h2>{t('See it with your own work')}</h2>
              <p>{t('Create your account and set up your organization in a few minutes.')}</p>
              <Link className="mk-button" href={signUpHref()}>
                {t('Get started')}
                <Arrow />
              </Link>
            </div>
            <SceneCard id="record" className="mk-band-art" />
          </div>
        </div>
      </section>
    </>
  );
}
