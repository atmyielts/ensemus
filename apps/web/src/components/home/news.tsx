import type { getHomeNews } from '@ensemus/application/home';
import type { PulseSignalView } from '@ensemus/application/pulse';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { pulseWords } from '@/components/pulse/view';
import { formatDate, formatDateTime, StatusBadge } from '@/components/ui';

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

const Row = ({ href, title, meta }: { href: string; title: string; meta: ReactNode }) => (
  <li className="queue-item">
    <Link className="queue-row" href={href}>
      <span className="queue-title">{title}</span>
      <span className="queue-meta">{meta}</span>
    </Link>
  </li>
);

/** What is new, shortest first and never more than a screenful. Nothing new is one line, not four boxes. */
export function HomeNews({
  base,
  news,
  signals,
}: {
  base: string;
  news: News;
  signals: readonly PulseSignalView[];
}) {
  const nothing = !news.handed.length && !news.assistants.length && !signals.length;
  return (
    <section className="gap-above-large" aria-labelledby="news-heading">
      <h2 id="news-heading">Since you were last here</h2>
      <p className="muted">
        {nothing ? 'Nothing new since ' : 'What is new since '}
        {formatDateTime(news.since)}.
      </p>
      {news.assistants.length > 0 && (
        <Group
          id="news-assistants"
          title="Assistants"
          more={{ href: `${base}/assistants`, words: 'See all assistants' }}
        >
          {news.assistants.map((run) => (
            <Row
              key={run.id}
              href={`${base}/assistants/${run.id}`}
              title={run.workTitle}
              meta={
                <>
                  <small>{run.needsYou ? 'Waiting for you' : 'Finished'}</small>
                  <StatusBadge status={run.status} />
                </>
              }
            />
          ))}
        </Group>
      )}
      {news.handed.length > 0 && (
        <Group
          id="news-handed"
          title="Handed to you"
          more={{ href: `${base}/work?owner=me`, words: 'See all your work' }}
        >
          {news.handed.map((work) => (
            <Row
              key={work.id}
              href={`${base}/work/${work.id}`}
              title={work.title}
              meta={
                <>
                  <small>
                    {work.isOwner ? 'You own this' : 'You are on this'}
                    {work.dueAt && `, due ${formatDate(work.dueAt)}`}
                  </small>
                  <StatusBadge status={work.status} />
                </>
              }
            />
          ))}
        </Group>
      )}
      {signals.length > 0 && (
        <Group
          id="news-pulse"
          title="Across the company"
          more={{ href: `${base}/pulse`, words: 'Open Company Pulse' }}
        >
          {signals.map((signal) => (
            <Row
              key={signal.key}
              href={`${base}/work/${signal.work.id}`}
              title={signal.work.title}
              meta={<small>{pulseWords[signal.kind]}</small>}
            />
          ))}
        </Group>
      )}
    </section>
  );
}
