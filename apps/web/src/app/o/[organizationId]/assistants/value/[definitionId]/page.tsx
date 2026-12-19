import { Card } from '@/components/ui/card';
import {
  TRACK_RECORD_DAYS,
  TRUST_RULES,
  getAssistantTrackRecord,
  type TrustStage,
} from '@ensemus/application/ai-track-record';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { BackLink, Empty, PageHead, formatDateTime } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { trackRecordReason } from '@/components/assistants/track-record';
import { phrases } from '@/lib/text';
import { orNotFound, requireTenant } from '@/server/tenant';
import { formatMicros } from '../../../work/[workUnitId]/run/run-view';

export const generateMetadata = titled('Assistant track record');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STAGES: Record<TrustStage, { label: string; tone: string; advice: string }> = phrases({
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
});

export default async function TrackRecordPage({
  params,
}: {
  params: Promise<{ organizationId: string; definitionId: string }>;
}) {
  const t = await getText();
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
      <BackLink href={`${base}/assistants/value`}>{t('What assistants did')}</BackLink>
      <PageHead
        title={t('{name}: track record', { name: assistantName })}
        description={t(
          'What each published version did in the last {days} days, on work you can see. A new version starts its own record, because it can behave differently.',
          { days: TRACK_RECORD_DAYS },
        )}
      />
      <p className="notice">
        {t(
          'This is advice, from the records. It never changes what the assistant may do on its own: anything it sends outside Ensemus still needs someone’s approval, whatever its record.',
        )}
      </p>
      <div className="stack">
        {versions.length === 0 ? (
          <Empty title={t('Not published yet')}>
            {t('This assistant has no published version.')}
          </Empty>
        ) : (
          versions.map((version) => {
            const stage = STAGES[version.stage];
            return (
              <Card asChild key={version.versionId}>
                <section
                  className="card"
                  aria-label={t('Version {number}', { number: version.versionNumber })}
                >
                  <div className="row">
                    <h2>{t('Version {number}', { number: version.versionNumber })}</h2>
                    <span className={`badge ${stage.tone}`}>{t(stage.label)}</span>
                  </div>
                  <p className="muted">
                    {t.parts('Published {date}', {
                      date: formatDateTime(version.publishedAt, t.language),
                    })}
                  </p>
                  <p>{t(stage.advice)}</p>
                  <ul>
                    {version.reasons.map((reason) => (
                      <li key={reason}>{trackRecordReason(reason, t)}</li>
                    ))}
                  </ul>
                  <dl className="facts">
                    <div>
                      <dt>{t('Runs')}</dt>
                      <dd>{version.runs}</dd>
                    </div>
                    <div>
                      <dt>{t('Finished with an answer that passed its checks')}</dt>
                      <dd>{version.finished}</dd>
                    </div>
                    <div>
                      <dt>{t('Not confirmed')}</dt>
                      <dd>{version.unconfirmed}</dd>
                    </div>
                    <div>
                      <dt>{t('Stopped by a person')}</dt>
                      <dd>{version.stoppedByPerson}</dd>
                    </div>
                    <div>
                      <dt>{t('Ended otherwise')}</dt>
                      <dd>{version.endedOtherwise}</dd>
                    </div>
                    <div>
                      <dt>{t('Requests turned down')}</dt>
                      <dd>
                        {t('{count} of {total}', {
                          count: version.approvalsTurnedDown,
                          total: version.approvalsAsked,
                        })}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('Recorded cost')}</dt>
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
            <h2 id="rules-heading">{t('How the stage is decided')}</h2>
            <ul>
              <li>
                {t.parts('{stage}: fewer than {count} runs have ended.', {
                  stage: <strong>{t('New')}</strong>,
                  count: TRUST_RULES.minimumRuns,
                })}
              </li>
              <li>
                {t.parts(
                  '{stage}: at least {count} runs have ended, and someone turned down one of its requests or stopped one of its runs.',
                  {
                    stage: <strong>{t('Needs attention')}</strong>,
                    count: TRUST_RULES.minimumRuns,
                  },
                )}
              </li>
              <li>
                {t.parts(
                  '{stage}: at least {count} runs have ended, at least {share}% of them finished with an answer that passed its checks, and nobody said no.',
                  {
                    stage: <strong>{t('Steady')}</strong>,
                    count: TRUST_RULES.steadyRuns,
                    share: Math.round(TRUST_RULES.steadyFinishedShare * 100),
                  },
                )}
              </li>
              <li>
                {t.parts('{stage}: anything in between.', {
                  stage: <strong>{t('Building a record')}</strong>,
                })}
              </li>
            </ul>
          </section>
        </Card>
      </div>
    </>
  );
}
