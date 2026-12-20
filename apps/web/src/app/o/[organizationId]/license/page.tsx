import { Card } from '@/components/ui/card';
import { getLicenseStatus, listAdvisories } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { LicenseAdvisories } from '@/components/license-advisories';
import { LicenseInstallForm } from '@/components/license-install-form';
import {
  LicenseNoticeList,
  LicenseTestKeyBanner,
  LicenseTrustRootNotice,
} from '@/components/license-notice-list';
import { LicenseSummary } from '@/components/license-summary';
import { PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { getSovereignRuntime } from '@/server/sovereign-runtime';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('License and support');

// What this organization's signed documents say (COMM-03, SOV-02, SOV-04). Only this page and the API read
// them, and only to show a person. Nothing about them can stop the software (ADR-030 D2).
export default async function LicensePage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  // The usual not found for a member, so this page says nothing to anyone it is not for.
  if (!can(context.role, 'license.view')) notFound();

  const { trustRoot, trustRootState, runningRelease } = getSovereignRuntime();
  const deps = { trustRoot, runningRelease };
  const [status, advisories] = await Promise.all([
    getLicenseStatus(database, context, deps),
    listAdvisories(database, context, deps),
  ]);
  const testKey =
    status.notices.includes('signed_with_test_key') || advisories.some((item) => item.testKey);

  return (
    <>
      {testKey && <LicenseTestKeyBanner t={t} />}
      <PageHead
        title={t('License and support')}
        description={t(
          'What your signed documents say. This is for you to read: a lapse, a missing file or a wrong clock changes what this page says, and the software keeps running.',
        )}
      />
      <LicenseTrustRootNotice state={trustRootState} t={t} />
      <LicenseNoticeList notices={status.notices} t={t} />
      <div className="stack">
        <LicenseSummary status={status} t={t} />
        <LicenseAdvisories advisories={advisories} t={t} />
        <Card asChild>
          <section className="card" aria-labelledby="license-install">
            <h2 id="license-install">{t('Install a signed document')}</h2>
            {can(context.role, 'license.manage') ? (
              <>
                <p>
                  {t(
                    'A license, a maintenance statement, an advisory or a support policy. A file that does not verify changes nothing.',
                  )}
                </p>
                <ClientWords t={t} areas={['license-install']}>
                  <LicenseInstallForm organizationId={organizationId} />
                </ClientWords>
              </>
            ) : (
              <p className="muted" data-denied="license-install">
                {t('You can read this page. Only an owner can install a signed document.')}
              </p>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
