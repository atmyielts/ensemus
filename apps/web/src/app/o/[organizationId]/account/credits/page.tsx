import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { randomUUID } from 'node:crypto';
import { getCreditSummary } from '@ensemus/application/saas/credits';
import { listTopUpOffers } from '@ensemus/application/saas/catalog';
import { listTopUps } from '@ensemus/application/saas/top-ups';
import { loadSaasConfig } from '@ensemus/config';
import { quoteHash } from '@ensemus/saas/credits';
import { ConfirmForm } from '@/components/confirm-form';
import { BillingMoney } from '@/components/billing-money';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { creditAmount, creditText } from '@/lib/credits';
import { requestTopUpAction } from '@/server/credit-actions';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';

export const generateMetadata = titled('Credits');
const orderWords: Record<string, string> = phrases({
  requested: 'Invoice being prepared',
  invoiced: 'Waiting for payment',
  paid: 'Paid, credits on their way',
  credited: 'Credits added',
  failed: 'Not completed',
  cancelled: 'Cancelled',
});
const activityWords: Record<string, string> = phrases({
  allocation: 'Included with your plan',
  top_up: 'Top-up',
  consumption: 'AI model use',
  expiry: 'Expired',
  correction: 'Correction',
});
export default async function CreditsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error } = await searchParams;
  const { database, context } = await requireAccountTenant(organizationId);
  const [summary, offers, topUps] = await Promise.all([
    orNotFound(getCreditSummary(database, context)),
    orNotFound(listTopUpOffers(database, context)),
    orNotFound(listTopUps(database, context)),
  ]);
  const enabled = loadSaasConfig().billingEnabled;
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account/billing`}>{t('Billing')}</BackLink>
      <PageHead
        title={t('Credits')}
        description={t(
          'How much AI model use your plan has left, and top-ups you can order when you need more.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      {summary.balanceMicrocredits === null ? (
        <p className="notice">
          {t(
            'Your company has no Ensemus credit balance. You bring your own AI model, so its company bills you for model use directly.',
          )}
        </p>
      ) : (
        <>
          <dl className="facts">
            <dt>{t('Credits left')}</dt>
            <dd>{creditText(summary.balanceMicrocredits, t.language)}</dd>
            <dt>{t('Included each period')}</dt>
            <dd>
              {summary.includedMicrocredits === null
                ? t('No allowance published')
                : creditText(summary.includedMicrocredits, t.language)}
            </dd>
          </dl>
          {summary.balanceMicrocredits <= 0n && (
            <p className="notice" role="status">
              {t(
                'AI model use is paused because your credits have run out. No top-up is ever bought automatically.',
              )}{' '}
              {summary.overagePolicy === 'explicit_top_up'
                ? t('Review an available top-up below.')
                : t('Ask Support about changing your plan.')}
            </p>
          )}
        </>
      )}
      <section className="stack" aria-labelledby="top-ups-title">
        <h2 id="top-ups-title">{t('Available top-ups')}</h2>
        {!enabled ? (
          <p className="muted">{t('Buying top-ups online isn’t available for your company.')}</p>
        ) : offers.length === 0 ? (
          <Empty title={t('No top-ups available')}>
            {t('No top-up is available for your current plan and account standing.')}
          </Empty>
        ) : (
          <ul className="list">
            {offers.map((offer) => (
              <li key={offer.offerId}>
                <div>
                  <strong>{creditAmount(offer.microcredits, t)}</strong>
                  <p>
                    {t.parts(
                      '{price} before applicable tax and currency rounding. Review the invoice before payment.',
                      {
                        price: (
                          <BillingMoney amount={offer.priceMicros} currency={offer.currency} />
                        ),
                      },
                    )}
                  </p>
                </div>
                <ConfirmForm
                  action={requestTopUpAction}
                  fields={
                    <>
                      <input type="hidden" name="organizationId" value={organizationId} />
                      <input type="hidden" name="offerId" value={offer.offerId} />
                      <input type="hidden" name="quoteHash" value={quoteHash(offer)} />
                      <input type="hidden" name="requestKey" value={randomUUID()} />
                    </>
                  }
                  summary={t('Review top-up')}
                  consequence={t(
                    'I request this top-up at the price shown. Credits arrive only after its invoice is paid.',
                  )}
                  confirmLabel={t('Create top-up invoice')}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="stack" aria-labelledby="orders-title">
        <h2 id="orders-title">{t('Top-up orders')}</h2>
        {topUps.length === 0 ? (
          <Empty title={t('No orders yet')}>
            {t('No top-ups have been requested. Orders you place show here with their status.')}
          </Empty>
        ) : (
          <ul className="list">
            {topUps.map((order) => (
              <li key={order.id}>
                <span>
                  <BillingMoney amount={order.priceMicros} currency={order.currency} /> ·{' '}
                  {t(orderWords[order.status] ?? 'Being worked out')}
                </span>
                <span>{formatDateTime(order.createdAt, t.language)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="stack" aria-labelledby="credit-history-title">
        <h2 id="credit-history-title">{t('Recent credit activity')}</h2>
        {summary.recent.length === 0 ? (
          <Empty title={t('No activity yet')}>
            {t('No credit activity yet. Credits used and added show here, newest first.')}
          </Empty>
        ) : (
          <div className="table-wrap">
            <Table>
              <TableCaption>{t('Credits used and added, most recent first')}</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">{t('Activity', undefined, 'credits')}</TableHead>
                  <TableHead scope="col">{t('Credits')}</TableHead>
                  <TableHead scope="col">{t('When')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recent.map((entry, index) => (
                  <TableRow key={index}>
                    <TableCell>{t(activityWords[entry.kind] ?? 'Other change')}</TableCell>
                    <TableCell>{creditText(entry.amountMicrocredits, t.language)}</TableCell>
                    <TableCell>{formatDateTime(entry.occurredAt, t.language)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
