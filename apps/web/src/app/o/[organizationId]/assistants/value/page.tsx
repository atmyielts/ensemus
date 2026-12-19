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
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import type { Language } from '@/lib/i18n';
import { monthText } from '@/lib/moment-words';
import { orNotFound, requireTenant } from '@/server/tenant';
import { formatMicros } from '../../work/[workUnitId]/run/run-view';

export const generateMetadata = titled('What assistants did');

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const monthOf = (date: Date) =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
const shift = (month: string, by: number) => {
  const [year, index] = month.split('-').map(Number) as [number, number];
  return monthOf(new Date(Date.UTC(year, index - 1 + by, 1)));
};
const monthWords = (month: string, language: Language) => {
  const [year, index] = month.split('-').map(Number) as [number, number];
  return monthText(new Date(Date.UTC(year, index - 1, 1)), language);
};

export default async function AssistantValuePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ month?: string; error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { month: asked, error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'agent.publish')) notFound();
  const current = monthOf(new Date());
  const month = asked === undefined ? current : asked;
  if (!MONTH.test(month)) notFound();
  const rows = await orNotFound(getAssistantValueReport(database, context, month));
  const base = `/o/${organizationId}`;
  const inMonth = { month: monthWords(month, t.language) };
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
      <BackLink href={`${base}/assistants`}>{t('Back to assistants')}</BackLink>
      <PageHead
        title={t('What assistants did')}
        description={t(
          'Runs started in {month} (UTC), on work you can see. Facts from the records: how each run ended, what it cost and what people turned down. It does not score anyone or say why.',
          inMonth,
        )}
      />
      <ErrorNotice code={error} t={t} />
      <p className="row link-line">
        <Link href={`${base}/assistants/value?month=${shift(month, -1)}`}>{t('Month before')}</Link>
        {month < current && (
          <Link href={`${base}/assistants/value?month=${shift(month, 1)}`}>{t('Month after')}</Link>
        )}
      </p>
      <div className="stack">
        {rows.length === 0 ? (
          <Empty title={t('No runs this month')}>
            {t('No assistant started a run on work you can see in {month}.', inMonth)}
          </Empty>
        ) : (
          <>
            <Card asChild>
              <section className="card" aria-labelledby="value-total-heading">
                <h2 id="value-total-heading">{t('In total')}</h2>
                <dl className="facts">
                  <div>
                    <dt>{t('Runs')}</dt>
                    <dd>{total.runs}</dd>
                  </div>
                  <div>
                    <dt>{t('Finished with an answer that passed its checks')}</dt>
                    <dd>{total.finished}</dd>
                  </div>
                  <div>
                    <dt>{t('Recorded cost')}</dt>
                    <dd>{formatMicros(total.cost)}</dd>
                  </div>
                  <div>
                    <dt>{t('Requests people turned down')}</dt>
                    <dd>{total.turnedDown}</dd>
                  </div>
                </dl>
                <p className="muted">
                  {t(
                    'A recorded cost can be an estimate, not a bill. Your model provider’s own figure may differ.',
                  )}
                </p>
              </section>
            </Card>
            <Card asChild>
              <section className="card" aria-labelledby="value-each-heading">
                <h2 id="value-each-heading">{t('Each assistant')}</h2>
                <div className="table-wrap">
                  <Table>
                    <TableCaption>
                      {t('Runs started in {month}, busiest first', inMonth)}
                    </TableCaption>
                    <TableHeader>
                      <TableRow>
                        <TableHead scope="col">{t('Assistant')}</TableHead>
                        <TableHead scope="col">{t('Runs')}</TableHead>
                        <TableHead scope="col">{t('Finished')}</TableHead>
                        <TableHead scope="col">{t('Not confirmed')}</TableHead>
                        <TableHead scope="col">{t('Stopped by a person')}</TableHead>
                        <TableHead scope="col">{t('Ended otherwise')}</TableHead>
                        <TableHead scope="col">{t('Still going')}</TableHead>
                        <TableHead scope="col">{t('Approvals asked')}</TableHead>
                        <TableHead scope="col">{t('Turned down')}</TableHead>
                        <TableHead scope="col">{t('Work since completed')}</TableHead>
                        <TableHead scope="col">{t('Recorded cost')}</TableHead>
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
                  {t(
                    '“Not confirmed” means the run ended with an answer its checks could not confirm. “Ended otherwise” covers failures, running out of budget or time, and refusals by a rule. “Work since completed” counts runs whose piece of work a person has since marked complete; it does not mean the assistant did all of it. Open an assistant to see its track record over the last 90 days.',
                  )}
                </p>
              </section>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
