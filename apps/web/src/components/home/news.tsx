import type { getHomeNews } from '@ensemus/application/home';
import type { PulseSignalView } from '@ensemus/application/pulse';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { pulseWords } from '@/components/pulse/view';
import { formatDate, formatDateTime, StatusBadge } from '@/components/ui';
import { phrase, type Text } from '@/lib/text';

type News = Awaited<ReturnType<typeof getHomeNews>>;

function Group({
  id,
  title,
  more,
  children,
}: {
  id: string;
  title: string;
  more: { href: string; words: string };
  children: ReactNode;
}) {
  return (
    <section className="queue-group" aria-labelledby={id}>
      <h3 className="queue-heading" id={id}>
        {title}
      </h3>
      <ul className="queue-list">{children}</ul>
      <p className="queue-more">
        <Link href={more.href}>{more.words}</Link>
      </p>
    </section>
  );
}

export const Row = ({ href, title, meta }: { href: string; title: string; meta: ReactNode }) => (
  <li className="queue-item">
    <Link className="queue-row" href={href}>
      <span className="queue-title">{title}</span>
      <span className="queue-meta">{meta}</span>
    </Link>
  </li>
);

/** What the company's signals are about, each leading to its work. */
export function SignalRows({
  t,
  base,
  signals,
}: {
  t: Text;
  base: string;
  signals: readonly PulseSignalView[];
}) {
  return signals.map((signal) => (
    <Row
      key={signal.key}
      href={`${base}/work/${signal.work.id}`}
      title={signal.work.title}
      meta={<small>{t(pulseWords[signal.kind])}</small>}
    />
  ));
}

/** What is new, shortest first and never more than a screenful. Nothing new is one line, not four boxes. */
export function HomeNews({
  t,
  base,
  news,
  signals,
}: {
  t: Text;
  base: string;
  news: News;
  signals: readonly PulseSignalView[];
}) {
  const nothing = !news.handed.length && !news.assistants.length && !signals.length;
  return (
    <section className="gap-above-large" aria-labelledby="news-heading">
      <h2 id="news-heading">{t('Since you were last here')}</h2>
      <p className="muted">
        {t.parts(
          nothing ? phrase('Nothing new since {when}.') : phrase('What is new since {when}.'),
          {
            when: formatDateTime(news.since, t.language),
          },
        )}
      </p>
      {news.assistants.length > 0 && (
        <Group
          id="news-assistants"
          title={t('Assistants')}
          more={{ href: `${base}/assistants`, words: t('See all assistants') }}
        >
          {news.assistants.map((run) => (
            <Row
              key={run.id}
              href={`${base}/assistants/${run.id}`}
              title={run.workTitle}
              meta={
                <>
                  <small>{run.needsYou ? t('Waiting for you') : t('Finished')}</small>
                  <StatusBadge status={run.status} t={t} />
                </>
              }
            />
          ))}
        </Group>
      )}
      {news.handed.length > 0 && (
        <Group
          id="news-handed"
          title={t('Handed to you')}
          more={{ href: `${base}/work?owner=me`, words: t('See all your work') }}
        >
          {news.handed.map((work) => (
            <Row
              key={work.id}
              href={`${base}/work/${work.id}`}
              title={work.title}
              meta={
                <>
                  <small>
                    {work.isOwner ? t('You own this') : t('You are on this')}
                    {work.dueAt &&
                      `, ${t('due {date}', { date: formatDate(work.dueAt, t.language) })}`}
                  </small>
                  <StatusBadge status={work.status} t={t} />
                </>
              }
            />
          ))}
        </Group>
      )}
      {signals.length > 0 && (
        <Group
          id="news-pulse"
          title={t('Across the company')}
          more={{ href: `${base}/pulse`, words: t('Open Company Pulse') }}
        >
          <SignalRows t={t} base={base} signals={signals} />
        </Group>
      )}
    </section>
  );
}
