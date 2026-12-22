import type { getWorkDetail, listMyWork } from '@ensemus/application';
import type { WaitingDecision } from '@ensemus/application/decisions';
import { isOverdue } from '@ensemus/domain/work-unit';
import {
  CircleIcon,
  CircleDotIcon,
  AlertCircleIcon,
  CheckCheckIcon,
  XIcon,
  ArrowUpRightIcon,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  ActionLink,
  ClassificationBadge,
  Empty,
  formatDate,
  formatDateTime,
  StatusBadge,
} from '@/components/ui';
import { decisionAsk, decisionHref, decisionTitle } from '@/lib/decision-view';
import type { QueueView } from '@/lib/page-view';
import { phrase, phrases, type Text } from '@/lib/text';

const GROUP: Record<string, string> = phrases({
  queued: 'Waiting to start',
  ready: 'Ready to start',
  running: 'In progress',
  blocked: 'Blocked',
  awaiting_approval: 'Waiting for approval',
  verifying: 'Being checked',
  failed: 'Needs another look',
});
function StateIcon({ status }: { status: string }) {
  const Icon = ['running', 'verifying'].includes(status)
    ? CircleDotIcon
    : ['blocked', 'failed'].includes(status)
      ? AlertCircleIcon
      : CircleIcon;
  return <Icon className="queue-icon" aria-hidden="true" />;
}

