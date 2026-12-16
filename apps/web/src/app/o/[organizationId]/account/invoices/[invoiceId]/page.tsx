import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { getInvoice } from '@ensemus/application/saas/invoices';
import { getCheckoutOptions } from '@ensemus/application/saas/checkout';
import { listInvoicePayments } from '@ensemus/application/saas/payments';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { BillingMoney } from '@/components/billing-money';
import { InvoicePayment } from '@/components/invoice-payment';
import { BackLink, ErrorNotice, PageHead, formatDateTime } from '@/components/ui';
import { checkoutSettings } from '@/server/checkout-settings';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
export const metadata = { title: 'Invoice | Ensemus' };
const kinds: Record<string, string> = {
  platform_fee: 'Platform subscription',
  usage: 'Prepaid usage statement',
  top_up: 'Approved top-up',
  tax: 'Tax',
  rounding: 'Currency rounding',
};
export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; invoiceId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { organizationId, invoiceId } = await params;
  const { database, context } = await requireAccountTenant(organizationId);
  const [invoice, options, payments] = await Promise.all([
    orNotFound(getInvoice(database, context, invoiceId)),
    orNotFound(getCheckoutOptions(database, context, { invoiceId }, checkoutSettings())),
    orNotFound(listInvoicePayments(database, context, { invoiceId })),
  ]);
  const base = `/o/${organizationId}/account/invoices`;
  return (
    <div className="stack">
      <BackLink href={base}>All invoices</BackLink>
      <PageHead
        title={
          invoice.invoiceNumber === null ? 'Draft invoice' : `Invoice ${invoice.invoiceNumber}`
        }
        description={
          invoice.kind === 'top_up'
            ? 'A top-up of AI model use that you ordered.'
            : 'Your plan’s terms and what was used in this period.'
        }
      />
      <ErrorNotice code={(await searchParams).error} />
      {invoice.status === 'draft' ? (
        <p className="notice">
          This invoice is a draft. Tax and its final payable total are still being checked. Nothing
          has been charged.
        </p>
      ) : (
        <p className="notice">
          Status:{' '}
          {invoice.status === 'open'
            ? 'Awaiting payment'
            : invoice.status === 'void'
              ? 'Void'
              : invoice.status === 'paid'
                ? 'Paid'
                : 'Uncollectible'}
          . {invoice.paidAt && <>Paid {formatDateTime(invoice.paidAt)}.</>}
        </p>
      )}
      <dl className="facts">
        <dt>Issued</dt>
        <dd>{invoice.issuedAt ? formatDateTime(invoice.issuedAt) : 'Not issued'}</dd>
        <dt>Due</dt>
        <dd>{invoice.dueAt ? formatDateTime(invoice.dueAt) : 'Not issued'}</dd>
        {invoice.source.startsAt && invoice.source.endsAt && (
          <>
            <dt>Service period</dt>
            <dd>
              {formatDateTime(invoice.source.startsAt)} – {formatDateTime(invoice.source.endsAt)}
            </dd>
          </>
        )}
      </dl>
      <div className="table-wrap">
        <Table>
          <TableCaption>Every invoice line in {invoice.currency}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Description</TableHead>
              <TableHead scope="col">Quantity</TableHead>
              <TableHead scope="col">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoice.lines.map((line) => (
              <TableRow key={line.lineNo}>
                <TableHead scope="row">
                  {kinds[line.kind] ?? 'Other charge'}
                  {line.meter && <p className="muted">{line.meter}</p>}
                </TableHead>
                <TableCell>
                  {line.quantity === null ? '—' : `${line.quantity.toString()} ${line.unit ?? ''}`}
                </TableCell>
                <TableCell>
                  <BillingMoney amount={line.amountMicros} currency={invoice.currency} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <dl className="facts">
        <dt>Subtotal including rounding</dt>
        <dd>
          <BillingMoney amount={invoice.subtotalMicros} currency={invoice.currency} />
        </dd>
        <dt>Tax</dt>
        <dd>
          <BillingMoney amount={invoice.taxMicros} currency={invoice.currency} />
        </dd>
        <dt>{invoice.status === 'draft' ? 'Draft total' : 'Total'}</dt>
        <dd>
          <strong>
            <BillingMoney
              amount={invoice.totalMicros}
              currency={invoice.currency}
              minorUnitExponent={invoice.minorUnitExponent}
            />
          </strong>
        </dd>
      </dl>
      {invoice.lines.some((line) => line.kind === 'usage') && (
        <p className="muted">
          Prepaid usage is informational and is not charged again here. This statement reflects
          entries recorded when the invoice was drafted. Late entries and corrections appear in{' '}
          <Link href={`/o/${organizationId}/account/credits`}>credit activity</Link>.
        </p>
      )}
      {invoice.status !== 'draft' && (
        <InvoicePayment
          base={`${base}/${invoice.id}`}
          supportHref={`/o/${organizationId}/account/support`}
          organizationId={organizationId}
          options={options}
          payments={payments}
          manageable={can(context.role, 'billing.manage')}
        />
      )}
      <details>
        <summary>Pricing record</summary>
        <dl className="facts">
          <dt>Plan version</dt>
          <dd>{invoice.source.planVersionId ?? 'Not applicable'}</dd>
          <dt>Rate card</dt>
          <dd>{invoice.source.rateCardId ?? 'No inference billed by Ensemus'}</dd>
          <dt>Billing period</dt>
          <dd>{invoice.source.billingPeriodId ?? 'Explicit top-up order'}</dd>
        </dl>
      </details>
    </div>
  );
}
