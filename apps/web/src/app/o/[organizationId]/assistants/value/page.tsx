import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { getAssistantValueReport } from '@ensemus/application/ai-value-report';
import { can } from '@ensemus/domain/policy';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';
import { formatMicros } from '../../work/[workUnitId]/run/run-view';

export const metadata: Metadata = { title: 'What assistants did | Ensemus' };

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const monthOf = (date: Date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
const shift = (month: string, by: number) => {
  const [year, index] = month.split('-').map(Number) as [number, number];
  return monthOf(new Date(Date.UTC(year, index - 1 + by, 1)));
};
const monthWords = (month: string) => {
  const [year, index] = month.split('-').map(Number) as [number, number];
  return new Date(Date.UTC(year, index - 1, 1)).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export default async function AssistantValuePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ month?: string; error?: string }>;
}) {
  const { organizationId } = await params;
  const { month: asked, error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'agent.publish')) notFound();
  const current = monthOf(new Date());
  const month = asked === undefined ? current : asked;
  if (!MONTH.test(month)) notFound();
  const rows = await orNotFound(getAssistantValueReport(database, context, month));
  const base = `/o/${organizationId}`;
  const total = rows.reduce(
    (sum, row) => ({
      runs: sum.runs + row.runs,
      finished: sum.finished + row.finished,
      cost: sum.cost + row.costMicros,
      turnedDown: sum.turnedDown + row.approvalsTurnedDown,
    }),
    { runs: 0, finished: 0, cost: 0, turnedDown: 0 },
  );

  return (
    <>
      <BackLink href={`${base}/assistants`}>Back to assistants</BackLink>
      <PageHead
        title="What assistants did"
        description={`Runs started in ${monthWords(month)} (UTC), on work you can see. Facts from the records: how each run ended, what it cost and what people turned down. It does not score anyone or say why.`}
      />
      <ErrorNotice code={error} />
      <p className="row link-line">
        <Link href={`${base}/assistants/value?month=${shift(month, -1)}`}>Month before</Link>
        {month < current && (
          <Link href={`${base}/assistants/value?month=${shift(month, 1)}`}>Month after</Link>
        )}
      </p>
      <div className="stack">
        {rows.length === 0 ? (
          <Empty title="No runs this month">
            No assistant started a run on work you can see in {monthWords(month)}.
          </Empty>
        ) : (
          <>
            <Card asChild>
              <section className="card" aria-labelledby="value-total-heading">
                <h2 id="value-total-heading">In total</h2>
                <dl className="facts">
                  <div>
                    <dt>Runs</dt>
                    <dd>{total.runs}</dd>
                  </div>
                  <div>
                    <dt>Finished with an answer that passed its checks</dt>
                    <dd>{total.finished}</dd>
                  </div>
                  <div>
                    <dt>Recorded cost</dt>
                    <dd>{formatMicros(total.cost)}</dd>
                  </div>
                  <div>
                    <dt>Requests people turned down</dt>
                    <dd>{total.turnedDown}</dd>
                  </div>
                </dl>
                <p className="muted">
                  A recorded cost can be an estimate, not a bill. Your model provider’s own figure
                  may differ.
                </p>
              </section>
            </Card>
            <Card asChild>
              <section className="card" aria-labelledby="value-each-heading">
                <h2 id="value-each-heading">Each assistant</h2>
                <div className="table-wrap">
                  <Table>
                    <TableCaption>Runs started in {monthWords(month)}, busiest first</TableCaption>
                    <TableHeader>
                      <TableRow>
                        <TableHead scope="col">Assistant</TableHead>
                        <TableHead scope="col">Runs</TableHead>
                        <TableHead scope="col">Finished</TableHead>
                        <TableHead scope="col">Not confirmed</TableHead>
                        <TableHead scope="col">Stopped by a person</TableHead>
                        <TableHead scope="col">Ended otherwise</TableHead>
                        <TableHead scope="col">Still going</TableHead>
                        <TableHead scope="col">Approvals asked</TableHead>
                        <TableHead scope="col">Turned down</TableHead>
                        <TableHead scope="col">Work since completed</TableHead>
                        <TableHead scope="col">Recorded cost</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((row) => (
                        <TableRow key={row.definitionId}>
                          <TableCell>
                            <Link href={`${base}/assistants/value/${row.definitionId}`}>
                              {row.assistantName}
                            </Link>
                          </TableCell>
                          <TableCell>{row.runs}</TableCell>
                          <TableCell>{row.finished}</TableCell>
                          <TableCell>{row.unconfirmed}</TableCell>
                          <TableCell>{row.stoppedByPerson}</TableCell>
                          <TableCell>{row.endedOtherwise}</TableCell>
                          <TableCell>{row.stillGoing}</TableCell>
                          <TableCell>{row.approvalsAsked}</TableCell>
                          <TableCell>{row.approvalsTurnedDown}</TableCell>
                          <TableCell>{row.workCompleted}</TableCell>
                          <TableCell>{formatMicros(row.costMicros)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <p className="muted">
                  “Not confirmed” means the run ended with an answer its checks could not confirm.
                  “Ended otherwise” covers failures, running out of budget or time, and refusals by
                  a rule. “Work since completed” counts runs whose piece of work a person has since
                  marked complete; it does not mean the assistant did all of it. Open an assistant
                  to see its track record over the last 90 days.
                </p>
              </section>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
