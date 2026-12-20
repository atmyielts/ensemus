import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { listDirectory, listWorkOverview } from '@ensemus/application';
import { MAX_BULK_WORK } from '@ensemus/application/work-bulk';
import { SubmitButton } from '@/components/submit-button';
import {
  ActionLink,
  BackLink,
  Empty,
  ErrorNotice,
  formatDate,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { messageFor } from '@/lib/messages';
import { bulkWorkHref, readBulkOutcome, savedQueryOf } from '@/lib/saved-view-query';
import { readWorkListAddress, workListHref } from '@/lib/work-list-address';
import { bulkChangeWorkAction } from '@/server/bulk-work-actions';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';

export const generateMetadata = titled('Change several at once');

/**
 * The work list's own filter, with a box beside each piece the reader may change (ADR-045). Each ticked piece
 * is then changed on its own, with the same checks as on its own page.
 */
export default async function BulkWorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const raw = await searchParams;
  const address = { ...readWorkListAddress(raw), view: 'list' as const };
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const outcome = readBulkOutcome(raw);
  const [people, page] = await Promise.all([
    listDirectory(database, context),
    listWorkOverview(database, context, {
      ...(address.status ? { status: address.status } : {}),
      ...(address.owner
        ? { ownerMembershipId: address.owner === 'me' ? context.membershipId : address.owner }
        : {}),
      ...(address.client ? { clientId: address.client } : {}),
      ...(address.project ? { projectId: address.project } : {}),
      ...(address.due ? { due: address.due } : {}),
      ...(address.q ? { text: address.q } : {}),
      sort: address.sort,
      ...(address.cursor ? { cursor: address.cursor } : {}),
      limit: MAX_BULK_WORK,
    }),
  ]);
  const changeable = page.items.filter((work) => work.canChange);
  const active = people.filter((person) => person.status === 'active');

  return (
    <>
      <BackLink href={workListHref(base, address)}>{t('Work')}</BackLink>
      <PageHead
        title={t('Change several at once')}
        description={t(
          'Tick the work to change, then choose one change for all of it. Each piece is changed on its own, with the same checks as on its own page, so anything that can’t be changed is left as it was and counted below.',
        )}
      />
      <ErrorNotice code={typeof raw.error === 'string' ? raw.error : undefined} t={t} />
      {outcome && (
        <p className={outcome.refused ? 'notice' : 'notice good'} role="status">
          {t.count(outcome.changed, 'Changed 1 piece of work.', 'Changed {count} pieces of work.')}
          {outcome.refused > 0 && (
            <>
              {' '}
              {t.count(outcome.refused, '1 was left as it was.', '{count} were left as they were.')}
              {outcome.firstCode && <> {t(messageFor(outcome.firstCode))}</>}
            </>
          )}
        </p>
      )}
      {changeable.length === 0 ? (
        <Empty
          title={t('Nothing here you can change')}
          action={
            <ActionLink href={workListHref(base, address)} variant="secondary">
              {t('Back to the list')}
            </ActionLink>
          }
        >
          {t(
            'None of the work in this filter is yours to change. Change the filter on the work list and come back.',
          )}
        </Empty>
      ) : (
        <form action={bulkChangeWorkAction.bind(null, organizationId)} className="stack">
          <input type="hidden" name="query" value={savedQueryOf(address)} />
          <Table className="work-table [&_td]:p-[var(--work-cell-padding)]" role="table">
            <TableHeader role="rowgroup">
              <TableRow role="row">
                <TableHead role="columnheader" scope="col">
                  <span className="visually-hidden">{t('Change')}</span>
                </TableHead>
                <TableHead role="columnheader" scope="col">
                  {t('Work')}
                </TableHead>
                <TableHead role="columnheader" scope="col">
                  {t('Status')}
                </TableHead>
                <TableHead role="columnheader" scope="col">
                  {t('Due')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody role="rowgroup">
              {changeable.map((work) => (
                <TableRow key={work.id} role="row">
                  <TableCell role="cell">
                    <input
                      type="checkbox"
                      name="item"
                      value={`${work.id}:${work.version}`}
                      id={`bulk-${work.id}`}
                      aria-label={t('Change {title}', { title: work.title })}
                    />
                  </TableCell>
                  <TableCell role="cell" className="whitespace-normal wrap-anywhere">
                    <label htmlFor={`bulk-${work.id}`}>{work.title}</label>
                    <div className="work-row-meta">
                      <small>{work.ownerName ?? t('Owner unknown')}</small>
                    </div>
                  </TableCell>
                  <TableCell role="cell">
                    <StatusBadge status={work.status} t={t} />
                  </TableCell>
                  <TableCell role="cell" className="whitespace-normal">
                    {work.dueAt ? formatDate(work.dueAt, t.language) : <small>{t('None')}</small>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {page.items.length > changeable.length && (
            <p className="muted">
              {t.count(
                page.items.length - changeable.length,
                '1 more in this filter is not yours to change, so it is not listed.',
                '{count} more in this filter are not yours to change, so they are not listed.',
              )}
            </p>
          )}
          <fieldset className="card fields">
            <legend>{t('Change all the ticked work')}</legend>
            <Label className="choice">
              <input type="radio" name="kind" value="owner" required />
              <strong>{t('Give it to')}</strong>
            </Label>
            <Label className="w-64">
              <span className="visually-hidden">{t('New owner')}</span>
              <NativeSelect name="owner" defaultValue="">
                <option value="">{t('Choose someone')}</option>
                {active.map((person) => (
                  <option key={person.membershipId} value={person.membershipId}>
                    {person.membershipId === context.membershipId
                      ? t('{name} (you)', { name: person.name })
                      : person.name}
                  </option>
                ))}
              </NativeSelect>
            </Label>
            <Label className="choice">
              <input type="radio" name="kind" value="due" required />
              <strong>{t('Set the due date')}</strong>
            </Label>
            <div className="flex flex-wrap items-end gap-3">
              <Label className="w-48">
                <span className="visually-hidden">{t('New due date')}</span>
                <Input className="h-10" type="date" name="due" />
              </Label>
              <Label className="choice">
                <input type="checkbox" name="clear" value="yes" />
                {t('Clear it instead')}
              </Label>
            </div>
            <div className="gap-above-small">
              <SubmitButton working={t('Changing')}>{t('Change the ticked work')}</SubmitButton>
            </div>
          </fieldset>
        </form>
      )}
      {page.nextCursor && (
        <p className="gap-above-large">
          <ActionLink
            variant="secondary"
            href={bulkWorkHref(base, address, { cursor: page.nextCursor })}
          >
            {t('Next page')}
          </ActionLink>
        </p>
      )}
    </>
  );
}
