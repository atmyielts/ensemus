import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { listInvoices } from '@ensemus/application/saas/invoices';
import { AppError } from '@ensemus/application';
import Link from 'next/link';
import { BillingMoney } from '@/components/billing-money';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';
export const generateMetadata = titled('Invoices');
const statusWords: Record<string, string> = phrases({
  draft: 'Draft',
  open: 'Awaiting payment',
  paid: 'Paid',
  void: 'Void',
  uncollectible: 'Uncollectible',
});
export default async function InvoicesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { cursor } = await searchParams;
  const { database, context } = await requireAccountTenant(organizationId);
  let page: Awaited<ReturnType<typeof listInvoices>>;
  try {
    page = await orNotFound(listInvoices(database, context, cursor ? { after: cursor } : {}));
  } catch (error) {
    if (!(error instanceof AppError) || error.code !== 'INVALID_INPUT') throw error;
    return (
      <div className="stack">
        <PageHead title={t('Invoices')} />
        <ErrorNotice code="INVALID_INPUT" t={t} />
        <Link href={`/o/${organizationId}/account/invoices`}>{t('Latest invoices')}</Link>
      </div>
    );
  }
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account/billing`}>{t('Billing')}</BackLink>
      <PageHead
        title={t('Invoices')}
        description={t('Bills for your plan and for any top-ups you ordered.')}
      />
      {page.items.length === 0 ? (
        <Empty title={t('No invoices yet')}>
          {t('No invoices have been created. Bills for your plan and top-ups appear here.')}
        </Empty>
      ) : (
        <div className="table-wrap row-titled">
          <Table>
            <TableCaption>{t('Invoices, most recent first')}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{t('Invoice')}</TableHead>
                <TableHead scope="col">{t('Status')}</TableHead>
                <TableHead scope="col">{t('Total')}</TableHead>
                <TableHead scope="col">{t('Due', undefined, 'invoice')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {page.items.map((row) => (
                <TableRow key={row.id}>
                  <TableHead scope="row">
                    <Link href={`/o/${organizationId}/account/invoices/${row.id}`}>
                      {row.invoiceNumber === null
                        ? t('Draft invoice')
                        : t('Invoice {number}', { number: row.invoiceNumber })}
                    </Link>
                    <p className="muted">
                      {row.kind === 'top_up' ? t('Top-up') : t('Subscription')}
                    </p>
                  </TableHead>
                  <TableCell>{t(statusWords[row.status] ?? row.status)}</TableCell>
                  <TableCell>
                    <BillingMoney amount={row.totalMicros} currency={row.currency} />
                    {row.status === 'draft' && <p className="muted">{t('Before final tax')}</p>}
                  </TableCell>
                  <TableCell>
                    {row.dueAt ? formatDateTime(row.dueAt, t.language) : t('Not issued')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {page.nextCursor && (
        <Link
          href={`/o/${organizationId}/account/invoices?cursor=${encodeURIComponent(page.nextCursor)}`}
        >
          {t('Older invoices')}
        </Link>
      )}
    </div>
  );
}
