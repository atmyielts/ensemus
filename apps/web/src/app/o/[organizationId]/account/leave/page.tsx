import { getOffboarding } from '@ensemus/application/saas/offboarding';
import { getOrganization } from '@ensemus/database';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmForm } from '@/components/confirm-form';
import { AccountReasonSelect } from '@/components/account-reason-select';
import { ActionLink, BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { cancelOffboardingAction } from '@/server/offboarding-actions';
import { getOffboardingAgents } from '@/server/offboarding-bindings';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { OffboardingRequestForm } from './request-form';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Leave Ensemus');
const labels: Record<string, string> = phrases({
  requested: 'Request recorded',
  export_offered: 'Export offered',
  in_transition: 'Contractual transition',
  winding_down: 'Ending work and connections',
  ready_for_erasure: 'Waiting for the data to be erased',
  erasing: 'Erasure in progress',
  verified: 'Deletion verified',
  reported: 'Report recorded',
  cancelled: 'Cancelled',
});
export default async function LeavePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireAccountTenant(organizationId),
    offboarding = await orNotFound(getOffboarding(database, context)),
    organization = await getOrganization(database, context);
  if (!organization) notFound();
  const configured = Boolean(getOffboardingAgents());
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account`}>{t('Account')}</BackLink>
      <PageHead
        title={t('Leave Ensemus')}
        description={t(
          'Export your data, complete the agreed transition, and receive a report of verified erasure and retained records.',
        )}
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      <p className="notice">
        {t(
          'Leaving stops new work. Billing, support, exports and this page stay available during the transition. Erasure happens only once every check below is met, and this page cannot start it.',
        )}
      </p>
      <div className="row">
        <ActionLink variant="secondary" href={`/o/${organizationId}/account/exports`}>
          {t('Prepare your data export')}
        </ActionLink>
        <ActionLink variant="secondary" href={`/o/${organizationId}/account/support`}>
          {t('Contact support')}
        </ActionLink>
      </div>
      {!configured && (
        <p className="notice">
          {t(
            'Leaving can’t be requested from this page for your company. Contact support to arrange the next steps.',
          )}
        </p>
      )}
      {offboarding ? (
        <section className="stack" aria-labelledby="leaving-status">
          <h2 id="leaving-status">{t(labels[offboarding.state]!)}</h2>
          <dl className="facts">
            <dt>{t('Export offered')}</dt>
            <dd>
              {offboarding.exportOfferedAt
                ? formatDateTime(offboarding.exportOfferedAt, t.language)
                : t('Pending')}
            </dd>
            <dt>{t('Transition ends')}</dt>
            <dd>
              {offboarding.transitionEndsAt
                ? formatDateTime(offboarding.transitionEndsAt, t.language)
                : t('Not yet recorded from your agreement')}
            </dd>
            <dt>{t('Active legal holds')}</dt>
            <dd>{offboarding.activeHolds}</dd>
            <dt>{t('Unsettled external actions or payments')}</dt>
            <dd>{offboarding.unsettledActions}</dd>
          </dl>
          {offboarding.activeHolds > 0 && (
            <p className="notice">
              {t.parts(
                'Active legal holds prevent erasure. An organization owner can review them under {link}.',
                {
                  link: (
                    <Link href={`/o/${organizationId}/account/legal-holds`}>
                      {t('legal holds')}
                    </Link>
                  ),
                },
              )}
            </p>
          )}
          {offboarding.unsettledActions > 0 && (
            <p className="notice">
              {t(
                'Some actions may have reached an external service. Their outcomes must be settled before erasure can proceed.',
              )}
            </p>
          )}
          {offboarding.report && (
            <details>
              <summary>{t('Recorded erasure report')}</summary>
              <p>
                {t(
                  '{records} records and {files} files were erased. {kinds} kinds of record were checked and are now empty.',
                  {
                    records: offboarding.report.rowsRemoved,
                    files: offboarding.report.blobsRemoved,
                    kinds: offboarding.report.erasedTables,
                  },
                )}
              </p>
              {offboarding.report.leftOver.length > 0 && (
                <p>
                  {t(
                    '{records} records are still here. Whoever runs Ensemus for you can see which, and has to finish removing them.',
                    {
                      records: offboarding.report.leftOver.reduce(
                        (total, item) => total + item.rows,
                        0,
                      ),
                    },
                  )}
                </p>
              )}
              <p className="muted">
                {t(
                  'Billing records, audit, deletion evidence, account identities and backups retained under their published rules are listed as exceptions in the erasure report.',
                )}
              </p>
            </details>
          )}
          {configured && !['erasing', 'verified', 'reported'].includes(offboarding.state) && (
            <ConfirmForm
              action={cancelOffboardingAction}
              summary={t('Cancel offboarding')}
              consequence={t(
                'I want this organization to stay. Its previous service standing will be restored, while any other existing restrictions remain.',
              )}
              confirmLabel={t('Cancel offboarding')}
              fields={
                <>
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="version" value={offboarding.version} />
                  <AccountReasonSelect t={t} forAction="cancel_offboarding" />
                </>
              }
            />
          )}
        </section>
      ) : configured ? (
        <section className="stack" aria-labelledby="request-leaving">
          <h2 id="request-leaving">{t('Request offboarding')}</h2>
          <ClientWords t={t} areas={['leave-request', 'account-notice']}>
            <OffboardingRequestForm
              organizationId={organizationId}
              organizationName={organization.name}
            />
          </ClientWords>
        </section>
      ) : null}
    </div>
  );
}
