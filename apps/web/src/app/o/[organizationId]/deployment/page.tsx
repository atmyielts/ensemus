import { AppError, listResidencyRequirements } from '@ensemus/application';
import { hasRecentMfa } from '@ensemus/application/privileged';
import { interactiveSessionOf } from '@ensemus/database';
import type { IsolationAspect, IsolationAspectPosture } from '@ensemus/domain/tenancy';
import type { ResidencySurface, SurfacePosture } from '@ensemus/domain/residency';
import { notFound } from 'next/navigation';
import { formatDateTime, PageHead } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { readDeploymentPosture } from '@/server/deployment-posture';
import { requireTenant } from '@/server/tenant';
import { ResidencyRequirements } from './residency-requirements';

export const metadata = { title: 'Where your data is kept | Ensemus' };

const ASPECT_LABELS: Record<IsolationAspect, string> = {
  database: 'Database',
  network: 'Network',
  worker_pool: 'Background processing',
  temporal_namespace: 'Workflow records',
  object_store: 'File storage',
  backups: 'Backups',
  embeddings: 'Search index',
  telemetry: 'Monitoring records',
  key_encryption_key: 'Encryption keys',
};
const ISOLATION_LABELS: Record<IsolationAspectPosture['state'], string> = {
  passed: 'Checked for this version',
  failed: 'Did not pass its check',
  declared: 'Stated, not checked',
  unchecked: 'Not checked yet',
  stale: 'Checked for another version',
};
const SURFACE_LABELS: Record<ResidencySurface, string> = {
  storage: 'Storage',
  backups: 'Backups',
  support: 'Support access',
  embeddings: 'Search index',
  inference: 'AI models',
  telemetry: 'Monitoring records',
};
const RESIDENCY_LABELS: Record<SurfacePosture['state'], string> = {
  declared_in_region: 'Stays in your home region',
  declared_elsewhere: 'Uses other regions',
  undeclared: 'Region not confirmed',
};

export default async function DeploymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ residencyError?: string; residencySaved?: string }>;
}) {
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
        title="Where your data is kept"
        description="Which regions handle your company’s data, and how it is kept apart from other companies’. The regions are as stated by whoever runs Ensemus for you."
      />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="isolation-heading">
            <h2 id="isolation-heading">Kept apart from others</h2>
            <p>
              {profile.tier === 'dedicated'
                ? 'This Ensemus is set aside for your company alone.'
                : 'This Ensemus is shared with other companies, and each one can see only its own data.'}
            </p>
            {isolation.isolated && (
              <p>
                Every part that can be checked passed for this version, and the rest are stated by
                whoever runs Ensemus for you.
              </p>
            )}
            <ul className="list" aria-label="What is kept apart">
              {isolation.aspects.map((check) => (
                <li key={check.aspect}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="m-0">{ASPECT_LABELS[check.aspect]}</h3>
                    <Badge variant={check.state === 'failed' ? 'destructive' : 'secondary'}>
                      {ISOLATION_LABELS[check.state]}
                    </Badge>
                  </div>
                  {check.checkedAt && (
                    <div className="muted">Last recorded {formatDateTime(check.checkedAt)}</div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </Card>
        <Card asChild>
          <section className="card" aria-labelledby="residency-heading">
            <h2 id="residency-heading">Data regions</h2>
            <p>
              {residency.homeRegion ? (
                <>
                  Home region <strong>{residency.homeRegion}</strong>
                </>
              ) : (
                'No home region has been confirmed yet. Ask whoever runs Ensemus for you where your data is kept.'
              )}
            </p>
            {residency.allInRegion && <p>Everything listed here stays in your home region.</p>}
            <ul className="list" aria-label="Data handling regions">
              {residency.surfaces.map((surface) => (
                <li key={surface.surface}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="m-0">{SURFACE_LABELS[surface.surface]}</h3>
                    <Badge variant="secondary">{RESIDENCY_LABELS[surface.state]}</Badge>
                  </div>
                  {!!surface.regions.length && (
                    <div className="muted">Regions: {surface.regions.join(', ')}</div>
                  )}
                  {surface.evidenceRef && (
                    <div className="muted [overflow-wrap:anywhere]">
                      Where this is written down: {surface.evidenceRef}
                    </div>
                  )}
                  {!!surface.observedElsewhere.length && (
                    <div className="muted">
                      Also found in use: {surface.observedElsewhere.join(', ')}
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
        />
      </div>
    </>
  );
}
