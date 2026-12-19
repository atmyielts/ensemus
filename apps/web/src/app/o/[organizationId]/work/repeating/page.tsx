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
import { requireTenant } from '@/server/tenant';

export const metadata = { title: 'Repeating work | Ensemus' };

export default async function RepeatingWorkPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const { items, isCut } = await listWorkSchedules(database, context);
  const base = `/o/${organizationId}/work`;
  return (
    <>
      <BackLink href={base}>Work</BackLink>
      <PageHead
        title="Repeating work"
        description="Work that Ensemus creates again and again, at times someone chose."
        actions={<ActionLink href={`${base}/repeating/new`}>New repeating work</ActionLink>}
      />
      {items.length === 0 ? (
        <Empty title="Nothing repeats yet">
          Set up work that comes round, such as a weekly report, and it appears on time.
        </Empty>
      ) : (
        // The explicit roles preserve table semantics when small screens stack the rows.
        <Table className="work-table [&_td]:p-[var(--work-cell-padding)]" role="table">
          <TableHeader role="rowgroup">
            <TableRow role="row">
              <TableHead role="columnheader" scope="col">
                Work
              </TableHead>
              <TableHead role="columnheader" scope="col">
                Status
              </TableHead>
              <TableHead role="columnheader" scope="col">
                Repeats
              </TableHead>
              <TableHead role="columnheader" scope="col">
                Next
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
                    <small>{item.isMine ? 'Yours' : `For ${item.personName}`}</small>
                    {item.classification !== 'internal' && (
                      <span>
                        <span className="visually-hidden">Who can see this: </span>
                        <ClassificationBadge value={item.classification} />
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell role="cell">
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell role="cell" className="whitespace-normal">
                  {describeRule(item.rule)}
                </TableCell>
                <TableCell role="cell" className="whitespace-normal">
                  {item.status === 'active' ? (
                    <>
                      <span className="due-word">Next </span>
                      {formatDateTime(item.nextDueAt)}
                    </>
                  ) : (
                    <small>None</small>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {isCut && <p className="muted">Only the first {items.length} are shown.</p>}
    </>
  );
}
