import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { randomUUID } from 'node:crypto';
import { listDirectory } from '@ensemus/application';
import {
  decideControl,
  getRunReadiness,
  listRunnableAgents,
  mayControlRun,
  workStartRefusal,
} from '@ensemus/application/ai-run-control';
import { getRunTimeline, type RunSummary } from '@ensemus/application/ai-timeline';
import { RUN_CONTROL_KINDS, type RunControlKind } from '@ensemus/domain/ai';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { NoAssistantYet } from '@/components/assistant/no-assistant-yet';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import {
  BackLink,
  ClassificationBadge,
  Empty,
  ErrorNotice,
  formatDateTime,
  PageHead,
} from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';
import { controlRunAction, startRunAction } from './actions';
import {
  costLine,
  isLiveStatus,
  pendingNote,
  runSignature,
  runStatusWords,
  stepLabel,
  stepNote,
  stepStateWords,
  stopReason,
} from './run-view';
import { RunWatcher } from './run-watcher';
import { getText, titled } from '@/server/language';
import { phrases, type Text } from '@/lib/text';
import { ClientWords } from '@/components/client-words';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const generateMetadata = titled('Assistant activity');

const CONTROL_LABEL: Record<RunControlKind, string> = phrases({
  stop: 'Stop this run',
  pause: 'Pause',
  resume: 'Resume',
});

const when = (iso: string, t: Text) => formatDateTime(new Date(iso), t.language);

function RunBadge({ t, status }: { t: Text; status: string }) {
  const { label, tone } = runStatusWords(status);
  return <span className={`badge ${tone}`}>{t(label)}</span>;
}

function StartForm({
  t,
  organizationId,
  workUnitId,
  agents,
  again,
}: {
  t: Text;
  organizationId: string;
  workUnitId: string;
  agents: readonly { versionId: string; name: string; versionNumber: number }[];
  again: boolean;
}) {
  return (
    <form className="fields" action={startRunAction}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="workUnitId" value={workUnitId} />
      <input type="hidden" name="requestKey" value={randomUUID()} />
      <Label>
        {t('Assistant')}
        <NativeSelect name="agentVersionId" required>
          {agents.map((agent) => (
            <option key={agent.versionId} value={agent.versionId}>
              {t('{name} (version {versionNumber})', {
                name: agent.name,
                versionNumber: agent.versionNumber,
              })}
            </option>
          ))}
        </NativeSelect>
      </Label>
      <p className="muted">
        {t(
          'It works with your access and no more, within the limits set when it was published. Anything it wants to send outside Ensemus needs someone’s approval first.',
        )}
      </p>
      <div>
        <SubmitButton working={t('Starting')}>
          {again ? t('Start a new run') : t('Start a run')}
        </SubmitButton>
      </div>
    </form>
  );
}

function RunFacts({ t, run, startedBy }: { t: Text; run: RunSummary; startedBy: string }) {
  const { view } = run;
  const cost = costLine(view.cost_micros, view.cost_is_estimate);
  return (
    <dl className="facts">
      <div>
        <dt>{t('Status')}</dt>
        <dd>
          <RunBadge t={t} status={view.status} />
        </dd>
      </div>
      <div>
        <dt>{t('Assistant')}</dt>
        <dd>
          {t('{name} (version {versionNumber})', {
            name: run.agentName,
            versionNumber: run.versionNumber,
          })}
        </dd>
      </div>
      <div>
        <dt>{t('Started by')}</dt>
        <dd>{startedBy}</dd>
      </div>
      <div>
        <dt>{t('Who can see what it has read')}</dt>
        <dd>
          <ClassificationBadge value={view.effective_classification} t={t} />
        </dd>
      </div>
      <div>
        <dt>{t(cost.label)}</dt>
        <dd>
          {cost.amount}
          {cost.note && <span className="muted"> {t(cost.note)}</span>}
        </dd>
      </div>
      <div>
        <dt>{t('Requested')}</dt>
        <dd>{when(view.created_at, t)}</dd>
      </div>
      {view.ended_at && (
        <div>
          <dt>{t('Ended')}</dt>
          <dd>{when(view.ended_at, t)}</dd>
        </div>
      )}
    </dl>
  );
}

