import { getHandoffs } from '@ensemus/application/assistant-handoffs';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { phrases } from '@/lib/text';
import {
  acceptHandoffAction,
  createHandoffAction,
  declineHandoffAction,
  removeHandoffAction,
} from '@/server/handoff-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Handoffs between assistants');

const NOTICES: Readonly<Record<string, string>> = phrases({
  saved: 'Saved.',
  removed: 'Removed.',
  started: 'Started. The next assistant is now working on it.',
  declined: 'Declined. Nothing was started.',
});

export default async function HandoffsPage({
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
  const view = await orNotFound(getHandoffs(database, context));
  const admin = context.role === 'owner' || context.role === 'admin';
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/automation`}>{t('Automation')}</BackLink>
      <PageHead
        title={t('Handoffs between assistants')}
        description={t(
          'When one assistant finishes some work, the person who started it is offered the next assistant. Accepting starts it as them, with the same approvals as any run.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice && NOTICES[query.notice] && (
        <p className="notice good" role="status">
          {t(NOTICES[query.notice] ?? '')}
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="offers-heading">
          <h2 id="offers-heading">{t('Offered to you')}</h2>
          {view.offers.length === 0 && <p className="muted">{t('Nothing waiting.')}</p>}
          {view.offers.map((offer) => (
            <div key={offer.id} className="form-section fields">
              <p>
                {t.parts('{work}: hand it to {assistant}? Offered {time}.', {
                  work: <Link href={`${base}/work/${offer.workUnitId}`}>{offer.workTitle}</Link>,
                  assistant: offer.toName,
                  time: formatDateTime(offer.createdAt, t.language),
                })}
              </p>
              <form action={acceptHandoffAction.bind(null, organizationId)}>
                <input type="hidden" name="id" value={offer.id} />
                <SubmitButton working={t('Starting')}>
                  {t('Start {assistant}', { assistant: offer.toName })}
                </SubmitButton>
              </form>
              <form action={declineHandoffAction.bind(null, organizationId)}>
                <input type="hidden" name="id" value={offer.id} />
                <SubmitButton className="secondary" working={t('Declining')}>
                  {t('Not now')}
                </SubmitButton>
              </form>
            </div>
          ))}
        </section>
        <section className="card fields" aria-labelledby="plans-heading">
          <h2 id="plans-heading">{t('Planned handoffs')}</h2>
          {view.plans.length === 0 && <p className="muted">{t('None yet.')}</p>}
          {view.plans.map((plan) => (
            <div key={plan.id} className="form-section fields">
              <p>
                {t('When {from} finishes, offer the work to {to}.', {
                  from: plan.fromName,
                  to: plan.toName,
                })}
              </p>
              {admin && (
                <ConfirmForm
                  action={removeHandoffAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="id" value={plan.id} />}
                  summary={t('Remove')}
                  summaryLabel={t('Remove the handoff from {name}', { name: plan.fromName })}
                  consequence={t(
                    'No more offers are made. Offers already made stay until decided.',
                  )}
                  confirmLabel={t('Remove it')}
                />
              )}
            </div>
          ))}
          {admin && view.assistants.length >= 2 && (
            <form action={createHandoffAction.bind(null, organizationId)} className="fields">
              <h3>{t('New handoff')}</h3>
              <Label htmlFor="handoff-from">{t('When this assistant finishes')}</Label>
              <select id="handoff-from" name="fromDefinitionId">
                {view.assistants.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <Label htmlFor="handoff-to">{t('offer the work to')}</Label>
              <select id="handoff-to" name="toDefinitionId" defaultValue={view.assistants[1]?.id}>
                {view.assistants.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <div>
                <SubmitButton working={t('Saving')}>{t('Save handoff')}</SubmitButton>
              </div>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
