import { getWorkDetail, idSchema, listMyWork } from '@ensemus/application';
import { listWaitingOnMe } from '@ensemus/application/decisions';
import { getHomeNews } from '@ensemus/application/home';
import { getCompanyPulse } from '@ensemus/application/pulse';
import { createPulseMetadataReaders } from '@ensemus/application/pulse-metadata';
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
import { notFound } from 'next/navigation';
import { HomeNews } from '@/components/home/news';
import { RefreshOnNews } from '@/components/live-workspace';
import { Button } from '@/components/ui/button';
import {
  ActionLink,
  ClassificationBadge,
  Empty,
  formatDate,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { decisionAsk, decisionHref, decisionTitle } from '@/lib/decision-view';
import { orNotFound, requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrase, phrases } from '@/lib/text';
export const generateMetadata = titled('My work');
const TOP_SIGNALS = 3;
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
/** The queue, selection and preview are current authorized server views, including without JavaScript. */
export default async function HomePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ view?: string; selected?: string }>;
}) {
  const t = await getText();
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const { actor, context, database } = await requireTenant(organizationId),
    base = `/o/${organizationId}`,
    now = new Date();
  const view = query.view === 'attention' || query.view === 'reviews' ? query.view : 'assigned';
  // What is new belongs to the first view only, so the other two stay a plain list of what needs doing.
  const showsNews = view === 'assigned' && query.selected === undefined;
  const [{ items: pending }, mine, news, pulse] = await Promise.all([
    listWaitingOnMe(database, context),
    listMyWork(database, context, now),
    showsNews ? getHomeNews(database, context, now) : null,
    showsNews ? getCompanyPulse(database, context, createPulseMetadataReaders()) : null,
  ]);
  const signals = (pulse?.signals ?? [])
    .filter((signal) => signal.personalState === 'open')
    .sort((a, b) => Number(b.severity === 'attention') - Number(a.severity === 'attention'))
    .slice(0, TOP_SIGNALS);
  const selected = query.selected === undefined ? null : idSchema.safeParse(query.selected);
  if (selected && !selected.success) notFound();
  const visible = view === 'assigned' ? mine.work : view === 'attention' ? mine.attention : [];
  const selectedId = selected?.success ? selected.data : null;
  // A preview may name only a row in the current queue; the detail service repeats native Work ACLs.
  if (selectedId && !visible.some((item) => item.id === selectedId)) notFound();
  const detail = selectedId ? await orNotFound(getWorkDetail(database, context, selectedId)) : null;
  const groups = new Map<string, typeof visible>();
  for (const item of visible) {
    const items = groups.get(item.status) ?? [];
    groups.set(item.status, [...items, item]);
  }
  const tab = (value: string) => (value === 'assigned' ? base : `${base}?view=${value}`);
  const showReviews = view === 'reviews' || view === 'attention';
  const empty = visible.length === 0 && (!showReviews || pending.length === 0);
  return (
    <>
      <PageHead
        title={t('My work')}
        actions={<ActionLink href={`${base}/work/new`}>{t('New work')}</ActionLink>}
      />
      <RefreshOnNews />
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
      {/* With news below it, a short list leaves no empty space above the news. */}
      <div
        className={`workbench-layout${detail ? ' has-selection' : ''}${showsNews ? ' min-h-0' : ''}`}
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
                  <ActionLink href={`${base}/compose`} variant="secondary">
                    {t('Describe an outcome')}
                  </ActionLink>
                ) : undefined
              }
            >
              {view === 'assigned'
                ? t('You are not on any open work. Start by describing the outcome you want.')
                : t('This view shows the decisions and work that need you next.')}
            </Empty>
          )}
          {showReviews && pending.length > 0 && (
            <section className="queue-group" aria-labelledby="review-queue-heading">
              <h2 className="queue-heading" id="review-queue-heading">
                <CheckCheckIcon className="queue-icon" aria-hidden="true" />
                {t('Your decisions')} <span className="workbench-count">{pending.length}</span>
              </h2>
              <ul className="queue-list">
                {pending.map((item) => (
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
                      href={`${base}?view=${view}&selected=${item.id}`}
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
                            item.ownerMembershipId === context.membershipId
                              ? t('You own this')
                              : t('You contribute to this')
                          }
                        >
                          {Array.from(actor.name)[0]?.toUpperCase() ?? 'Y'}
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
                link: <Link href={`${base}/work`}>{t('Open all work')}</Link>,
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
                {detail.work.ownerMembershipId === context.membershipId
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
      {news && <HomeNews t={t} base={base} news={news} signals={signals} />}
    </>
  );
}
