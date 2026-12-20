import { Card } from '@/components/ui/card';
import { listAccountExports } from '@ensemus/application/saas/exports';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { BackLink, PageHead } from '@/components/ui';
import { ExportList } from '@/components/export-list';
import { ExportRequestForm } from '@/components/export-request-form';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Export your data');
export default async function AccountExportsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireAccountTenant(organizationId);
  if (!can(context.role, 'organization.export')) notFound();
  const exports = await orNotFound(listAccountExports(database, context));
  return (
    <>
      <BackLink href={`/o/${organizationId}/account`}>{t('Account')}</BackLink>
      <PageHead
        title={t('Export your data')}
        description={t(
          'Prepare an encrypted copy of this organization, including while service is paused.',
        )}
      />
      <Card asChild>
        <section className="card stack" aria-labelledby="account-export-request">
          <h2 id="account-export-request">{t('Prepare an export')}</h2>
          <p>
            {t(
              'Only an organization owner can request or download an export. It is encrypted to a public key you supply; the matching private key stays with you.',
            )}
          </p>
          <p>
            {t(
              'Restricted records are left out. The archive records what was included and omitted. Preparing an export does not restore service, import data or begin deletion.',
            )}
          </p>
          <ClientWords t={t} areas={['export-request']}>
            <ExportRequestForm organizationId={organizationId} account />
          </ClientWords>
        </section>
      </Card>
      <section className="stack gap-above-large" aria-labelledby="account-export-list">
        <h2 id="account-export-list">{t('Your exports')}</h2>
        <p>
          {t(
            'Refresh this page to see progress. A download appears after the background export finishes its checks.',
          )}
        </p>
        <p>
          <a href={`/o/${organizationId}/account/exports`}>{t('Refresh exports')}</a>
        </p>
        <ExportList t={t} organizationId={organizationId} exports={exports} />
      </section>
    </>
  );
}
