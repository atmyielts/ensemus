import { ClientWords } from '@/components/client-words';
import { Card } from '@/components/ui/card';
import { listTrustedSigners } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { ConfirmForm } from '@/components/confirm-form';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { featureOffWords } from '@/lib/feature-off';
import { phrase } from '@/lib/text';
import { skillFeatureOff } from '@/server/skill-runtime';
import { revokeSignerAction } from './actions';
import { SignerForm } from './signer-form';
export const generateMetadata = titled('Publisher keys');
export default async function SignersPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const signers = await listTrustedSigners(database, context);
  const manage = can(context.role, 'skill.manage');
  const off = manage ? await skillFeatureOff(context, 'skill_catalog') : null;
  const error = (await searchParams).error;
  return (
    <>
      <BackLink href={`/o/${organizationId}/settings`}>{t('Administration')}</BackLink>
      <PageHead
        title={t('Publisher keys')}
        description={t(
          'Choose whose signed skill packages this company may verify. A key identifies a publisher; it grants no tools or access to company data.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <Card asChild>
        <section className="card" aria-labelledby="trusted-publishers-heading">
          <h2 id="trusted-publishers-heading">{t('Trusted publishers')}</h2>
          {signers.length === 0 ? (
            <Empty title={t('No publisher keys yet')}>
              {t('A package needs a trusted public key before it can pass verification.')}
            </Empty>
          ) : (
            <ul className="list">
              {signers.map((signer) => (
                <li key={signer.id} className="block">
                  <div className="row">
                    <strong>{signer.displayName}</strong>
                    <span className={`badge ${signer.state === 'active' ? 'done' : ''}`}>
                      {signer.state === 'active' ? t('Trusted') : t('Revoked')}
                    </span>
                  </div>
                  <p className="muted">
                    {signer.revokedAt
                      ? t.parts('Added {date}; revoked {revoked}.', {
                          date: formatDateTime(signer.createdAt, t.language),
                          revoked: formatDateTime(signer.revokedAt, t.language),
                        })
                      : t.parts('Added {date}.', {
                          date: formatDateTime(signer.createdAt, t.language),
                        })}
                  </p>
                  <p className="technical-reference">
                    {t('Fingerprint: {value}', { value: signer.keyId })}
                  </p>
                  {manage && signer.state === 'active' && (
                    <ConfirmForm
                      action={revokeSignerAction}
                      fields={
                        <>
                          <input type="hidden" name="organizationId" value={organizationId} />
                          <input type="hidden" name="signerId" value={signer.id} />
                          <input type="hidden" name="version" value={signer.version} />
                        </>
                      }
                      summary={t('Revoke')}
                      summaryLabel={t('Revoke {name}', { name: signer.displayName })}
                      consequence={t(
                        "Revoke this key for good and withdraw this company's verified or published packages signed with it. This key cannot be trusted again. Marketplace copies keep their marketplace trust.",
                      )}
                      confirmLabel={t('Revoke for good')}
                      confirmFullLabel={t('Revoke for good: {name}', { name: signer.displayName })}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </Card>
      {manage && (
        <Card asChild>
          <section className="card" aria-labelledby="add-publisher-heading">
            <h2 id="add-publisher-heading">{t('Trust a publisher')}</h2>
            {!off ? (
              <ClientWords t={t} areas={['skill-signer']}>
                <SignerForm
                  organizationId={organizationId}
                  trustedKeyIds={signers
                    .filter((signer) => signer.state === 'active')
                    .map((signer) => signer.keyId)}
                />
              </ClientWords>
            ) : (
              <p className="muted">
                {featureOffWords(phrase('Adding publisher keys'), off, t)}{' '}
                {t('You can still revoke an existing key.')}
              </p>
            )}
          </section>
        </Card>
      )}
    </>
  );
}
