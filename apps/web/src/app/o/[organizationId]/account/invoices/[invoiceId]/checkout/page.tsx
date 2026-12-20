import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { getCheckoutOptions } from '@ensemus/application/saas/checkout';
import type { CheckoutProvider } from '@ensemus/domain/checkout';
import { can } from '@ensemus/domain/policy';
import { BillingMoney } from '@/components/billing-money';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { startCheckoutAction } from '@/server/checkout-actions';
import { checkoutSettings } from '@/server/checkout-settings';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrase, phrases } from '@/lib/text';

export const generateMetadata = titled('Pay invoice');

const choices: Record<CheckoutProvider, { name: string; detail: string }> = phrases({
  payme: {
    name: 'Payme',
    detail: "Pay in so'm on Payme's secure page with your card.",
  },
  click: {
    name: 'Click',
    detail: "Pay in so'm on Click's secure page with your card.",
  },
  paddle: {
    name: phrase('Visa or Mastercard'),
    detail: 'Pay by card on Paddle’s secure page. Paddle processes card payments for us.',
  },
});

export default async function CheckoutChoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; invoiceId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, invoiceId } = await params;
  const { database, context } = await requireAccountTenant(organizationId);
  const options = await orNotFound(
    getCheckoutOptions(database, context, { invoiceId }, checkoutSettings()),
  );
  const base = `/o/${organizationId}/account/invoices/${options.invoiceId}`;
  const manageable = can(context.role, 'billing.manage');
  const amount = (
    <BillingMoney
      amount={options.totalMicros}
      currency={options.currency}
      minorUnitExponent={options.minorUnitExponent}
    />
  );
  return (
    <div className="stack">
      <BackLink href={base}>{t('Invoice details')}</BackLink>
      <PageHead
        title={t('Pay this invoice')}
        description={t(
          'Choose how you’d like to pay. You finish on the payment company’s own secure page, then come back here to see the result.',
        )}
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      <dl className="facts">
        <dt>{t('Invoice')}</dt>
        <dd>{options.invoiceNumber ?? t('Draft')}</dd>
        <dt>{t('Amount due')}</dt>
        <dd>{amount}</dd>
      </dl>
      {options.invoiceStatus === 'paid' ? (
        <Empty
          title={t('This invoice is paid')}
          action={<ActionLink href={base}>{t('Back to the invoice')}</ActionLink>}
        >
          {t('There’s nothing more to pay. You can find the receipt details on the invoice.')}
        </Empty>
      ) : options.current ? (
        <Empty
          title={t('A payment is already under way')}
          action={
            <ActionLink href={`${base}/checkout/${options.current.sessionId}`}>
              {t('See payment progress')}
            </ActionLink>
          }
        >
          {t(
            'You started paying this invoice with {provider}. See how it’s going before you try another way, so you’re never charged twice.',
            { provider: t(choices[options.current.processor].name) },
          )}
        </Empty>
      ) : options.invoiceStatus !== 'open' ? (
        <Empty
          title={t('This invoice can’t be paid online')}
          action={
            <ActionLink href={`/o/${organizationId}/account/support`}>
              {t('Contact support')}
            </ActionLink>
          }
        >
          {t('It isn’t awaiting payment right now. Support can tell you what’s needed.')}
        </Empty>
      ) : options.providers.length === 0 ? (
        <Empty
          title={t('Online payment isn’t available for this invoice')}
          action={
            <ActionLink href={`/o/${organizationId}/account/support`}>
              {t('Contact support')}
            </ActionLink>
          }
        >
          {t('Support can tell you how to pay it.')}
        </Empty>
      ) : !manageable ? (
        <p className="muted">{t('An owner or administrator can pay this invoice.')}</p>
      ) : (
        <form className="card fields" action={startCheckoutAction}>
          <input type="hidden" name="organizationId" value={organizationId} />
          <input type="hidden" name="invoiceId" value={options.invoiceId} />
          <fieldset className="choice-list">
            <legend>{t('How would you like to pay?')}</legend>
            {options.providers.map((provider, index) => (
              <Label className="choice" key={provider}>
                <input
                  type="radio"
                  name="provider"
                  value={provider}
                  defaultChecked={index === 0}
                  required
                />
                <strong>{t(choices[provider].name)}</strong>
                <small>{t(choices[provider].detail)}</small>
              </Label>
            ))}
          </fieldset>
          {options.providers.includes('payme') && (
            <Label>
              {t('Language on Payme’s page')}
              <small>{t('Only Payme asks for this. Click and Paddle choose for you.')}</small>
              <NativeSelect name="language" defaultValue="uz">
                <option value="uz">Ózbekça</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </NativeSelect>
            </Label>
          )}
          <p className="muted">
            {t.parts(
              'You’ll pay exactly {amount}. Nothing is charged until you confirm on the payment page.',
              { amount },
            )}
          </p>
          <div>
            <SubmitButton>{t('Continue to payment')}</SubmitButton>
          </div>
        </form>
      )}
    </div>
  );
}
