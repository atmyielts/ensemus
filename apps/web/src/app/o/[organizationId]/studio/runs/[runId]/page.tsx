import { Label } from '@/components/ui/label';
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import { getProcessRun } from '@ensemus/application/process-runs';
import Link from 'next/link';
import {
  ActionLink,
  BackLink,
  Empty,
  ErrorNotice,
  PageHead,
  formatDateTime,
} from '@/components/ui';
import { ResourceRefresh } from '@/components/resource-refresh';
import { SubmitButton } from '@/components/submit-button';
import { ClientWords } from '@/components/client-words';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { ProcessStepList } from '@/components/studio/process-step-list';
import {
  readyMadeText,
  runStatusNames,
  runCodeText,
  runCostText,
  liveRun,
} from '@/lib/process-run-present';
import { getText, titled } from '@/server/language';
import { requireTenant, orNotFound } from '@/server/tenant';
import { webProductPorts } from '@/server/product-ports';
import { stopWorkflowRunAction } from '@/server/process-run-actions';
export const generateMetadata = titled('Workflow progress');
export default async function ProcessRunPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; runId: string }>;
  searchParams: Promise<{ error?: string; stop?: string; proposal?: string }>;
}) {
  const t = await getText();
  const { organizationId, runId } = await params,
    { database, context } = await requireTenant(organizationId),
    base = `/o/${organizationId}`,
    query = await searchParams;
  let run: Awaited<ReturnType<typeof getProcessRun>>;
  try {
    run = await orNotFound(getProcessRun(database, context, webProductPorts(), runId));
  } catch (error) {
    if (!(error instanceof AppError && error.code === 'CAPABILITY_UNAVAILABLE')) throw error;
    return (
      <>
        <BackLink href={`${base}/studio/runs`}>{t('Workflow runs')}</BackLink>
        <PageHead title={t('Workflow history unavailable')} />
        <Empty
          action={
            <ActionLink href={`${base}/studio/runs/${runId}`}>
              {t('Refresh workflow status')}
            </ActionLink>
          }
        >
          {t(
            'We could not verify this workflow’s saved history. Ask an administrator to review it before continuing.',
          )}
        </Empty>
      </>
    );
  }
  const tone =
    run.status === 'failed'
      ? 'bad'
      : run.status === 'completed'
        ? 'done'
        : run.status === 'cancelled'
          ? ''
          : 'active';
  return (
    <OneActionAtATime>
      <BackLink href={`${base}/studio/runs`}>{t('Workflow runs')}</BackLink>
      <PageHead
        title={run.title}
        description={t.parts('{name} · Started {date}', {
          name: readyMadeText(run.processName, t),
          date: formatDateTime(run.createdAt, t.language),
        })}
        actions={
          <ActionLink href={`${base}/work/${run.rootWorkUnitId}`} variant="secondary">
            {t('Open workflow work')}
          </ActionLink>
        }
      />
      <ErrorNotice code={query.error} t={t} />
      {query.proposal === 'saved' && (
        <p className="notice good" role="status">
          {t(
            'The email was saved and is waiting for approval. Open the step’s outside action to follow its approval and delivery.',
          )}
        </p>
      )}
      {query.stop === 'requested' && (
        <p className="notice" role="status">
          {t(
            'Your stop request is recorded. Refresh to see when the workflow has stopped; an action already under way outside Ensemus may still need checking.',
          )}
        </p>
      )}
      <div className="detail-layout">
        <ClientWords t={t} areas={['workflow-email']}>
          <ProcessStepList organizationId={organizationId} run={run} t={t} />
        </ClientWords>

        <aside className="card" aria-labelledby="workflow-progress">
          <div className="spread">
            <h2 id="workflow-progress">{t('Progress')}</h2>
            <span className={`badge ${tone}`}>{t(runStatusNames[run.status])}</span>
          </div>
          {run.stopCode && <p className="notice gap-above">{runCodeText(run.stopCode, t)}</p>}
          <dl className="details gap-above-small">
            <div>
              <dt>{t('Started')}</dt>
              <dd>{formatDateTime(run.createdAt, t.language)}</dd>
            </div>
            {run.finishedAt && (
              <div>
                <dt>{t('Finished')}</dt>
                <dd>{formatDateTime(run.finishedAt, t.language)}</dd>
              </div>
            )}
            <div>
              <dt>{t('Cost')}</dt>
              <dd>{runCostText(run.cost, t)}</dd>
            </div>
          </dl>
          <ResourceRefresh active={liveRun(run.status)} />
          <p className="link-line divided">
            <Link href={`${base}/studio/runs/${run.id}`}>{t('Refresh workflow status')}</Link>
          </p>
          {run.canManage && liveRun(run.status) && run.stopCode !== 'STOP_REQUESTED' && (
            <section className="divided" aria-labelledby="stop-workflow">
              <h3 id="stop-workflow">{t('Stop further steps')}</h3>
              <p className="muted">
                <small>
                  {t(
                    'No new step will start. Something already under way outside Ensemus is not called back, and an unclear delivery is never marked as failed.',
                  )}
                </small>
              </p>
              <form action={stopWorkflowRunAction} className="fields gap-above-small">
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="runId" value={run.id} />
                <input type="hidden" name="version" value={run.version} />
                <input type="hidden" name="requestKey" value={randomUUID()} />
                <Label className="check">
                  <input type="checkbox" name="confirmed" value="yes" required />
                  {t('I want to stop further steps and review any action already in progress.')}
                </Label>
                <div>
                  <SubmitButton className="danger" working={t('Recording the stop request')}>
                    {t('Request stop')}
                  </SubmitButton>
                </div>
              </form>
            </section>
          )}
          <details className="divided">
            <summary>{t('Technical details')}</summary>
            <p className="gap-above-small">
              {t.parts('Run identifier: {identifier}', { identifier: <code>{run.id}</code> })}
            </p>
            <p>
              {t.parts('Workflow version identifier: {identifier}', {
                identifier: <code>{run.specId}</code>,
              })}
            </p>
            <p>{t('Record version: {version}', { version: run.version })}</p>
          </details>
        </aside>
      </div>
    </OneActionAtATime>
  );
}
