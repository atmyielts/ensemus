import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import {
  AppError,
  getWorkBoard,
  listClients,
  listDirectory,
  listProjects,
  listWorkDueBetween,
  listWorkOverview,
} from '@ensemus/application';
import type { CompletionCriterion, WorkState } from '@ensemus/domain/work-unit';
import Link from 'next/link';
import {
  ActionLink,
  ClassificationBadge,
  Empty,
  ErrorNotice,
  formatDate,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { PersonLink } from '@/components/relationship-parts';
import { WorkBoard } from '@/components/work/board';
import { MyTasks } from '@/components/work/my-tasks';
import { WorkCalendar } from '@/components/work/calendar';
import { WorkFilters, WorkViewTabs } from '@/components/work/filters';
import { SavedViews } from '@/components/work/saved-views';
import { listMySavedViews } from '@ensemus/application/saved-views';
import {
  calendarMonth,
  isFiltered,
  isOwn,
  readWorkListAddress,
  workListHref,
} from '@/lib/work-list-address';
import { evidenceSummary } from '@/lib/work-view';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { type Text } from '@/lib/text';

export const generateMetadata = titled('Work');

type Overview = Awaited<ReturnType<typeof listWorkOverview>>;

/** The list, board and calendar are one filtered read of what this person can see, shown three ways. */
export default async function WorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const raw = await searchParams;
  const address = readWorkListAddress(raw);
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const now = new Date();
  const filter = {
    ...(address.status ? { status: address.status } : {}),
    ...(address.owner
      ? { ownerMembershipId: address.owner === 'me' ? context.membershipId : address.owner }
      : {}),
    ...(address.client ? { clientId: address.client } : {}),
    ...(address.project ? { projectId: address.project } : {}),
    ...(address.due ? { due: address.due } : {}),
    ...(address.q ? { text: address.q } : {}),
  };

  // A page reached through a broken link starts again from the top, and says so.
  let notice = typeof raw.error === 'string' ? raw.error : undefined;
  const listed = async (): Promise<Overview> => {
    const query = { ...filter, sort: address.sort };
    return listWorkOverview(database, context, {
      ...query,
      ...(address.cursor ? { cursor: address.cursor } : {}),
    }).catch((failure: unknown) => {
      if (!(failure instanceof AppError) || failure.code !== 'INVALID_INPUT') throw failure;
      notice = 'INVALID_INPUT';
      return listWorkOverview(database, context, query);
    });
  };
  const month = calendarMonth(address.month, now);
  const own = isOwn(address);
  // The two sides of one person's tasks: what is on them, and what they asked of others.
  const mine = { ownerMembershipId: context.membershipId };
  const side = address.view === 'given' ? { givenBy: context.membershipId } : mine;
  const [people, clients, projects, page, columns, due, views, tasks, done] = await Promise.all([
    listDirectory(database, context),
    listClients(database, context),
    listProjects(database, context),
    address.view === 'list' ? listed() : null,
    address.view === 'board' ? getWorkBoard(database, context, filter, now) : null,
    address.view === 'calendar'
      ? listWorkDueBetween(database, context, { from: month.from, to: month.to, filter }, now)
      : null,
    listMySavedViews(database, context),
    own ? listWorkOverview(database, context, { ...side, open: true, sort: 'due' }) : null,
    own ? listWorkOverview(database, context, { ...side, status: 'completed' }) : null,
  ]);
  // An archived project is offered by no picker, and a link to its work still says which one it is.
  const shown =
    address.project && !projects.some((item) => item.id === address.project)
      ? (await listProjects(database, context, { archived: 'include' })).find(
          (item) => item.id === address.project,
        )
      : projects.find((item) => item.id === address.project);
  const projectName = shown?.name;
  const offered = shown && !projects.includes(shown) ? [...projects, shown] : projects;
  const nothing = page
    ? page.items.length === 0
    : columns
      ? columns.every((column) => column.total === 0)
      : false;
  // With no work here at all, views and filters only get in the way of the first step. The calendar can
  // be empty for one month only, so it always keeps them.
  const bare = nothing && !isFiltered(address) && !address.cursor;

  return (
    <>
      <PageHead
        title={t('Work')}
        description={t('What is on you, and what you asked others to do.')}
        tab={
          address.view === 'mine'
            ? `${base}/work`
            : `${base}/work?view=${address.view === 'given' ? 'given' : 'list'}`
        }
        actions={<ActionLink href={`${base}/work/new`}>{t('New work')}</ActionLink>}
      />
      <ErrorNotice code={notice} t={t} />
      {raw.saved === '1' && (
        <p className="notice good" role="status">
          {t('Saved. It is in your saved filters below the list.')}
        </p>
      )}
      {address.project && (
        <p className="notice">
          {projectName
            ? t.parts('Showing work in {project}. {open} or {all}', {
                project: projectName,
                open: (
                  <Link href={`${base}/projects/${address.project}`}>{t('Open the project')}</Link>
                ),
                all: <Link href={`${base}/work?view=list`}>{t('show all work')}</Link>,
              })
            : t.parts('Showing work in this project. {all}', {
                all: <Link href={`${base}/work?view=list`}>{t('Show all work')}</Link>,
              })}
        </p>
      )}
      {!bare && !own && (
        <>
          <WorkViewTabs t={t} base={base} address={address} />
          <WorkFilters
            t={t}
            base={base}
            address={address}
            // Someone who has left can still own work, and that is when finding it matters most.
            people={people
              .filter((person) => person.membershipId !== context.membershipId)
              .map((person) => ({
                id: person.membershipId,
                name:
                  person.status === 'active'
                    ? person.name
                    : t('{name} (no longer active)', { name: person.name }),
              }))}
            clients={clients.map((client) => ({ id: client.id, name: client.displayName }))}
            projects={offered.map((project) => ({
              id: project.id,
              name: project.clientName ? `${project.name} (${project.clientName})` : project.name,
            }))}
          />
        </>
      )}
      {bare ? (
        <Empty
          title={t('No work yet')}
          action={
            <>
              <ActionLink href={`${base}/work/new`}>{t('New work')}</ActionLink>{' '}
              <ActionLink href={`${base}/compose`} variant="secondary">
                {t('Write it in your own words')}
              </ActionLink>
            </>
          }
        >
          {t(
            'Add the first thing that needs doing. You can give it to someone and follow it here.',
          )}
        </Empty>
      ) : nothing ? (
        <Empty
          title={t('Nothing matches')}
          action={
            <ActionLink href={`${base}/work?view=list`} variant="secondary">
              {t('Show all work')}
            </ActionLink>
          }
        >
          {t('No work matches this filter. Change it, or show everything.')}
        </Empty>
      ) : tasks && done ? (
        <MyTasks
          t={t}
          base={base}
          now={now}
          tasks={tasks}
          done={done.items}
          given={address.view === 'given'}
        />
      ) : columns ? (
        <WorkBoard
          t={t}
          organizationId={organizationId}
          columns={columns}
          address={address}
          me={context.membershipId}
          now={now}
        />
      ) : due ? (
        <WorkCalendar
          t={t}
          organizationId={organizationId}
          month={month}
          due={due}
          address={address}
          now={now}
        />
      ) : page ? (
        <WorkTable t={t} base={base} items={page.items} />
      ) : null}
      {page?.nextCursor && (
        <p className="gap-above-large">
          <ActionLink
            variant="secondary"
            href={workListHref(base, address, { cursor: page.nextCursor })}
          >
            {t('Next page')}
          </ActionLink>
        </p>
      )}
      {!bare && !own && (
        <SavedViews
          t={t}
          organizationId={organizationId}
          address={address}
          views={views}
          hasWork={!nothing}
        />
      )}
    </>
  );
}

