import { Card } from '@/components/ui/card';
import {
  TRACK_RECORD_DAYS,
  TRUST_RULES,
  getAssistantTrackRecord,
  type TrustStage,
} from '@ensemus/application/ai-track-record';
import { can } from '@ensemus/domain/policy';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BackLink, Empty, PageHead, formatDateTime } from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';
import { formatMicros } from '../../../work/[workUnitId]/run/run-view';

export const metadata: Metadata = { title: 'Assistant track record | Ensemus' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STAGES: Record<TrustStage, { label: string; tone: string; advice: string }> = {
  new: {
    label: 'New',
    tone: '',
    advice: 'Too few runs to say anything yet. Keep checking its work closely.',
  },
  building: {
    label: 'Building a record',
    tone: 'active',
    advice: 'It is mostly doing well. Keep checking its answers until it has a longer record.',
  },
  steady: {
    label: 'Steady',
    tone: 'done',
    advice:
      'Its record is good. You could let more people use it, or give it more of the same kind of work.',
  },
  needs_attention: {
    label: 'Needs attention',
    tone: 'attention',
    advice:
      'Someone said no to it. Look at those runs before giving it more work, and consider a new version.',
  },
};

export default async function TrackRecordPage({
  params,
}: {
  params: Promise<{ organizationId: string; definitionId: string }>;
}) {
  const { organizationId, definitionId } = await params;
  if (!UUID.test(definitionId)) notFound();
  const { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'agent.publish')) notFound();
  const { assistantName, versions } = await orNotFound(
    getAssistantTrackRecord(database, context, definitionId),
  );
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/assistants/value`}>What assistants did</BackLink>
      <PageHead
        title={`${assistantName}: track record`}
        description={`What each published version did in the last ${TRACK_RECORD_DAYS} days, on work you can see. A new version starts its own record, because it can behave differently.`}
      />
      <p className="notice">
        This is advice, from the records. It never changes what the assistant may do on its own:
        anything it sends outside Ensemus still needs someone’s approval, whatever its record.
      </p>
      <div className="stack">
        {versions.length === 0 ? (
          <Empty title="Not published yet">This assistant has no published version.</Empty>
        ) : (
          versions.map((version) => {
            const stage = STAGES[version.stage];
            return (
              <Card asChild key={version.versionId}>
                <section className="card" aria-label={`Version ${version.versionNumber}`}>
                  <div className="row">
                    <h2>Version {version.versionNumber}</h2>
                    <span className={`badge ${stage.tone}`}>{stage.label}</span>
                  </div>
                  <p className="muted">Published {formatDateTime(version.publishedAt)}</p>
                  <p>{stage.advice}</p>
                  <ul>
                    {version.reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                  <dl className="facts">
                    <div>
                      <dt>Runs</dt>
                      <dd>{version.runs}</dd>
                    </div>
                    <div>
                      <dt>Finished with an answer that passed its checks</dt>
                      <dd>{version.finished}</dd>
                    </div>
                    <div>
                      <dt>Not confirmed</dt>
                      <dd>{version.unconfirmed}</dd>
                    </div>
                    <div>
                      <dt>Stopped by a person</dt>
                      <dd>{version.stoppedByPerson}</dd>
                    </div>
                    <div>
                      <dt>Ended otherwise</dt>
                      <dd>{version.endedOtherwise}</dd>
                    </div>
                    <div>
                      <dt>Requests turned down</dt>
                      <dd>
                        {version.approvalsTurnedDown} of {version.approvalsAsked}
                      </dd>
                    </div>
                    <div>
                      <dt>Recorded cost</dt>
                      <dd>{formatMicros(version.costMicros)}</dd>
                    </div>
                  </dl>
                </section>
              </Card>
            );
          })
        )}
        <Card asChild>
          <section className="card" aria-labelledby="rules-heading">
            <h2 id="rules-heading">How the stage is decided</h2>
            <ul>
              <li>
                <strong>New</strong>: fewer than {TRUST_RULES.minimumRuns} runs have ended.
              </li>
              <li>
                <strong>Needs attention</strong>: at least {TRUST_RULES.minimumRuns} runs have
                ended, and someone turned down one of its requests or stopped one of its runs.
              </li>
              <li>
                <strong>Steady</strong>: at least {TRUST_RULES.steadyRuns} runs have ended, at least{' '}
                {Math.round(TRUST_RULES.steadyFinishedShare * 100)}% of them finished with an answer
                that passed its checks, and nobody said no.
              </li>
              <li>
                <strong>Building a record</strong>: anything in between.
              </li>
            </ul>
          </section>
        </Card>
      </div>
    </>
  );
}
