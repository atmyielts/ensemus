import { Card } from '@/components/ui/card';
import { listLegalHolds, listLegalHoldTargets } from '@ensemus/application/saas/legal-holds';
import { ConfirmForm } from '@/components/confirm-form';
import { AccountReasonSelect } from '@/components/account-reason-select';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { releaseLegalHoldAction } from '@/server/lifecycle-actions';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { LegalHoldForm } from './hold-form';
import { getText, titled } from '@/server/language';
import { phrase } from '@/lib/text';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Legal holds');
// English shows each kind as it is on record, the other languages in their own words.
const kinds: Record<string, string> = {
  client: phrase('client'),
  project: phrase('project'),
  work_unit: phrase('work unit'),
  artifact: phrase('artifact'),
};
const kindOf = (type: string) => kinds[type] ?? type.replaceAll('_', ' ');
export default async function LegalHoldsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireAccountTenant(organizationId);
  const [holds, targets] = await Promise.all([
    orNotFound(listLegalHolds(database, context)),
    orNotFound(listLegalHoldTargets(database, context)),
  ]);
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account`}>{t('Account')}</BackLink>
      <PageHead
        title={t('Legal holds')}
        description={t(
          'Preserve records while a matter remains open. Only an organization owner can manage holds.',
        )}
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      {holds.length === 0 ? (
        <Empty title={t('No legal holds')}>
          {t(
            'No legal holds have been recorded. Place one below to keep records from being removed while a legal matter is open.',
          )}
        </Empty>
      ) : (
        <ul className="list">
          {holds.map((hold) => (
            <li key={hold.id} className="block">
              <div className="stack">
                <div>
                  <div className="spread">
                    <strong>{hold.matterRef}</strong>
                    <span className={`badge ${hold.status === 'active' ? 'active' : ''}`}>
                      {hold.status === 'active' ? t('Active · records preserved') : t('Released')}
                    </span>
                  </div>
                  <p className="muted">
                    {t.parts('Placed {date}', { date: formatDateTime(hold.placedAt, t.language) })}
                    {hold.releasedAt && (
                      <>
                        {' '}
                        ·{' '}
                        {t.parts('Released {date}', {
                          date: formatDateTime(hold.releasedAt, t.language),
                        })}
                      </>
                    )}
                  </p>
                </div>
                <ul>
                  {hold.scopes.map((scope) => (
                    <li key={`${scope.type}:${scope.id ?? ''}`}>
                      {scope.type === 'organization'
                        ? t('Entire organization')
                        : `${t(kindOf(scope.type))} · ${targets.find((group) => group.type === scope.type)?.items.find((item) => item.id === scope.id)?.label ?? t('Recorded scope')}`}
                    </li>
                  ))}
                </ul>
                {hold.status === 'active' && (
                  <ConfirmForm
                    action={releaseLegalHoldAction}
                    summary={t('Release this hold')}
                    consequence={t(
                      'I confirm that this hold can be released. Applicable retention and deletion requests may then remove these records.',
                    )}
                    confirmLabel={t('Release hold')}
                    fields={
                      <>
                        <input type="hidden" name="organizationId" value={organizationId} />
                        <input type="hidden" name="holdId" value={hold.id} />
                        <input type="hidden" name="version" value={hold.version} />
                        <AccountReasonSelect t={t} forAction="release_hold" />
                      </>
                    }
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Card asChild>
        <section className="card stack" aria-labelledby="new-hold">
          <h2 id="new-hold">{t('Place a hold')}</h2>
          <ClientWords t={t} areas={['legal-hold', 'account-notice']}>
            <LegalHoldForm
              organizationId={organizationId}
              targets={targets.map((group) => ({ ...group, label: t(kindOf(group.type)) }))}
            />
          </ClientWords>
        </section>
      </Card>
    </div>
  );
}
