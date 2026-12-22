import { canonicalId } from '@ensemus/application';
import { notFound } from 'next/navigation';
import { stopNotice, stopOutcomeFrom } from '@/components/assistants/present';
import { readRunPage } from '@/components/assistants/read';
import {
  AssistantsUnavailable,
  CheckAgain,
  RunFacts,
  RunSteps,
  RunTechnical,
  StopNoticeLine,
  StopRun,
} from '@/components/assistants/run-views';
import { BackLink, PageHead } from '@/components/ui';
import { webProductPorts } from '@/server/product-ports';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Assistant');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Reads the run on every visit, including straight after someone asks it to stop. Only the run decides whether
 * this page says stopped. Someone else's run answers NOT_FOUND from the port, and is the usual 404.
 */
export default async function AssistantRunPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; runId: string }>;
  searchParams: Promise<{ stop?: string | string[]; error?: string | string[] }>;
}) {
  const t = await getText();
  const { organizationId, runId: rawRunId } = await params;
  const { stop, error } = await searchParams;
  const { context } = await requireTenant(organizationId);
  if (!UUID.test(rawRunId)) notFound();
  const runId = canonicalId(rawRunId);
  const base = `/o/${organizationId}`;
  const back = <BackLink href={`${base}/assistants`}>{t('Assistant work')}</BackLink>;

  const state = await orNotFound(readRunPage(context, webProductPorts(), runId, t));

  if (state.kind === 'unavailable') {
    return (
      <>
        {back}
        <PageHead title={t('Assistant')} />
        <AssistantsUnavailable t={t} subject="run" workHref={`${base}/work`} />
      </>
    );
  }

  const { run } = state;
  const outcome = stopOutcomeFrom({ stop, error });
  return (
    <>
      {back}
      <PageHead
        title={run.workTitle}
        description={t('Handed to {name}', { name: run.agentName })}
        actions={
          !run.finished && (
            <CheckAgain
              t={t}
              action={`${base}/assistants/${runId}`}
              keepRequested={outcome?.kind === 'requested'}
            />
          )
        }
      />
      <StopNoticeLine notice={stopNotice(outcome, run, t)} />
      <div className="detail-layout">
        <div className="stack">
          <RunSteps t={t} run={run} />
          <RunTechnical t={t} run={run} />
        </div>
        <aside className="stack">
          <RunFacts t={t} run={run} workHref={`${base}/work/${run.workUnitId}`} />
          <StopRun t={t} run={run} organizationId={organizationId} />
        </aside>
      </div>
    </>
  );
}