/** What waits for this person to decide, each leading to the page that decides it. */
export function DecisionRows({
  t,
  base,
  items,
}: {
  t: Text;
  base: string;
  items: readonly WaitingDecision[];
}) {
  return (
    <ul className="queue-list">
      {items.map((item) => (
        <li className="queue-item" key={`${item.kind}-${item.id}`}>
          <Link className="queue-row" href={decisionHref(base, item)}>
            <CheckCheckIcon className="queue-icon" aria-hidden="true" />
            <span className="queue-title">{decisionTitle(item, t)}</span>
            <span className="queue-meta">
              {item.decideBy ? (
                <time className="queue-date" dateTime={item.decideBy.toISOString()}>
                  {t.parts('Decide by {date}', {
                    date: formatDate(item.decideBy, t.language),
                  })}
                </time>
              ) : (
                <span className="queue-date">{decisionAsk(item, t)}</span>
              )}
              <ArrowUpRightIcon className="queue-icon" aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The queue, selection and preview are current authorized server views, including without JavaScript. */
export function WorkQueue({
  t,
  base,
  path,
  view,
  now,
  mine,
  pending,
  detail,
  membershipId,
  personName,
  isShort,
}: {
  t: Text;
  base: string;
  /** The page the queue is on, so its tabs and previews stay there. */
  path: string;
  view: QueueView;
  now: Date;
  mine: Awaited<ReturnType<typeof listMyWork>>;
  pending: readonly WaitingDecision[];
  detail: Awaited<ReturnType<typeof getWorkDetail>> | null;
  membershipId: string;
  personName: string;
  isShort: boolean;
}) {
  const visible = view === 'assigned' ? mine.work : view === 'attention' ? mine.attention : [];
  const selectedId = detail?.work.id ?? null;
  const groups = new Map<string, typeof visible>();
  for (const item of visible) {
    const items = groups.get(item.status) ?? [];
    groups.set(item.status, [...items, item]);
  }
  const tab = (value: string) => (value === 'assigned' ? path : `${path}?view=${value}`);
  const showReviews = view === 'reviews' || view === 'attention';
  const empty = visible.length === 0 && (!showReviews || pending.length === 0);
  return (
    <>
      <nav className="workbench-tabs" aria-label={t('My work views')}>
        <Link
          className="workbench-tab"
          href={tab('assigned')}
          aria-current={view === 'assigned' ? 'page' : undefined}
        >
          {t('Assigned to you')}{' '}
          <span className="workbench-count">
            {mine.work.length}
            {mine.workHasMore ? '+' : ''}
          </span>
        </Link>
        <Link
          className="workbench-tab"
          href={tab('attention')}
          aria-current={view === 'attention' ? 'page' : undefined}
        >
          {t('Needs attention')}{' '}
          <span className="workbench-count">
            {mine.attention.length + pending.length}
            {mine.attentionHasMore ? '+' : ''}
          </span>
        </Link>
        <Link
          className="workbench-tab"
          href={tab('reviews')}
          aria-current={view === 'reviews' ? 'page' : undefined}
        >
          {t('Reviews')} <span className="workbench-count">{pending.length}</span>
        </Link>
      </nav>
      {/* With something below it, a short list leaves no empty space above that. */}
      <div
        className={`workbench-layout${detail ? ' has-selection' : ''}${isShort ? ' min-h-0' : ''}`}
      >
        <div className="workbench-queue">
          {empty && (
            <Empty
              title={
                view === 'reviews'
                  ? t('No reviews waiting')
                  : view === 'attention'
                    ? t('Nothing needs your attention')
                    : t('No open work assigned')
              }
              action={
                view === 'assigned' ? (
                  <>
                    <ActionLink href={`${base}/work/new`}>{t('New work')}</ActionLink>{' '}
                    <ActionLink href={`${base}/compose`} variant="secondary">
                      {t('Write it in your own words')}
                    </ActionLink>{' '}
                    <ActionLink href={`${base}/what-you-can-do`} variant="quiet">
                      {t('What you can do')}
                    </ActionLink>
                  </>
                ) : undefined
              }
            >
              {view === 'assigned'
                ? t('You are not on any open work. Add the first thing you need to do.')
                : t('This view shows the decisions and work that need you next.')}
            </Empty>
          )}
          {showReviews && pending.length > 0 && (
            <section className="queue-group" aria-labelledby="review-queue-heading">
              <h2 className="queue-heading" id="review-queue-heading">
                <CheckCheckIcon className="queue-icon" aria-hidden="true" />
                {t('Your decisions')} <span className="workbench-count">{pending.length}</span>
              </h2>
              <DecisionRows t={t} base={base} items={pending} />
            </section>
          )}
          {[...groups].map(([status, items]) => (
            <section className="queue-group" key={status} aria-labelledby={`queue-${status}`}>
              <h2 className="queue-heading" id={`queue-${status}`}>
                <StateIcon status={status} />
                {t(GROUP[status] ?? phrase('Your work'))}
                <span className="workbench-count">{items.length}</span>
              </h2>
              <ul className="queue-list">
                {items.map((item) => (
                  <li className="queue-item" key={item.id}>
                    <Link
                      className="queue-row"
                      href={`${path}?view=${view}&selected=${item.id}`}
                      aria-current={selectedId === item.id ? 'true' : undefined}
                    >
                      <StateIcon status={item.status} />
                      <span className="queue-title">{item.title}</span>
                      <span className="queue-meta">
                        {item.dueAt && (
                          <time
                            className={`queue-date${isOverdue(item.dueAt, now) ? ' overdue' : ''}`}
                            aria-label={t(
                              isOverdue(item.dueAt, now)
                                ? phrase('Was due {date}')
                                : phrase('Due {date}'),
                              { date: formatDate(item.dueAt, t.language) },
                            )}
                            dateTime={item.dueAt.toISOString()}
                          >
                            {formatDate(item.dueAt, t.language)}
                          </time>
                        )}
                        <span
                          className="queue-owner"
                          title={
                            item.ownerMembershipId === membershipId
                              ? t('You own this')
                              : t('You contribute to this')
                          }
                        >
                          {Array.from(personName)[0]?.toUpperCase() ?? 'Y'}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {(view === 'assigned'
            ? mine.workHasMore
            : view === 'attention' && mine.attentionHasMore) && (
            <p className="queue-more">
              {t.parts('More work is available. {link}', {
                link: <Link href={`${base}/work?view=list`}>{t('Open all work')}</Link>,
              })}
            </p>
          )}
        </div>
        {detail && (
          <aside className="work-context" aria-label={t('Selected work')}>
            <div className="work-context-header">
              <span>{t('Work details')}</span>
              <Button asChild variant="ghost" size="icon" aria-label={t('Close work preview')}>
                <Link href={tab(view)}>
                  <XIcon aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <h2>{detail.work.title}</h2>
            {detail.work.objective && (
              <p className="work-context-objective">{detail.work.objective}</p>
            )}
            <dl className="work-properties">
              <dt>{t('Status')}</dt>
              <dd>
                <StatusBadge status={detail.work.status} t={t} />
              </dd>
              <dt>{t('Owner', undefined, 'responsible')}</dt>
              <dd>
                {detail.work.ownerMembershipId === membershipId
                  ? t('You')
                  : (detail.people.find(
                      (person) => person.membershipId === detail.work.ownerMembershipId,
                    )?.name ?? t('Assigned workspace member'))}
              </dd>
              <dt>{t('Visibility')}</dt>
              <dd>
                <ClassificationBadge value={detail.work.classification} t={t} />
              </dd>
              {detail.work.dueAt && (
                <>
                  <dt>{t('Due')}</dt>
                  <dd>{formatDateTime(detail.work.dueAt, t.language)}</dd>
                </>
              )}
            </dl>
            <Button asChild variant="outline" className="w-full">
              <Link href={`${base}/work/${detail.work.id}`}>
                {t('Open work details')}
                <ArrowUpRightIcon aria-hidden="true" />
              </Link>
            </Button>
          </aside>
        )}
      </div>
    </>
  );
}