/** Counts a builder looks for, kept out of the way of everyone else. */
function RunCounts({ t, run }: { t: Text; run: RunSummary }) {
  const { view } = run;
  return (
    <details className="gap-above">
      <summary>{t('Technical details')}</summary>
      <dl className="facts gap-above">
        <div>
          <dt>{t('Model steps')}</dt>
          <dd>{view.model_turns}</dd>
        </div>
        <div>
          <dt>{t('Tool uses')}</dt>
          <dd>{view.tool_calls}</dd>
        </div>
        <div>
          <dt>{t('Tokens in and out')}</dt>
          <dd>
            {t('{input} in, {output} out', {
              input: view.input_tokens,
              output: view.output_tokens,
            })}
          </dd>
        </div>
      </dl>
    </details>
  );
}

export default async function AgentRunPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
  searchParams: Promise<{ error?: string; run?: string }>;
}) {
  const t = await getText();
  const { organizationId, workUnitId } = await params;
  const { error, run: askedFor } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (!UUID.test(workUnitId)) notFound();
  if (askedFor !== undefined && !UUID.test(askedFor)) notFound();
  const timeline = await orNotFound(
    getRunTimeline(database, context, workUnitId, askedFor ? { runId: askedFor } : {}),
  );
  // The page arrives whole, like every other. Streaming the second half let the browser hold two copies
  // of it for a moment, and hydrate one against the other.
  const { work, runs, selected, steps, latestControl, pendingApprovalId } = timeline;

  const page = `/o/${organizationId}/work/${work.id}/run`;
  const anyLive = runs.some((run) => isLiveStatus(run.view.status));
  const couldStart = can(context.role, 'agent.run') && timeline.canChangeWork && !anyLive;
  const mayStart = couldStart && workStartRefusal(work) === null;
  const [readiness, agents, members] = await Promise.all([
    mayStart ? getRunReadiness(database, context) : null,
    mayStart ? listRunnableAgents(database, context) : [],
    selected ? listDirectory(database, context) : [],
  ]);
  const startedBy = selected
    ? (members.find((member) => member.membershipId === selected.initiatorMembershipId)?.name ??
      t('Someone no longer here'))
    : '';

  const live = selected ? isLiveStatus(selected.view.status) : false;
  const newest = runs[0]?.view.id;
  const latest = selected?.view.id === newest ? selected : null;
  const words = selected ? runStatusWords(selected.view.status) : null;
  const pending = selected ? pendingNote(selected.view.status, latestControl) : null;
  const controls = selected
    ? RUN_CONTROL_KINDS.filter(
        (kind) =>
          mayControlRun(context, selected, kind) &&
          decideControl(selected.view.status, latestControl, kind) === 'record',
      )
    : [];
  const earlier = runs.filter((run) => run.view.id !== selected?.view.id);
  const start = mayStart ? (
    agents.length > 0 ? (
      <>
        {readiness && (
          <NoAssistantYet
            t={t}
            base={`/o/${organizationId}`}
            role={context.role}
            readiness={readiness}
          />
        )}
        <StartForm
          t={t}
          organizationId={organizationId}
          workUnitId={work.id}
          agents={agents}
          again={runs.length > 0}
        />
      </>
    ) : (
      <NoAssistantYet t={t} base={`/o/${organizationId}`} role={context.role} />
    )
  ) : null;

  return (
    <>
      <BackLink href={`/o/${organizationId}/work/${work.id}`}>{t('Back to the work')}</BackLink>
      <PageHead
        title={t('Assistant activity')}
        description={t('What assistants have done on “{title}”, and starting a new run.', {
          title: work.title,
        })}
      />
      <ErrorNotice code={error} t={t} />
      <div className="stack">
        {selected && words ? (
          <Card asChild>
            <section className="card" aria-labelledby="run-heading">
              <h2 id="run-heading">
                {live ? t('This run') : selected === latest ? t('Last run') : t('An earlier run')}
              </h2>
              {live && (
                <ClientWords t={t} areas={['run']}>
                  <RunWatcher
                    runUrl={`/api/v1/organizations/${organizationId}/agent-runs/${selected.view.id}`}
                    stepsUrl={`/api/v1/organizations/${organizationId}/agent-runs/${selected.view.id}/steps`}
                    signature={runSignature(selected.view, steps)}
                  />
                </ClientWords>
              )}
              <p>{t(words.note)}</p>
              {selected.view.stop_code && <p>{t(stopReason(selected.view.stop_code))}</p>}
              {pendingApprovalId && (
                <p>
                  <Link href={`/o/${organizationId}/approvals/${pendingApprovalId}`}>
                    {t('Open the approval it is waiting for')}
                  </Link>
                </p>
              )}
              {!live && (
                <p>
                  {t.parts('Anything it saved is with {link}.', {
                    link: (
                      <Link href={`/o/${organizationId}/work/${work.id}`}>
                        {t('the work’s files')}
                      </Link>
                    ),
                  })}
                  {couldStart &&
                    !mayStart &&
                    ` ${t('Another run can start once someone has checked the result and moved the work back to in progress.')}`}
                </p>
              )}
              {pending && (
                <p className="notice warn" role="status">
                  {t(pending)}
                </p>
              )}
              <RunFacts t={t} run={selected} startedBy={startedBy} />
              <RunCounts t={t} run={selected} />
              {controls.length > 0 && (
                <div className="row gap-above">
                  {controls.map((kind) => (
                    <form key={kind} action={controlRunAction}>
                      <input type="hidden" name="organizationId" value={organizationId} />
                      <input type="hidden" name="workUnitId" value={work.id} />
                      <input type="hidden" name="agentRunId" value={selected.view.id} />
                      <input type="hidden" name="kind" value={kind} />
                      <SubmitButton
                        className={kind === 'stop' ? 'danger' : 'secondary'}
                        working={t('Recording that')}
                      >
                        {t(CONTROL_LABEL[kind])}
                      </SubmitButton>
                    </form>
                  ))}
                </div>
              )}
              {live && (
                <p className="muted gap-above">
                  {t.parts('This page keeps itself up to date. {link}', {
                    link: <Link href={page}>{t('Check again')}</Link>,
                  })}
                </p>
              )}
            </section>
          </Card>
        ) : (
          <Empty title={t('Nothing has run yet')}>
            {t('No assistant has run on this work yet.')}
            {start && ` ${t('You can start one below.')}`}
          </Empty>
        )}

        {selected && (
          <Card asChild>
            <section className="card" aria-labelledby="steps-heading">
              <h2 id="steps-heading">{t('What it did')}</h2>
              <p className="muted">
                {t(
                  'This shows what kind of step each one was. What the model read and wrote is not kept here, and it is deleted when the run ends.',
                )}
              </p>
              {steps.length === 0 ? (
                <Empty>{t('No steps yet.')}</Empty>
              ) : (
                <ol className="list">
                  {steps.map((step) => {
                    const note = stepNote(step);
                    return (
                      <li key={step.step_number} className="block">
                        <div className="row">
                          <span>{t(stepLabel(step.label_code))}</span>
                          <span className="muted">{t(stepStateWords(step.state, live))}</span>
                          <span className="muted">{when(step.started_at, t)}</span>
                        </div>
                        {note && <p className="muted">{t(note)}</p>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </Card>
        )}

        {start && (
          <Card asChild>
            <section className="card" aria-labelledby="start-heading">
              <h2 id="start-heading">{runs.length > 0 ? t('Try again') : t('Start')}</h2>
              {start}
            </section>
          </Card>
        )}

        {earlier.length > 0 && (
          <Card asChild>
            <section className="card" aria-labelledby="earlier-heading">
              <h2 id="earlier-heading">{t('Other runs on this work')}</h2>
              <ul className="list">
                {earlier.map((run) => (
                  <li key={run.view.id}>
                    <Link href={`${page}?run=${run.view.id}`}>
                      {t.parts('{name}, requested {when}', {
                        name: run.agentName,
                        when: when(run.view.created_at, t),
                      })}
                    </Link>
                    <RunBadge t={t} status={run.view.status} />
                  </li>
                ))}
              </ul>
            </section>
          </Card>
        )}

        <Card asChild>
          {/* Not labelled by its heading: a region named "Ask an assistant" would also answer to the
              start form's "Assistant" label. */}
          <section className="card">
            <h2>{t('Ask an assistant')}</h2>
            <p>
              <Link href={`/o/${organizationId}/work/${work.id}/chat`}>
                {t('Tell an assistant what you need, in your own words')}
              </Link>
            </p>
          </section>
        </Card>
      </div>
    </>
  );
}
