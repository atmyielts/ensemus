import { AppError, getWorkDetail, idSchema, listClients, listMyWork } from '@ensemus/application';
import { getObjectType, listObjectRecords } from '@ensemus/application/custom-objects';
import { listWaitingOnMe } from '@ensemus/application/decisions';
import { getHomeNews } from '@ensemus/application/home';
import { refOf, type PageView } from '@ensemus/application/pages';
import { getMyAssistant } from '@ensemus/application/personal-assistant';
import { getCompanyPulse } from '@ensemus/application/pulse';
import { createPulseMetadataReaders } from '@ensemus/application/pulse-metadata';
import type { PageBlock } from '@ensemus/domain/pages';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment, type ReactNode } from 'react';
import { AssistantHome } from '@/components/assistant-home';
import { FirstSteps } from '@/components/first-steps';
import { HomeNews, Row, SignalRows } from '@/components/home/news';
import { NavigationIcon } from '@/components/navigation-icon';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/components/ui';
import { placesFor } from '@/lib/page-places';
import { BLOCK_NAME, blocksOnScreen, queueView, type PageQuery } from '@/lib/page-view';
import type { Text } from '@/lib/text';
import { firstSteps } from '@/lib/workspace-map';
import { hiddenAreas } from '@/server/skill-runtime';
import { orNotFound, requireTenant } from '@/server/tenant';
import { Note } from './note';
import { DecisionRows, WorkQueue } from './work-queue';

const TOP_SIGNALS = 3;
const RECORDS_SHOWN = 8;
const CLIENTS_SHOWN = 5;

/** A section of a page under its own name. With nothing in it, it says so in one line. */
function Section({
  t,
  id,
  title,
  more,
  isEmpty,
  children,
}: {
  t: Text;
  id: string;
  title: string;
  more: { href: string; words?: string };
  isEmpty: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      {isEmpty ? <p className="muted">{t('Nothing here yet.')}</p> : children}
      <p className="queue-more">
        <Link href={more.href}>
          {more.words ?? (
            <>
              {t('See all')}
              <span className="visually-hidden">: {title}</span>
            </>
          )}
        </Link>
      </p>
    </section>
  );
}

/** The same quiet line whether a thing is gone or was never this reader's to see. */
const NotAvailable = ({ t }: { t: Text }) => <p className="muted">{t('Not available')}</p>;

/**
 * The blocks of a page, in its order. Each is read here for whoever is looking, by the same service as that
 * block's own page, so a page shared with the company shows each reader only what they could open themselves.
 */
