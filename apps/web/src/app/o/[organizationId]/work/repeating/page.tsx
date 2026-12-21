import Link from 'next/link';
import { listWorkSchedules } from '@ensemus/application';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  Empty,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { describeRule } from '@/lib/schedule-words';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Repeating work');

export default async function RepeatingWorkPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const { items, isCut } = await listWorkSchedules(database, context);
  const base = `/o/${organizationId}/work`;
  return (
    <>
      <BackLink href={base}>{t('Work')}</BackLink>
      <PageHead
        title={t('Repeating work')}
        description={t('Work that Ensemus creates again and again, at times someone chose.')}
        actions={<ActionLink href={`${base}/repeating/new`}>{t('New repeating work')}</ActionLink>}
      />
      {items.length === 0 ? (
        <Empty
          title={t('Nothing repeats yet')}
          action={
            <ActionLink href={`${base}/repeating/new`} variant="secondary">
              {t('Set up repeating work')}
            </ActionLink>
          }
        >
          {t('Set up work that comes round, such as a weekly report, and it appears on time.')}
        </Empty>
      ) : (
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
                {t('Repeats')}
              </TableHead>
              <TableHead role="columnheader" scope="col">
                {t('Next')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody role="rowgroup">
            {items.map((item) => (
              <TableRow key={item.id} role="row">
                <TableCell role="cell" className="whitespace-normal wrap-anywhere">
                  <Link className="work-title-link" href={`${base}/repeating/${item.id}`}>
                    {item.title}
                  </Link>
                  <div className="work-row-meta">
                    <small>
                      {item.isMine ? t('Yours') : t('For {name}', { name: item.personName })}
                    </small>
                    {item.classification !== 'internal' && (
                      <span>
                        <span className="visually-hidden">{t('Who can see this:')} </span>
                        <ClassificationBadge value={item.classification} t={t} />
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell role="cell">
                  <StatusBadge status={item.status} t={t} />
                </TableCell>
                <TableCell role="cell" className="whitespace-normal">
                  {describeRule(item.rule, t)}
                </TableCell>
                <TableCell role="cell" className="whitespace-normal">
                  {item.status === 'active' ? (
                    <>
                      <span className="due-word">{t('Next')} </span>
                      {formatDateTime(item.nextDueAt, t.language)}
                    </>
                  ) : (
                    <small>{t('None')}</small>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {isCut && (
        <p className="muted">{t('Only the first {count} are shown.', { count: items.length })}</p>
      )}
    </>
  );
}
