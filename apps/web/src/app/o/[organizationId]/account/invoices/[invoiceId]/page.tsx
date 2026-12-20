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
import { getText, titled } from '@/server/language';
import { phrase, phrases } from '@/lib/text';
export const generateMetadata = titled('Invoice');
const kinds: Record<string, string> = phrases({
  platform_fee: 'Platform subscription',
  usage: 'Prepaid usage statement',
  top_up: 'Approved top-up',
  tax: 'Tax',
  rounding: 'Currency rounding',
});
// What was counted. English shows the name on record, the other languages say it in words.
const meters: Record<string, string> = {
  model_input_tokens: phrase('model_input_tokens'),
  model_output_tokens: phrase('model_output_tokens'),
};
const statuses: Record<string, string> = phrases({
  open: 'Awaiting payment',
  void: 'Void',
  paid: 'Paid',
});
export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; invoiceId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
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
      <BackLink href={base}>{t('All invoices')}</BackLink>
      <PageHead
        title={
          invoice.invoiceNumber === null
            ? t('Draft invoice')
            : t('Invoice {number}', { number: invoice.invoiceNumber })
        }
        description={
          invoice.kind === 'top_up'
            ? t('A top-up of AI model use that you ordered.')
            : t('Your plan’s terms and what was used in this period.')
        }
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      {invoice.status === 'draft' ? (
        <p className="notice">
          {t(
            'This invoice is a draft. Tax and its final payable total are still being checked. Nothing has been charged.',
          )}
        </p>
      ) : (
        <p className="notice">
          {t('Status: {status}.', { status: t(statuses[invoice.status] ?? 'Uncollectible') })}{' '}
          {invoice.paidAt &&
            t.parts('Paid {when}.', { when: formatDateTime(invoice.paidAt, t.language) })}
        </p>
      )}
      <dl className="facts">
        <dt>{t('Issued')}</dt>
        <dd>{invoice.issuedAt ? formatDateTime(invoice.issuedAt, t.language) : t('Not issued')}</dd>
        <dt>{t('Due', undefined, 'invoice')}</dt>
        <dd>{invoice.dueAt ? formatDateTime(invoice.dueAt, t.language) : t('Not issued')}</dd>
        {invoice.source.startsAt && invoice.source.endsAt && (
          <>
            <dt>{t('Service period')}</dt>
            <dd>
              {formatDateTime(invoice.source.startsAt, t.language)} –{' '}
              {formatDateTime(invoice.source.endsAt, t.language)}
            </dd>
          </>
        )}
      </dl>
      <div className="table-wrap">
        <Table>
          <TableCaption>
            {t('Every invoice line in {currency}', { currency: invoice.currency })}
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{t('Description', undefined, 'invoice')}</TableHead>
              <TableHead scope="col">{t('Quantity')}</TableHead>
              <TableHead scope="col">{t('Amount')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoice.lines.map((line) => (
              <TableRow key={line.lineNo}>
                <TableHead scope="row">
                  {t(kinds[line.kind] ?? 'Other charge')}
                  {line.meter && <p className="muted">{t(meters[line.meter] ?? line.meter)}</p>}
                </TableHead>
                <TableCell>
                  {line.quantity === null
                    ? '—'
                    : line.unit === 'token'
                      ? t.count(Number(line.quantity), '{quantity} token', '{quantity} token', {
                          quantity: line.quantity.toString(),
                        })
                      : `${line.quantity.toString()} ${line.unit ?? ''}`}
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
        <dt>{t('Subtotal including rounding')}</dt>
        <dd>
          <BillingMoney amount={invoice.subtotalMicros} currency={invoice.currency} />
        </dd>
        <dt>{t('Tax')}</dt>
        <dd>
          <BillingMoney amount={invoice.taxMicros} currency={invoice.currency} />
        </dd>
        <dt>{invoice.status === 'draft' ? t('Draft total') : t('Total')}</dt>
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
          {t.parts(
            'Prepaid usage is informational and is not charged again here. This statement reflects entries recorded when the invoice was drafted. Late entries and corrections appear in {link}.',
            {
              link: (
                <Link href={`/o/${organizationId}/account/credits`}>{t('credit activity')}</Link>
              ),
            },
          )}
        </p>
      )}
      {invoice.status !== 'draft' && (
        <InvoicePayment
          t={t}
          base={`${base}/${invoice.id}`}
          supportHref={`/o/${organizationId}/account/support`}
          organizationId={organizationId}
          options={options}
          payments={payments}
          manageable={can(context.role, 'billing.manage')}
        />
      )}
      <details>
        <summary>{t('Pricing record')}</summary>
        <dl className="facts">
          <dt>{t('Plan version')}</dt>
          <dd>{invoice.source.planVersionId ?? t('Not applicable')}</dd>
          <dt>{t('Rate card')}</dt>
          <dd>{invoice.source.rateCardId ?? t('No inference billed by Ensemus')}</dd>
          <dt>{t('Billing period')}</dt>
          <dd>{invoice.source.billingPeriodId ?? t('Explicit top-up order')}</dd>
        </dl>
      </details>
    </div>
  );
}