export async function PageBlocks({
  t,
  organizationId,
  page,
  query,
}: {
  t: Text;
  organizationId: string;
  page: PageView;
  query: PageQuery;
}) {
  const { actor, context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const pageRef = refOf(page);
  const isHome = page.kind === 'home';
  const path = isHome ? base : `${base}/pages/${pageRef}`;
  const now = new Date();
  const view = queueView(query);
  const onScreen = blocksOnScreen(page.blocks, query, isHome);
  // On a Home nobody has arranged, the assistant comes first once it can answer. Until then it follows the work.
  const helper = isHome && !page.id && onScreen.find((block) => block.kind === 'assistant');
  const isWaiting = helper && (await getMyAssistant(database, context)).unavailable;
  const blocks = isWaiting
    ? onScreen
        .filter((block) => block !== helper)
        .flatMap((block) => (block.kind === 'work' ? [block, helper] : [block]))
    : onScreen;
  const has = (kind: PageBlock['kind']) => blocks.some((block) => block.kind === kind);
  const hasQueue = has('work');
  const [pending, mine, news, pulse, clients] = await Promise.all([
    hasQueue || has('decisions')
      ? listWaitingOnMe(database, context).then(({ items }) => items)
      : [],
    hasQueue ? listMyWork(database, context, now) : null,
    has('news') ? getHomeNews(database, context, now) : null,
    has('pulse') ? getCompanyPulse(database, context, createPulseMetadataReaders()) : null,
    has('clients') ? listClients(database, context) : [],
  ]);
  const signals = (pulse?.signals ?? [])
    .filter((signal) => signal.personalState === 'open')
    .sort((a, b) => Number(b.severity === 'attention') - Number(a.severity === 'attention'))
    .slice(0, TOP_SIGNALS);

  const selected =
    !hasQueue || query.selected === undefined ? null : idSchema.safeParse(query.selected);
  if (selected && !selected.success) notFound();
  const visible = view === 'assigned' ? mine?.work : view === 'attention' ? mine?.attention : [];
  // A preview may name only a row in the current queue; the detail service repeats native Work ACLs.
  if (selected && !visible?.some((item) => item.id === selected.data)) notFound();
  const detail = selected
    ? await orNotFound(getWorkDetail(database, context, selected.data))
    : null;

  const draw = (block: PageBlock, index: number): ReactNode => {
    switch (block.kind) {
      case 'assistant':
        return <AssistantHome organizationId={organizationId} />;
      case 'work':
        return (
          mine && (
            <WorkQueue
              t={t}
              base={base}
              path={path}
              view={view}
              now={now}
              mine={mine}
              pending={pending}
              detail={detail}
              membershipId={context.membershipId}
              personName={actor.name}
              isShort={view === 'assigned' && !detail && index < blocks.length - 1}
            />
          )
        );
      case 'news':
        return (
          news && (
            <HomeNews
              t={t}
              base={base}
              news={news}
              // Side by side, as on the standard Home, the two are one section.
              signals={blocks[index + 1]?.kind === 'pulse' ? signals : []}
            />
          )
        );
      case 'pulse':
        return blocks[index - 1]?.kind === 'news' ? null : (
          <Section
            t={t}
            id="pulse"
            title={t('Across the company')}
            more={{ href: `${base}/pulse`, words: t('Open Company Pulse') }}
            isEmpty={signals.length === 0}
          >
            <ul className="queue-list">
              <SignalRows t={t} base={base} signals={signals} />
            </ul>
          </Section>
        );
      case 'decisions':
        return (
          <Section
            t={t}
            id="decisions"
            title={t('Your decisions')}
            more={{ href: `${base}/approvals` }}
            isEmpty={pending.length === 0}
          >
            <DecisionRows t={t} base={base} items={pending} />
          </Section>
        );
      case 'clients':
        return (
          <Section
            t={t}
            id="clients"
            title={t('Recent clients')}
            more={{ href: `${base}/clients` }}
            isEmpty={clients.length === 0}
          >
            <ul className="queue-list">
              {[...clients]
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                .slice(0, CLIENTS_SHOWN)
                .map((client) => (
                  <Row
                    key={client.id}
                    href={`${base}/clients/${client.id}`}
                    title={client.displayName}
                    meta={formatDateTime(client.createdAt, t.language)}
                  />
                ))}
            </ul>
          </Section>
        );
      case 'start':
        return (
          <section aria-labelledby="start-heading" className="grid gap-3">
            <h2 id="start-heading" className="m-0 wrap-anywhere">
              {t('Welcome, {name}', { name: actor.name.split(' ')[0] || actor.name })}
            </h2>
            {page.isMine && (
              <p className="m-0">
                {t('Start with any of these. To take this off your page, press Customize.')}
              </p>
            )}
            <FirstSteps
              steps={firstSteps(t, { base, role: context.role, hidden: hiddenAreas() })}
            />
          </section>
        );
      case 'shortcuts': {
        const places = placesFor(t, { base, role: context.role, hidden: hiddenAreas() }).filter(
          ({ place }) => block.places.includes(place),
        );
        if (places.length === 0) return <NotAvailable t={t} />;
        return (
          <ul
            className="m-0 flex list-none flex-wrap gap-2 p-0"
            aria-label={t(BLOCK_NAME.shortcuts)}
          >
            {places.map(({ place, label, icon }) => (
              <li key={place}>
                <Button
                  asChild
                  variant="outline"
                  className="h-auto min-h-11 px-3 whitespace-normal"
                >
                  <Link href={`${base}/${place}`}>
                    <NavigationIcon name={icon} />
                    {label}
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        );
      }
      case 'records':
        return (
          <Records t={t} organizationId={organizationId} typeId={block.typeId} id={block.id} />
        );
      case 'note':
        return (
          <Note
            t={t}
            organizationId={organizationId}
            page={pageRef}
            block={block}
            canEdit={page.isMine}
          />
        );
    }
  };
  // The queue and what is new carry their own distances, as they always have.
  const isStandard = (kind: PageBlock['kind']) =>
    kind === 'assistant' || kind === 'work' || kind === 'news';
  return blocks.map((block, index) => {
    const drawn = draw(block, index);
    if (isStandard(block.kind) || drawn === null)
      return <Fragment key={block.id}>{drawn}</Fragment>;
    return (
      <div key={block.id} id={`block-${block.id}`} className="gap-above-large scroll-mt-20">
        {drawn}
      </div>
    );
  });
}

async function Records({
  t,
  organizationId,
  typeId,
  id,
}: {
  t: Text;
  organizationId: string;
  typeId: string;
  id: string;
}) {
  const { context, database } = await requireTenant(organizationId);
  const found = await Promise.all([
    getObjectType(database, context, typeId),
    listObjectRecords(database, context, { typeId, limit: RECORDS_SHOWN }),
  ]).catch((error: unknown) => {
    if (error instanceof AppError) return null;
    throw error;
  });
  if (!found) return <NotAvailable t={t} />;
  const [type, { items }] = found;
  const base = `/o/${organizationId}/objects`;
  return (
    <Section
      t={t}
      id={`records-${id}`}
      title={type.displayName}
      more={{ href: `${base}/types/${type.id}` }}
      isEmpty={items.length === 0}
    >
      <ul className="queue-list">
        {items.map((record) => (
          <Row
            key={record.id}
            href={`${base}/records/${record.id}`}
            title={record.displayName}
            meta={formatDateTime(record.updatedAt, t.language)}
          />
        ))}
      </ul>
    </Section>
  );
}
