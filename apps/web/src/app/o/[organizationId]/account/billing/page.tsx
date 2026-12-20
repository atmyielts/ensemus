import { Card } from '@/components/ui/card';
import { randomUUID } from 'node:crypto';
import { listAvailablePlans } from '@ensemus/application/saas/catalog';
import { getBillingOverview } from '@ensemus/application/saas/subscriptions';
import { loadSaasConfig } from '@ensemus/config';
import { can } from '@ensemus/domain/policy';
import { BillingAccountForm } from '@/components/billing-account-form';
import { BillingMoney } from '@/components/billing-money';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import {
  ActionLink,
  BackLink,
  Empty,
  ErrorNotice,
  formatDateTime,
  PageHead,
} from '@/components/ui';
import {
  changePlanAction,
  requestCancellationAction,
  startSubscriptionAction,
  withdrawCancellationAction,
} from '@/server/billing-actions';
import { creditAmount } from '@/lib/credits';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';

export const generateMetadata = titled('Billing');
export default async function BillingPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; changed?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, changed } = await searchParams;
  const { database, context } = await requireAccountTenant(organizationId);
  const [overview, plans] = await Promise.all([
    orNotFound(getBillingOverview(database, context, loadSaasConfig())),
    orNotFound(listAvailablePlans(database, context)),
  ]);
  const sub = overview.subscription;
  const live = sub && sub.status !== 'canceled';
  const canManage = can(context.role, 'billing.manage');
  const fields = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="version" value={sub?.version ?? ''} />
    </>
  );
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account`}>{t('Account')}</BackLink>
      <PageHead
        title={t('Billing')}
        description={t('Your plan, what it includes, and the details your bills are addressed to.')}
      />
      <ErrorNotice code={error} t={t} />
      {changed === 'period_end' && (
        <p className="notice good" role="status">
          {t(
            'Your plan change is scheduled for the end of this period. Your existing access stays until then. No data is removed.',
          )}
        </p>
      )}
      {changed === 'now' && (
        <p className="notice good" role="status">
          {t('Your plan change is active. Your current billing period keeps its recorded terms.')}
        </p>
      )}
      {!overview.billingEnabled && (
        <p className="notice">
          {t(
            'Buying a plan online isn’t available for your company, so there is nothing to buy on this page. Your current plan and billing details are still here.',
          )}
        </p>
      )}
      <nav className="row" aria-label={t('Billing')}>
        <ActionLink variant="secondary" href={`/o/${organizationId}/account/invoices`}>
          {t('Invoices')}
        </ActionLink>
        <ActionLink variant="secondary" href={`/o/${organizationId}/account/credits`}>
          {t('Credits and top-ups')}
        </ActionLink>
      </nav>
      <section aria-labelledby="subscription-title" className="stack">
        <h2 id="subscription-title">{t('Subscription')}</h2>
        {overview.scheduledPlanChange && (
          <p className="notice">
            {t.parts('A plan change is scheduled for {date}.', {
              date: formatDateTime(overview.scheduledPlanChange.effectiveAt, t.language),
            })}{' '}
            {Object.keys(overview.scheduledPlanChange.excess).length > 0 &&
              t('Usage above the new limits becomes read-only; your data stays.')}
          </p>
        )}
        {sub ? (
          <>
            <dl className="facts">
              <dt>{t('Status')}</dt>
              <dd>
                {sub.status === 'past_due'
                  ? t('Payment past due')
                  : sub.status === 'canceled'
                    ? t('Canceled')
                    : t('Active')}
              </dd>
              <dt>{t('Current period')}</dt>
              <dd>
                {formatDateTime(sub.currentPeriodStart, t.language)} –{' '}
                {formatDateTime(sub.currentPeriodEnd, t.language)}
              </dd>
            </dl>
            {sub.cancelAtPeriodEnd && (
              <p className="notice">
                {t.parts('Cancellation is scheduled for {date}. Your data is kept.', {
                  date: formatDateTime(sub.currentPeriodEnd, t.language),
                })}
              </p>
            )}
            {canManage &&
              live &&
              overview.billingEnabled &&
              (sub.cancelAtPeriodEnd ? (
                <form action={withdrawCancellationAction}>
                  {fields}
                  <SubmitButton className="quiet">{t('Keep subscription')}</SubmitButton>
                </form>
              ) : (
                <ConfirmForm
                  action={requestCancellationAction}
                  fields={fields}
                  summary={t('Cancel subscription')}
                  consequence={t(
                    'I understand service continues until the current period ends and cancellation does not erase data.',
                  )}
                  confirmLabel={t('Schedule cancellation')}
                />
              ))}
          </>
        ) : (
          <Empty title={t('No plan yet')}>
            {t(
              'No subscription has been started. Once your company is on a plan, its status and current billing period show here.',
            )}
          </Empty>
        )}
      </section>
      <section aria-labelledby="plan-title" className="stack">
        <h2 id="plan-title">{t('Available plans')}</h2>
        {plans.length === 0 ? (
          <Empty title={t('No plans to choose from yet')}>
            {t(
              'No plans are available to your company yet. Ask Support about the plans and terms that fit you.',
            )}
          </Empty>
        ) : (
          <ul className="list">
            {plans.map((plan) => (
              <li key={plan.planVersionId} className="block">
                <div className="spread">
                  <div>
                    <strong>{plan.displayName}</strong>
                    <p>
                      {t.parts(
                        plan.billingInterval === 'year' ? '{price} per year' : '{price} per month',
                        {
                          price: (
                            <BillingMoney
                              amount={plan.platformFeeMicros}
                              currency={plan.currency}
                            />
                          ),
                        },
                      )}
                    </p>
                  </div>
                  {sub?.planVersionId === plan.planVersionId ? (
                    <span className="badge">{t('Current plan')}</span>
                  ) : (
                    canManage &&
                    overview.billingEnabled && (
                      <form action={live ? changePlanAction : startSubscriptionAction}>
                        {fields}
                        <input type="hidden" name="planVersionId" value={plan.planVersionId} />
                        <input type="hidden" name="requestKey" value={randomUUID()} />
                        <SubmitButton
                          className="quiet"
                          label={
                            live
                              ? t('Change to {plan}', { plan: plan.displayName })
                              : t('Start {plan}', { plan: plan.displayName })
                          }
                        >
                          {live ? t('Change plan') : t('Start subscription')}
                        </SubmitButton>
                      </form>
                    )
                  )}
                </div>
                <p>
                  {t.count(
                    plan.paymentTermsDays,
                    'Payment terms: {count} days.',
                    'Payment terms: {count} days.',
                  )}{' '}
                  {plan.maxActiveMembers === null
                    ? t('No published member cap.')
                    : t.count(
                        plan.maxActiveMembers,
                        'Up to {count} active members.',
                        'Up to {count} active members.',
                      )}
                </p>
                <p>
                  {plan.includedMicrocredits === null
                    ? t('You pay your own AI model company for model use.')
                    : `${t('Includes {credits} each period.', { credits: creditAmount(plan.includedMicrocredits, t) })} ${plan.overagePolicy === 'explicit_top_up' ? t('You can order a top-up if you need more.') : t('AI model use pauses when they run out.')}`}
                </p>
                {plan.features.length > 0 && (
                  <p>
                    {t('Included features: {features}.', { features: plan.features.join(', ') })}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="muted">
          {t(
            'Moving to a smaller plan happens at the end of your current billing period. Anything over the new plan’s limits becomes read-only, and your data stays.',
          )}
        </p>
      </section>
      <Card asChild>
        <section aria-labelledby="details-title" className="card stack">
          <div>
            <h2 id="details-title">{t('Billing details')}</h2>
            <p className="muted">{t('The name and address your billing is under.')}</p>
          </div>
          {canManage ? (
            <ClientWords t={t} areas={['billing-account', 'account-notice']}>
              <BillingAccountForm organizationId={organizationId} account={overview.account} />
            </ClientWords>
          ) : (
            <p>{t('Ask an account administrator to update billing details.')}</p>
          )}
        </section>
      </Card>
    </div>
  );
}
