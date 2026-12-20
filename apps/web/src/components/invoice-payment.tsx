import type { CheckoutOptions } from '@ensemus/application/saas/checkout';
import type { listInvoicePayments } from '@ensemus/application/saas/payments';
import { ConfirmForm } from '@/components/confirm-form';
import { ActionLink, Empty, formatDateTime } from '@/components/ui';
import { resolvePaymentAction } from '@/server/payment-actions';
import { invoicePaymentStep } from '@/lib/invoice-payment';
import { ENGLISH, phrases, type Text } from '@/lib/text';

type Payment = Awaited<ReturnType<typeof listInvoicePayments>>[number];

const labels: Record<Payment['status'], string> = phrases({
  ready: 'Waiting to start',
  sending: 'Under way',
  reconciling: 'Being checked with the payment company',
  succeeded: 'Paid',
  failed: 'Didn’t go through',
  unknown: 'Result not known yet',
  cancelled: 'Cancelled',
});

/** How this invoice gets paid, and what has been tried. Every state says what happens next. */
export function InvoicePayment({
  t = ENGLISH,
  base,
  supportHref,
  organizationId,
  options,
  payments,
  manageable,
}: {
  t?: Text;
  base: string;
  supportHref: string;
  organizationId: string;
  options: CheckoutOptions;
  payments: readonly Payment[];
  manageable: boolean;
}) {
  const step = invoicePaymentStep(options, payments, manageable);
  return (
    <section className="stack" aria-labelledby="invoice-payment">
      <h2 id="invoice-payment">{t('Payment')}</h2>
      {step === 'resume' ? (
        <Empty
          title={t('A payment is already under way')}
          action={
            <ActionLink href={`${base}/checkout/${options.current!.sessionId}`}>
              {t('See payment progress')}
            </ActionLink>
          }
        >
          {t(
            'Finish or close that payment before you try another way, so you’re never charged twice.',
          )}
        </Empty>
      ) : step === 'uncertain' ? (
        <p className="notice">
          {t(
            'We couldn’t confirm whether the last payment went through, so nothing more will be charged. Check your bank or card statement, then contact support or confirm below that you were not charged.',
          )}
        </p>
      ) : step === 'processing' ? (
        <p className="notice">
          {t(
            'A payment for this invoice is being processed. Please don’t pay again. This page shows the result once it’s confirmed.',
          )}
        </p>
      ) : step === 'pay' ? (
        <div className="row">
          <ActionLink href={`${base}/checkout`}>{t('Pay this invoice')}</ActionLink>
        </div>
      ) : step === 'ask_administrator' ? (
        <p className="muted">
          {t('An owner or administrator of your organization can pay this online.')}
        </p>
      ) : step === 'by_arrangement' ? (
        <Empty
          title={t('This invoice can’t be paid online')}
          action={<ActionLink href={supportHref}>{t('Ask support how to pay')}</ActionLink>}
        >
          {t(
            'No card or online payment is available for an invoice in {currency} here, and nothing is charged automatically. Support can tell you how to pay it. Once your payment is recorded, this invoice shows as paid.',
            { currency: options.currency },
          )}
        </Empty>
      ) : step === 'closed' ? (
        <p className="notice">
          {t('This invoice is no longer being collected. Contact support if you want to pay it.')}
        </p>
      ) : null}
      {payments.length > 0 && (
        <>
          <h3 id="payment-history">{t('Payments tried for this invoice')}</h3>
          <ul className="list" aria-labelledby="payment-history">
            {payments.map((payment) => (
              <li key={payment.id}>
                <div>
                  <strong>{t(labels[payment.status])}</strong>
                  <p className="muted">{formatDateTime(payment.createdAt, t.language)}</p>
                </div>
                {payment.status === 'unknown' && manageable && (
                  <ConfirmForm
                    action={resolvePaymentAction}
                    summary={t('Confirm you were not charged')}
                    consequence={t(
                      'I have checked with the payment company or our bank, and this payment did not take any money. This closes it, so the invoice can be paid another way.',
                    )}
                    confirmLabel={t('Confirm no charge')}
                    fields={
                      <>
                        <input type="hidden" name="organizationId" value={organizationId} />
                        <input type="hidden" name="invoiceId" value={options.invoiceId} />
                        <input type="hidden" name="paymentId" value={payment.id} />
                        <input type="hidden" name="expectedVersion" value={payment.version} />
                      </>
                    }
                  />
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
