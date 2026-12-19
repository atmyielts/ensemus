import { Card } from '@/components/ui/card';
import { ResourceRefresh } from '@/components/resource-refresh';
import { getPurgeStatus } from '@ensemus/application/knowledge/purge';
import Link from 'next/link';
import { PageHead, StatusBadge, BackLink, formatDateTime } from '@/components/ui';
import { removalReason } from '@/lib/reason-words';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
export const generateMetadata = titled('Source removal');
const COUNTED: Record<string, string> = phrases({
  documents: 'Documents',
  chunks: 'Source passages',
  embeddings: 'Search vectors',
  facts: 'Facts removed or invalidated',
  blobs: 'Source files',
  blobsAbsent: 'Source files already gone before removal',
  transcripts: 'Run transcripts',
  artifacts: 'Generated files',
  workUnits: 'Copied work redacted',
  workUnitsRemaining: 'Copied work awaiting removal',
  workControlProofsRemaining: 'Run closures awaiting confirmation',
  unprovenWorkUnits: 'Older delegated work awaiting verification',
});
export default async function PurgePage({
  params,
}: {
  params: Promise<{ organizationId: string; sourceId: string }>;
}) {
  const { organizationId, sourceId } = await params,
    { context, database } = await requireTenant(organizationId),
    job = await orNotFound(getPurgeStatus(database, context, sourceId)),
    t = await getText();
  return (
    <>
      <div>
        <BackLink href={`/o/${organizationId}/knowledge`}>{t('Back to sources')}</BackLink>
        <PageHead
          title={t('Source removal')}
          description={t(
            'Nobody can read this document any more. Below is what has been confirmed removed so far.',
          )}
        />
      </div>
      <p className="row">
        <StatusBadge status={job.state} t={t} />
      </p>
      <ResourceRefresh active={['pending', 'running'].includes(job.state)} />
      <p className={job.state === 'completed' ? 'notice good' : 'notice'}>
        {t(
          job.state === 'completed'
            ? 'The worker confirmed removal of the source projections, related transcripts, generated files and copied work for this source. Retained audit records contain IDs and hashes.'
            : job.priorCompletedAt !== null
              ? 'Verification is required again for copied work and run closures. Earlier confirmed removal counts are retained; any unknown work or control proof still prevents completion.'
              : job.counts.unprovenWorkUnits !== null && job.counts.unprovenWorkUnits > 0
                ? 'Some older delegated work still needs an administrator to verify its removal. The source remains closed.'
                : job.heldArtifacts
                  ? 'Some generated files are on hold. Removal cannot be confirmed while those holds apply.'
                  : job.retryExhausted
                    ? 'Automatic repair has reached its limit. An administrator needs to investigate; the source remains closed.'
                    : 'Removal is still being checked. Unknown writes, storage failures or unavailable workers prevent a completed result.',
        )}
      </p>
      <Card asChild>
        <section className="card" aria-labelledby="removal-heading">
          <h2 id="removal-heading">{t('What has been removed')}</h2>
          <dl className="details">
            {Object.entries(job.counts).map(([name, count]) => (
              <div key={name}>
                <dt>
                  {name === 'answers'
                    ? t('Answers', undefined, 'removed')
                    : t(COUNTED[name] ?? name)}
                </dt>
                <dd>{count === null ? t('Not yet confirmed') : count}</dd>
              </div>
            ))}
            <div>
              <dt>{t('Files on hold')}</dt>
              <dd>{job.heldArtifacts}</dd>
            </div>
            <div>
              <dt>{t('Requested')}</dt>
              <dd>{formatDateTime(job.requestedAt, t.language)}</dd>
            </div>
            {job.priorCompletedAt && (
              <div>
                <dt>{t('Earlier source verification')}</dt>
                <dd>{formatDateTime(job.priorCompletedAt, t.language)}</dd>
              </div>
            )}
            {job.completedAt && (
              <div>
                <dt>{t('Confirmed')}</dt>
                <dd>{formatDateTime(job.completedAt, t.language)}</dd>
              </div>
            )}
            {job.nextRetryAt && (
              <div>
                <dt>{t('Next scheduled check')}</dt>
                <dd>{formatDateTime(job.nextRetryAt, t.language)}</dd>
              </div>
            )}
          </dl>
        </section>
      </Card>
      {job.lastErrorCode && <p className="notice warn">{t(removalReason(job.lastErrorCode))}</p>}
      <p>
        <Link
          className="button secondary"
          href={`/o/${organizationId}/knowledge/sources/${sourceId}/purge`}
        >
          {t('Check progress')}
        </Link>
      </p>
    </>
  );
}
