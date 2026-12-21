import {
  formatSom,
  getPaymentLinkSettings,
  listPaymentLinks,
} from '@ensemus/application/invoice-payment-drafts';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { WorkPicker } from '@/components/work-picker';
import type { Text } from '@/lib/text';
import {
  cancelPaymentLinkAction,
  draftPaymentLinkAction,
  savePaymentSettingsAction,
} from '@/server/payment-link-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Payme and Click links');

/** The sum as written, or with the currency named in the language chosen. */
const som = (tiyin: bigint, t: Text) =>
  t.language === 'en'
    ? formatSom(tiyin)
    : t('{amount} so’m', { amount: formatSom(tiyin).replace(" so'm", '').replace('.', ',') });

export default async function PaymentLinksPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const settings = await orNotFound(getPaymentLinkSettings(database, context));
  const links = await listPaymentLinks(database, context);
  const owner = context.role === 'owner' || context.role === 'admin';
  const base = `/o/${organizationId}`;
  const providers = [
    ...(settings?.paymeMerchantId ? [{ value: 'payme', label: 'Payme' }] : []),
    ...(settings?.clickServiceId ? [{ value: 'click', label: 'Click' }] : []),
  ];
  return (
    <>
      <BackLink href={`${base}/clients`}>{t('Clients and projects')}</BackLink>
      <PageHead
        title={t('Payme and Click links')}
        description={t(
          'Draft a payment link for an invoice on a piece of work, and send it to your client yourself. Ensemus does not contact Payme or Click and does not see whether it was paid; check that in your Payme or Click account.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="links-heading">
          <h2 id="links-heading">{t('Payment links')}</h2>
          {links.length === 0 && <p className="muted">{t('No links yet.')}</p>}
          {links.map((link) => (
            <div key={link.id} className="form-section fields">
              <p>
                {t.parts('{work}: {amount} by {provider}, {time}.', {
                  work: <Link href={`${base}/work/${link.workUnitId}`}>{link.description}</Link>,
                  amount: som(link.amountTiyin, t),
                  provider: link.provider === 'payme' ? 'Payme' : 'Click',
                  time: formatDateTime(link.createdAt, t.language),
                })}{' '}
                {link.status === 'cancelled' ? t('Cancelled.') : ''}
              </p>
              {link.status === 'draft' && (
                <>
                  <p>
                    <code>{link.link}</code>
                  </p>
                  <form action={cancelPaymentLinkAction.bind(null, organizationId)}>
                    <input type="hidden" name="id" value={link.id} />
                    <SubmitButton className="secondary" working={t('Cancelling')}>
                      {t('Cancel this link')}
                    </SubmitButton>
                  </form>
                </>
              )}
            </div>
          ))}
          {providers.length > 0 ? (
            <form action={draftPaymentLinkAction.bind(null, organizationId)} className="fields">
              <h3>{t('New payment link')}</h3>
              <WorkPicker
                t={t}
                id="pay-work"
                label={t('For this work')}
                database={database}
                context={context}
              />
              <Label htmlFor="pay-provider">{t('Paid through')}</Label>
              <select id="pay-provider" name="provider">
                {providers.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <Label htmlFor="pay-amount">{t('Amount in so’m')}</Label>
              <input id="pay-amount" name="amount" inputMode="decimal" required />
              <Label htmlFor="pay-description">{t('What it is for')}</Label>
              <input id="pay-description" name="description" maxLength={200} required />
              <div>
                <SubmitButton working={t('Drafting')}>{t('Draft link')}</SubmitButton>
              </div>
            </form>
          ) : (
            <p className="muted">
              {t('An owner or admin adds the company’s Payme or Click IDs first.')}
            </p>
          )}
        </section>
        {owner && (
          <section className="card fields" aria-labelledby="ids-heading">
            <h2 id="ids-heading">{t('Your company’s Payme and Click IDs')}</h2>
            <p className="muted">
              {t(
                'These appear on any checkout page and are not secrets. Use the IDs from your own Payme and Click merchant accounts.',
              )}
            </p>
            <form action={savePaymentSettingsAction.bind(null, organizationId)} className="fields">
              <Label htmlFor="ids-payme">{t('Payme merchant ID')}</Label>
              <input
                id="ids-payme"
                name="paymeMerchantId"
                defaultValue={settings?.paymeMerchantId ?? ''}
              />
              <Label htmlFor="ids-click-service">{t('Click service ID')}</Label>
              <input
                id="ids-click-service"
                name="clickServiceId"
                inputMode="numeric"
                defaultValue={settings?.clickServiceId ?? ''}
              />
              <Label htmlFor="ids-click-merchant">{t('Click merchant ID')}</Label>
              <input
                id="ids-click-merchant"
                name="clickMerchantId"
                inputMode="numeric"
                defaultValue={settings?.clickMerchantId ?? ''}
              />
              <Label htmlFor="ids-return">{t('Page to return to after paying (https)')}</Label>
              <input
                id="ids-return"
                name="returnUrl"
                type="url"
                required
                defaultValue={settings?.returnUrl ?? ''}
              />
              <div>
                <SubmitButton working={t('Saving')}>{t('Save')}</SubmitButton>
              </div>
            </form>
          </section>
        )}
      </div>
    </>
  );
}
