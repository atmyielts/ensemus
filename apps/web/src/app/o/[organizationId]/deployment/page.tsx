import { AppError, listResidencyRequirements } from '@ensemus/application';
import { hasRecentMfa } from '@ensemus/application/privileged';
import { interactiveSessionOf } from '@ensemus/database';
import type { IsolationAspect, IsolationAspectPosture } from '@ensemus/domain/tenancy';
import type { ResidencySurface, SurfacePosture } from '@ensemus/domain/residency';
import { notFound } from 'next/navigation';
import { formatDateTime, PageHead } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { phrases } from '@/lib/text';
import { readDeploymentPosture } from '@/server/deployment-posture';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { ResidencyRequirements } from './residency-requirements';

export const generateMetadata = titled('Where your data is kept');

const ASPECT_LABELS: Record<IsolationAspect, string> = phrases({
  database: 'Database',
  network: 'Network',
  worker_pool: 'Background processing',
  temporal_namespace: 'Workflow records',
  object_store: 'File storage',
  backups: 'Backups',
  embeddings: 'Search index',
  telemetry: 'Monitoring records',
  key_encryption_key: 'Encryption keys',
});
const ISOLATION_LABELS: Record<IsolationAspectPosture['state'], string> = phrases({
  passed: 'Checked for this version',
  failed: 'Did not pass its check',
  declared: 'Stated, not checked',
  unchecked: 'Not checked yet',
  stale: 'Checked for another version',
});
const SURFACE_LABELS: Record<ResidencySurface, string> = phrases({
  storage: 'Storage',
  backups: 'Backups',
  support: 'Support access',
  embeddings: 'Search index',
  inference: 'AI models',
  telemetry: 'Monitoring records',
});
const RESIDENCY_LABELS: Record<SurfacePosture['state'], string> = phrases({
  declared_in_region: 'Stays in your home region',
  declared_elsewhere: 'Uses other regions',
  undeclared: 'Region not confirmed',
});

export default async function DeploymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ residencyError?: string; residencySaved?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { database, context } = await requireTenant(organizationId);
  const { profile, isolation, residency } = await readDeploymentPosture(database, context).catch(
    (error) => {
      if (error instanceof AppError && error.code === 'NOT_FOUND') notFound();
      throw error;
    },
  );
  const [requirements, query] = await Promise.all([
    listResidencyRequirements(database, context),
    searchParams,
  ]);
  const owner = context.role === 'owner';
  const ready =
    owner && (residency.homeRegion !== null || requirements.length > 0)
      ? await hasRecentMfa(database, context, 'organization.manage', interactiveSessionOf(context))
      : false;
  return (
    <>
      <PageHead
        title={t('Where your data is kept')}
        description={t(
          'Which regions handle your company’s data, and how it is kept apart from other companies’. The regions are as stated by whoever runs Ensemus for you.',
        )}
      />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="isolation-heading">
            <h2 id="isolation-heading">{t('Kept apart from others')}</h2>
            <p>
              {profile.tier === 'dedicated'
                ? t('This Ensemus is set aside for your company alone.')
                : t(
                    'This Ensemus is shared with other companies, and each one can see only its own data.',
                  )}
            </p>
            {isolation.isolated && (
              <p>
                {t(
                  'Every part that can be checked passed for this version, and the rest are stated by whoever runs Ensemus for you.',
                )}
              </p>
            )}
            <ul className="list" aria-label={t('What is kept apart')}>
              {isolation.aspects.map((check) => (
                <li key={check.aspect}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="m-0">{t(ASPECT_LABELS[check.aspect])}</h3>
                    <Badge variant={check.state === 'failed' ? 'destructive' : 'secondary'}>
                      {t(ISOLATION_LABELS[check.state])}
                    </Badge>
                  </div>
                  {check.checkedAt && (
                    <div className="muted">
                      {t.parts('Last recorded {date}', {
                        date: formatDateTime(check.checkedAt, t.language),
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </Card>
        <Card asChild>
          <section className="card" aria-labelledby="residency-heading">
            <h2 id="residency-heading">{t('Data regions')}</h2>
            <p>
              {residency.homeRegion
                ? t.parts('Home region {region}', {
                    region: <strong>{residency.homeRegion}</strong>,
                  })
                : t(
                    'No home region has been confirmed yet. Ask whoever runs Ensemus for you where your data is kept.',
                  )}
            </p>
            {residency.allInRegion && (
              <p>{t('Everything listed here stays in your home region.')}</p>
            )}
            <ul className="list" aria-label={t('Data handling regions')}>
              {residency.surfaces.map((surface) => (
                <li key={surface.surface}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="m-0">{t(SURFACE_LABELS[surface.surface])}</h3>
                    <Badge variant="secondary">{t(RESIDENCY_LABELS[surface.state])}</Badge>
                  </div>
                  {!!surface.regions.length && (
                    <div className="muted">
                      {t('Regions: {regions}', { regions: surface.regions.join(', ') })}
                    </div>
                  )}
                  {surface.evidenceRef && (
                    <div className="muted [overflow-wrap:anywhere]">
                      {t('Where this is written down: {place}', { place: surface.evidenceRef })}
                    </div>
                  )}
                  {!!surface.observedElsewhere.length && (
                    <div className="muted">
                      {t('Also found in use: {regions}', {
                        regions: surface.observedElsewhere.join(', '),
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </Card>
        <ResidencyRequirements
          organizationId={organizationId}
          homeRegion={residency.homeRegion}
          requirements={requirements}
          owner={owner}
          ready={ready}
          error={query.residencyError}
          saved={query.residencySaved === '1'}
          t={t}
        />
      </div>
    </>
  );
}