function WorkTable({ t, base, items }: { t: Text; base: string; items: Overview['items'] }) {
  return (
    // The explicit roles preserve table semantics when small screens stack the rows.
    <Table className="work-table [&_td]:p-[var(--work-cell-padding)]" role="table">
      <TableHeader role="rowgroup">
        <TableRow role="row">
          <TableHead role="columnheader" scope="col">
            {t('Work')}
          </TableHead>
          <TableHead role="columnheader" scope="col">
            {t('Status')}
          </TableHead>
          <TableHead role="columnheader" scope="col">
            {t('Done when')}
          </TableHead>
          <TableHead role="columnheader" scope="col">
            {t('Due')}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody role="rowgroup">
        {items.map((work) => {
          const evidence = evidenceSummary(
            work.status as WorkState,
            work.completionCriteria as CompletionCriterion[],
            work.evidence,
            t,
          );
          return (
            <TableRow key={work.id} role="row">
              <TableCell role="cell" className="whitespace-normal wrap-anywhere">
                <Link className="work-title-link" href={`${base}/work/${work.id}`}>
                  {work.title}
                </Link>
                <div className="work-row-meta">
                  <small>
                    <span className="visually-hidden">{t('Owner:')} </span>
                    <PersonLink
                      base={base}
                      membershipId={work.ownerMembershipId}
                      name={work.ownerName}
                      fallback={t('Owner unknown')}
                      className="-my-1 inline-block py-1"
                    />
                  </small>
                  {work.classification !== 'internal' && (
                    <span>
                      <span className="visually-hidden">{t('Who can see this:')} </span>
                      <ClassificationBadge value={work.classification} t={t} />
                    </span>
                  )}
                </div>
              </TableCell>
              <TableCell role="cell">
                <StatusBadge status={work.status} t={t} />
              </TableCell>
              <TableCell role="cell" className="whitespace-normal">
                <span className="due-word">{t('Done when:')} </span>
                {evidence.tone ? (
                  <span className={`badge ${evidence.tone}`}>{evidence.text}</span>
                ) : (
                  <small>{evidence.text}</small>
                )}
              </TableCell>
              {work.dueAt ? (
                <TableCell role="cell" className="whitespace-normal">
                  <span className="due-word">{t('Due')} </span>
                  {formatDate(work.dueAt, t.language)}
                </TableCell>
              ) : (
                <TableCell role="cell" className="no-date">
                  <small>{t('None')}</small>
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
