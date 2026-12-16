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

export const metadata = { title: 'Credits | Ensemus' };
const orderWords: Record<string, string> = {
  requested: 'Invoice being prepared',
  invoiced: 'Waiting for payment',
  paid: 'Paid, credits on their way',
  credited: 'Credits added',
  failed: 'Not completed',
  cancelled: 'Cancelled',
};
const activityWords: Record<string, string> = {
  allocation: 'Included with your plan',
  top_up: 'Top-up',
  consumption: 'AI model use',
  expiry: 'Expired',
  correction: 'Correction',
};
export default async function CreditsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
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
      <BackLink href={`/o/${organizationId}/account/billing`}>Billing</BackLink>
      <PageHead
        title="Credits"
        description="How much AI model use your plan has left, and top-ups you can order when you need more."
      />
      <ErrorNotice code={error} />
      {summary.balanceMicrocredits === null ? (
        <p className="notice">
          Your company has no Ensemus credit balance. You bring your own AI model, so its company
          bills you for model use directly.
        </p>
      ) : (
        <>
          <dl className="facts">
            <dt>Credits left</dt>
            <dd>{creditText(summary.balanceMicrocredits)}</dd>
            <dt>Included each period</dt>
            <dd>
              {summary.includedMicrocredits === null
                ? 'No allowance published'
                : creditText(summary.includedMicrocredits)}
            </dd>
          </dl>
          {summary.balanceMicrocredits <= 0n && (
            <p className="notice" role="status">
              AI model use is paused because your credits have run out. No top-up is ever bought
              automatically.{' '}
              {summary.overagePolicy === 'explicit_top_up'
                ? 'Review an available top-up below.'
                : 'Ask Support about changing your plan.'}
            </p>
          )}
        </>
      )}
      <section className="stack" aria-labelledby="top-ups-title">
        <h2 id="top-ups-title">Available top-ups</h2>
        {!enabled ? (
          <p className="muted">Buying top-ups online isn’t available for your company.</p>
        ) : offers.length === 0 ? (
          <Empty title="No top-ups available">
            No top-up is available for your current plan and account standing.
          </Empty>
        ) : (
          <ul className="list">
            {offers.map((offer) => (
              <li key={offer.offerId}>
                <div>
                  <strong>{creditAmount(offer.microcredits)}</strong>
                  <p>
                    <BillingMoney amount={offer.priceMicros} currency={offer.currency} /> before
                    applicable tax and currency rounding. Review the invoice before payment.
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
                  summary="Review top-up"
                  consequence="I request this top-up at the price shown. Credits arrive only after its invoice is paid."
                  confirmLabel="Create top-up invoice"
                />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="stack" aria-labelledby="orders-title">
        <h2 id="orders-title">Top-up orders</h2>
        {topUps.length === 0 ? (
          <Empty title="No orders yet">
            No top-ups have been requested. Orders you place show here with their status.
          </Empty>
        ) : (
          <ul className="list">
            {topUps.map((order) => (
              <li key={order.id}>
                <span>
                  <BillingMoney amount={order.priceMicros} currency={order.currency} /> ·{' '}
                  {orderWords[order.status] ?? 'Being worked out'}
                </span>
                <span>{formatDateTime(order.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="stack" aria-labelledby="credit-history-title">
        <h2 id="credit-history-title">Recent credit activity</h2>
        {summary.recent.length === 0 ? (
          <Empty title="No activity yet">
            No credit activity yet. Credits used and added show here, newest first.
          </Empty>
        ) : (
          <div className="table-wrap">
            <Table>
              <TableCaption>Credits used and added, most recent first</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Activity</TableHead>
                  <TableHead scope="col">Credits</TableHead>
                  <TableHead scope="col">When</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recent.map((entry, index) => (
                  <TableRow key={index}>
                    <TableCell>{activityWords[entry.kind] ?? 'Other change'}</TableCell>
                    <TableCell>{creditText(entry.amountMicrocredits)}</TableCell>
                    <TableCell>{formatDateTime(entry.occurredAt)}</TableCell>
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
