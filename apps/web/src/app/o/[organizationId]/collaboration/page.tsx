import { randomUUID } from 'node:crypto';
import {
  AppError,
  getFederationSettings,
  listGrants,
  type FederationGrantView,
} from '@ensemus/application';
import { hasRecentMfa } from '@ensemus/application/privileged';
import { loadTenancyConfig } from '@ensemus/config';
import { interactiveSessionOf } from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, Empty, ErrorNotice, PageHead, formatDateTime } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { featureOffWords } from '@/lib/feature-off';
import { stepUpPath } from '@/lib/step-up';
import { phrase, phrases, type Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { updateCollaboration } from './actions';
import { GrantScope, InvitationForms } from './invitation-forms';

export const generateMetadata = titled('Collaboration');

const statuses = phrases({
  proposed: 'Invited',
  accepted: 'Awaiting confirmation',
  active: 'Active',
  ended: 'Ended',
});
function endingFor(grant: FederationGrantView) {
  if (grant.status === 'active') return { reason: 'revoked', label: phrase('Revoke grant') };
  if (grant.role === 'sharing' && (grant.status === 'accepted' || grant.status === 'proposed'))
    return { reason: 'cancelled', label: phrase('Cancel invitation') };
  if (grant.role === 'receiving' && grant.status === 'accepted')
    return { reason: 'declined', label: phrase('Withdraw acceptance') };
  return null;
}

/** The same explanation whichever of the server's two switches is off: one person turns on both. */
function CollaborationOff({ base, t }: { base: string; t: Text }) {
  return (
    <>
      <PageHead title={t('Collaboration')} />
      <Empty
        title={t('Working with other organizations is off')}
        action={
          <ActionLink href={base} variant="secondary">
            {t('Back to your workspace')}
          </ActionLink>
        }
      >
        {t(
          'Here you could share chosen work and files with another organization that uses this Ensemus.',
        )}{' '}
        {featureOffWords(phrase('Collaboration'), 'not_turned_on', t)}
      </Empty>
    </>
  );
}

export default async function CollaborationPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { database, context } = await requireTenant(organizationId);
  if (!can(context.role, 'federation.view')) notFound();
  if (!loadTenancyConfig().crossOrgEnabled)
    return <CollaborationOff base={`/o/${organizationId}`} t={t} />;
  const settings = await getFederationSettings(database, context).catch((error) => {
    if (error instanceof AppError && error.code === 'NOT_FOUND') notFound();
    throw error;
  });
  if (!settings.available) return <CollaborationOff base={`/o/${organizationId}`} t={t} />;
  const owner = can(context.role, 'federation.manage');
  const canEnd = can(context.role, 'federation.end');
  const path = '/o/' + organizationId + '/collaboration';
  const action = updateCollaboration.bind(null, organizationId);
  const [grants, query, ready] = await Promise.all([
    listGrants(database, context),
    searchParams,
    owner && hasRecentMfa(database, context, 'organization.manage', interactiveSessionOf(context)),
  ]);

  return (
    <>
      <PageHead
        title={t('Collaboration')}
        description={t(
          'Review invitations and manage which organizations this workspace can collaborate with.',
        )}
      />
      <ClientWords t={t} areas={['collaboration']}>
        <div className="stack">
          <ErrorNotice code={query.error} t={t} />
          {query.saved && !query.error && (
            <p className="notice good" role="status">
              {t('Collaboration updated.')}
            </p>
          )}
          <Card asChild>
            <section className="card min-w-0" aria-labelledby="collaboration-settings">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="collaboration-settings" className="m-0">
                  {t('Workspace collaboration')}
                </h2>
                <Badge variant="outline">{settings.enabled ? t('Enabled') : t('Off')}</Badge>
              </div>
              {owner && !ready && (
                <Button asChild variant="outline">
                  <Link href={stepUpPath(organizationId, path)}>{t('Confirm your identity')}</Link>
                </Button>
              )}
              {owner &&
                ready &&
                (settings.enabled ? (
                  <ConfirmForm
                    action={action}
                    fields={
                      <>
                        <input type="hidden" name="operation" value="disable" />
                        <input type="hidden" name="version" value={settings.version} />
                      </>
                    }
                    summary={t('Turn off')}
                    confirmLabel={t('Turn off collaboration')}
                    consequence={t(
                      'This ends every open grant. To collaborate again, both organizations will need a new grant.',
                    )}
                  />
                ) : (
                  <form action={action}>
                    <input type="hidden" name="operation" value="enable" />
                    <input type="hidden" name="version" value={settings.version} />
                    <SubmitButton working={t('Enabling collaboration')}>
                      {t('Enable collaboration')}
                    </SubmitButton>
                  </form>
                ))}
            </section>
          </Card>
          {ready && settings.enabled && (
            <InvitationForms
              org={organizationId}
              requestKey={randomUUID()}
              acceptanceKey={randomUUID()}
            />
          )}
          <Card asChild>
            <section className="card min-w-0" aria-labelledby="grants-heading">
              <h2 id="grants-heading">{t('Grants')}</h2>
              {grants.length ? (
                <ul className="grid min-w-0 divide-y">
                  {grants.map((grant) => {
                    const ending = canEnd && endingFor(grant);
                    const expired =
                      grant.status !== 'ended' && grant.expiresAt.getTime() <= Date.now();
                    const grantFields = (
                      <>
                        <input type="hidden" name="grantId" value={grant.id} />
                        <input type="hidden" name="version" value={grant.version} />
                      </>
                    );
                    return (
                      <li
                        key={grant.id}
                        id={'grant-' + grant.id}
                        className="grid min-w-0 gap-3 py-4"
                      >
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <h3 className="m-0 wrap-anywhere">
                            {grant.counterpartyName ?? t('Awaiting recipient')}
                          </h3>
                          <Badge variant="outline">
                            {expired ? t('Expired') : t(statuses[grant.status])}
                          </Badge>
                        </div>
                        <p className="m-0 text-sm text-muted-foreground">
                          {grant.role === 'sharing' ? t('Sharing side') : t('Receiving side')} ·{' '}
                          {t.parts('Expires {date}', {
                            date: formatDateTime(grant.expiresAt, t.language),
                          })}
                        </p>
                        {grant.counterpartyFingerprint && (
                          <p className="m-0 text-sm">
                            {t.parts('Fingerprint {code}', {
                              code: <code>{grant.counterpartyFingerprint}</code>,
                            })}
                          </p>
                        )}
                        {(grant.status === 'active' || grant.status === 'ended') && (
                          <div>
                            <Button asChild variant="outline" size="sm">
                              <Link href={path + '/' + grant.id}>{t('Shared items')}</Link>
                            </Button>
                          </div>
                        )}
                        <details>
                          <summary>{t('Review scope')}</summary>
                          <GrantScope terms={grant.terms} />
                        </details>
                        {ready &&
                          settings.enabled &&
                          !expired &&
                          grant.role === 'sharing' &&
                          grant.status === 'accepted' && (
                            <ConfirmForm
                              action={action}
                              fields={
                                <>
                                  {grantFields}
                                  <input type="hidden" name="operation" value="activate" />
                                  <input type="hidden" name="termsHash" value={grant.termsHash} />
                                </>
                              }
                              summary={t('Confirm recipient')}
                              confirmLabel={t('Activate grant')}
                              consequence={t(
                                'I have checked the other organization’s fingerprint and reviewed the scope.',
                              )}
                            />
                          )}
                        {ending && (
                          <ConfirmForm
                            action={action}
                            fields={
                              <>
                                {grantFields}
                                <input type="hidden" name="operation" value="end" />
                                <input type="hidden" name="reason" value={ending.reason} />
                              </>
                            }
                            summary={t(ending.label)}
                            confirmLabel={t(ending.label)}
                            consequence={t(
                              'This ends the grant permanently. The other organization may already have read material shared under it.',
                            )}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="m-0 text-sm text-muted-foreground">
                  {t('No collaboration grants yet.')}
                </p>
              )}
            </section>
          </Card>
        </div>
      </ClientWords>
    </>
  );
}
