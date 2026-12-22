import { ClientWords } from '@/components/client-words';
import { Card } from '@/components/ui/card';
import { getAgentPolicyVersion, listAgentRegistry } from '@ensemus/application/ai-agents';
import { can } from '@ensemus/domain/policy';
import { canProduct } from '@ensemus/domain/product-policy';
import { ActionLink, BackLink, Empty, formatDateTime, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { phrase } from '@/lib/text';
import { requireTenant } from '@/server/tenant';
import { PublishForm } from './publish-form';

export const generateMetadata = titled('Assistant versions');

const DESCRIPTION = phrase(
  'Every published version of every assistant. A version never changes once published: new work uses the one marked here, and work already under way keeps the version it started with.',
);

export default async function AgentsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const canPublish = can(context.role, 'agent.publish');

  if (!canPublish && !can(context.role, 'agent.run')) {
    return (
      <>
        <PageHead title={t('Assistant versions')} />
        <Empty title={t('Only owners and administrators can see this')}>
          {t(
            'Owners and administrators manage assistant versions here. Ask one of them if you need a change.',
          )}
        </Empty>
      </>
    );
  }

  const [versions, policyVersion] = await Promise.all([
    listAgentRegistry(database, context),
    getAgentPolicyVersion(database, context),
  ]);

  return (
    <>
      <BackLink href={`/o/${organizationId}/assistants`}>{t('Assistant work')}</BackLink>
      <PageHead title={t('Assistant versions')} description={t(DESCRIPTION)} />
      <Card asChild>
        <section className="card" aria-labelledby="published-heading">
          <h2 id="published-heading">{t('Published versions')}</h2>
          {versions.length === 0 ? (
            <Empty
              title={t('No assistant has been published yet')}
              action={
                canPublish ? (
                  <ActionLink href={`/o/${organizationId}/studio/agents/new`} variant="secondary">
                    {t('Create an assistant')}
                  </ActionLink>
                ) : undefined
              }
            >
              {t(
                'Build one in Automation Studio. Once it has been reviewed and published, each version appears here.',
              )}
            </Empty>
          ) : (
            <ul className="list">
              {versions.map((version) => (
                <li key={version.versionId} className="block">
                  <div className="spread">
                    <strong>
                      {t('{name}, version {number}', {
                        name: version.name,
                        number: version.versionNumber,
                      })}
                    </strong>
                    {version.active && (
                      <span className="badge active">{t('Used for new runs')}</span>
                    )}
                  </div>
                  <small>
                    {t.parts('Published {date}', {
                      date: formatDateTime(version.publishedAt, t.language),
                    })}
                  </small>
                  <details className="gap-above-small">
                    <summary>{t('Technical details')}</summary>
                    <p className="technical-reference">
                      {t('SHA-256: {value}', { value: version.specSha256 })}
                    </p>
                    <p className="technical-reference">
                      {t('Policy version: {version}', { version: version.policyVersion })}
                    </p>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      </Card>
      {canProduct(context.role, 'security_policy.manage') && (
        <Card asChild>
          <section className="card settings-section" aria-labelledby="limits-heading">
            <h2 id="limits-heading">{t('Company limits')}</h2>
            <p className="muted">
              {t('The most any assistant published in your company may be given.')}
            </p>
            <ActionLink href={`/o/${organizationId}/settings/agents/limits`} variant="secondary">
              {t('See and set company limits')}
            </ActionLink>
          </section>
        </Card>
      )}
      {canPublish && (
        <Card asChild>
          <section className="card settings-section" aria-labelledby="publish-heading">
            <h2 id="publish-heading">{t('Publish from a manifest (advanced)')}</h2>
            <p className="muted">
              {t.parts(
                'Most assistants are built and published in Automation Studio. This is for an assistant defined as a JSON manifest, with a passing evaluation report for that exact manifest under policy version {version}, the one in force now.',
                { version: <strong>{policyVersion}</strong> },
              )}
            </p>
            <ClientWords t={t} areas={['assistant-publish']}>
              <PublishForm organizationId={context.organizationId} />
            </ClientWords>
          </section>
        </Card>
      )}
    </>
  );
}
