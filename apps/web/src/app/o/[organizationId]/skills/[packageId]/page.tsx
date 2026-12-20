import { getSkillPackage, idSchema, listSkillVersions } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import {
  BackLink,
  ClassificationBadge,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { verificationError } from '@/lib/skill-version-copy';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';
import { getSkillFeatureGate } from '@/server/skill-runtime';
import Link from 'next/link';
import { SkillBundleForm } from '../skill-bundle-form';
import { SkillPackageForm } from '../skill-package-form';

export const generateMetadata = titled('Skill package');

export default async function SkillPackagePage({
  params,
}: {
  params: Promise<{ organizationId: string; packageId: string }>;
}) {
  const t = await getText();
  const { organizationId, packageId } = await params;
  const id = idSchema.safeParse(packageId);
  if (!id.success) notFound();
  const { database, context } = await requireTenant(organizationId);
  const pkg = await orNotFound(getSkillPackage(database, context, id.data));
  const versions = await orNotFound(listSkillVersions(database, context, pkg.id));
  const canManage = can(context.role, 'skill.manage');
  const canUpload =
    canManage &&
    pkg.origin === 'tenant' &&
    pkg.state === 'active' &&
    (await getSkillFeatureGate().isEnabled(context, 'skill_catalog'));
  return (
    <>
      <BackLink href={`/o/${organizationId}/skills`}>{t('Skill catalog')}</BackLink>
      <PageHead
        title={pkg.displayName}
        description={<code className="font-mono wrap-anywhere">{pkg.name}</code>}
      />
      <section className="card" aria-label={t('Package status')}>
        <div className="row">
          <StatusBadge status={pkg.state} t={t} />
          <ClassificationBadge value={pkg.contentClassification} t={t} />
          <small>
            {pkg.origin === 'marketplace' ? t('From marketplace') : t('Workspace package')}
          </small>
        </div>
      </section>
      <section className="card" aria-labelledby="skill-package-versions">
        <h2 id="skill-package-versions">{t('Versions')}</h2>
        {versions.length ? (
          <ul className="list" role="list">
            {versions.map((entry) => (
              <li key={entry.id}>
                <div className="min-w-0">
                  <Link href={`/o/${organizationId}/skills/versions/${entry.id}`}>
                    {entry.semver
                      ? t('Version {number}', { number: entry.semver })
                      : t('Uploaded bundle')}
                  </Link>
                  <br />
                  <small>{formatDateTime(entry.uploadedAt, t.language)}</small>
                  {entry.rejectCode && (
                    <p className="muted">{t(verificationError(entry.rejectCode))}</p>
                  )}
                </div>
                <div className="row">
                  {entry.latestTest && (
                    <small>
                      {t('{passed} of {total} fixtures passed', {
                        passed: entry.latestTest.fixturesPassed,
                        total: entry.latestTest.fixturesTotal,
                      })}
                    </small>
                  )}
                  <StatusBadge status={entry.state === 'uploaded' ? 'queued' : entry.state} t={t} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">{t('No versions have been recorded for this package.')}</p>
        )}
        {canUpload && (
          <ClientWords t={t} areas={['skill-bundle']}>
            <SkillBundleForm organizationId={organizationId} packageId={pkg.id} />
          </ClientWords>
        )}
      </section>
      {canManage && (
        <section className="card" aria-labelledby="package-settings">
          <h2 id="package-settings">{t('Package settings')}</h2>
          <ClientWords t={t} areas={['skill-package']}>
            <SkillPackageForm organizationId={organizationId} pkg={pkg} />
          </ClientWords>
        </section>
      )}
    </>
  );
}
