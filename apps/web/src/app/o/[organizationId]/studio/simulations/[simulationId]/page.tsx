import { Card } from '@/components/ui/card';
import { AppError } from '@ensemus/application';
import { describeAgentSkills } from '@ensemus/application/ai-agent-skills';
import { getRehearsedSkillIds, getSimulation } from '@ensemus/application/simulations';
import { getAgentDraft } from '@ensemus/application/agent-drafts';
import { getProcessDraft } from '@ensemus/application/process-specs';
import { findBundledWorkflow } from '@ensemus/packs/bundled';
import Link from 'next/link';
import {
  ActionLink,
  BackLink,
  Empty,
  PageHead,
  StatusBadge,
  formatDateTime,
} from '@/components/ui';
import { ResourceRefresh } from '@/components/resource-refresh';
import { SkillList } from '@/components/studio/skill-list';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
import { webProductPorts } from '@/server/product-ports';
import { rehearsalReason } from '@/lib/reason-words';
import { phrases } from '@/lib/text';
import { studioScenarioName, studioToolName } from '@/lib/studio-present';

export const generateMetadata = titled('Rehearsal report');
/** Where the report leads back to, as a link at the top and as one at the side. */
const PARENTS = phrases({
  studio: ['Automation Studio', 'Return to automation studio'],
  assistant: ['Assistant draft', 'Return to assistant draft'],
  workflow: ['Workflow draft', 'Return to workflow draft'],
  setup: ['Company setup', 'Return to company setup'],
  catalog: [
    'Company setup and the current catalog',
    'Return to company setup and the current catalog',
  ],
} as const);
const DECISIONS = phrases({
  allowed: 'Allowed',
  needs_approval: 'Would wait for a person to approve',
  denied: 'Stopped by a rule',
  would_write_outside: 'Would propose a change outside Ensemus',
});

export default async function SimulationPage({
  params,
}: {
  params: Promise<{ organizationId: string; simulationId: string }>;
}) {
  const t = await getText();
  const { organizationId, simulationId } = await params;
  const { database, context } = await requireStudio(organizationId);
  const run = await studioRead(getSimulation(database, context, simulationId));
  const skills =
    run.subjectKind === 'agent_draft'
      ? await studioRead(
          getRehearsedSkillIds(database, context, run.id).then((ids) =>
            describeAgentSkills(database, context, ids),
          ),
        )
      : null;
  const base = `/o/${organizationId}/studio`;
  let parent = base,
    parentKind: keyof typeof PARENTS = 'studio',
    currentHash: string | null = null,
    currentUnavailable = false;
  const stepLabels: Record<string, string> = {};
  if (run.subjectKind === 'agent_draft' && run.subjectId) {
    const current = await studioRead(getAgentDraft(database, context, run.subjectId));
    parent = `${base}/agents/${current.id}`;
    parentKind = 'assistant';
    currentHash = current.specSha256;
  } else if (run.subjectKind === 'process_draft' && run.subjectId) {
    try {
      const current = await studioRead(
        getProcessDraft(database, context, webProductPorts(), run.subjectId),
      );
      parent = `${base}/workflows/${current.id}`;
      parentKind = 'workflow';
      currentHash = current.specSha256;
      if (current.issues.length) currentUnavailable = true;
      else if (currentHash === run.subjectSha256)
        for (const node of current.graph.nodes) stepLabels[node.id] = node.label;
    } catch (error) {
      if (
        error instanceof AppError &&
        ['CAPABILITY_UNAVAILABLE', 'GRAPH_INVALID', 'DRAFT_INVALID'].includes(error.code)
      )
        currentUnavailable = true;
      else throw error;
    }
  } else if (run.subjectKind === 'bundled_workflow') {
    parent = `/o/${organizationId}/get-started`;
    parentKind = 'setup';
    const bundle = run.subjectKey ? findBundledWorkflow(run.subjectKey) : undefined;
    // Catalog labels can change; use the saved report's generic step numbering instead of inventing a
    // historical name from today's module. The setup DAL separately validates the current exact hash.
    if (bundle) parentKind = 'catalog';
  }
  const report = run.report;
  const reportMatches =
    report?.subjectSha256 === run.subjectSha256 && report.scenarioKey === run.scenarioKey;
  const usable = Boolean(
    reportMatches &&
    ((run.status === 'passed' && report?.outcome === 'passed') ||
      (run.status === 'failed' && report?.outcome === 'failed')),
  );
  const status = run.status === 'passed' && !usable ? 'errored' : run.status;
  const stale =
    !currentUnavailable &&
    run.subjectKind !== 'bundled_workflow' &&
    currentHash !== run.subjectSha256;
  const waiting = run.status === 'queued' || run.status === 'running';
  const [parentLabel, returnLabel] = PARENTS[parentKind];
  return (
    <>
      <BackLink href={parent}>{t(parentLabel)}</BackLink>
      <PageHead
        title={t('Rehearsal report')}
        description={t(studioScenarioName(run.scenarioKey))}
      />
      <p className="notice">
        {t(
          'This was a practice run with made-up examples. No AI model was called, nothing was sent and nothing outside Ensemus changed.',
        )}
      </p>
      {stale && (
        <p className="notice warn">
          {t(
            'The draft has changed since this rehearsal, so it says nothing about the current version. Go back to the draft and rehearse it again.',
          )}
        </p>
      )}
      {currentUnavailable && (
        <p className="notice warn">
          {t(
            'The current workflow could not be checked here. This report is history only and does not make the workflow ready to publish.',
          )}
        </p>
      )}
      <div className="detail-layout">
        <div className="stack">
          {waiting ? (
            <Card asChild>
              <section className="card" aria-labelledby="rehearsal-waiting">
                <h2 id="rehearsal-waiting">
                  {t(run.status === 'queued' ? 'Waiting to start' : 'The rehearsal is running')}
                </h2>
                <p className="muted">
                  {t(
                    'There is no result yet, and a rehearsal that has not finished never counts as passed.',
                  )}
                </p>
                <ResourceRefresh active />
                <p className="link-line gap-above">
                  <Link href={`${base}/simulations/${run.id}`}>{t('Refresh this report')}</Link>
                </p>
              </section>
            </Card>
          ) : usable && report ? (
            <Card asChild>
              <section className="card" aria-labelledby="rehearsal-outcome">
                <h2 id="rehearsal-outcome">
                  {t(
                    report.outcome === 'passed'
                      ? 'The rehearsal passed'
                      : 'The rehearsal found problems',
                  )}
                </h2>
                <p className="muted">
                  {t(
                    report.outcome === 'passed'
                      ? 'Every step behaved as your rules say it should. Some steps are meant to be stopped, such as a hostile instruction hidden in a document.'
                      : 'At least one step did not behave as your rules say it should. Look at the draft again before you rehearse it once more.',
                  )}
                </p>
                <dl className="facts gap-above">
                  <div>
                    <dt>{t('Approvals it would need')}</dt>
                    <dd>{report.approvalsNeeded}</dd>
                  </div>
                  <div>
                    <dt>{t('Model replies')}</dt>
                    <dd>
                      {t('{used} of {allowed}', {
                        used: report.limits.turnsUsed,
                        allowed: report.limits.turnsAllowed,
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt>{t('Ability uses')}</dt>
                    <dd>
                      {t('{used} of {allowed}', {
                        used: report.limits.toolCallsUsed,
                        allowed: report.limits.toolCallsAllowed,
                      })}
                    </dd>
                  </div>
                </dl>
                <h3 className="gap-above-large">{t('Step by step')}</h3>
                <ol className="list" aria-label={t('Synthetic rehearsal steps')}>
                  {report.steps.map((step) => (
                    <li key={step.index}>
                      <span>
                        <strong>
                          {step.subject === 'model'
                            ? t('The AI model answers')
                            : step.subject === 'finish'
                              ? t('Finish, with what shows it is done')
                              : (stepLabels[step.subject] ??
                                (studioToolName(step.subject) !== step.subject
                                  ? t(studioToolName(step.subject))
                                  : t('Step {number}', { number: step.index + 1 })))}
                        </strong>
                        <br />
                        <small>
                          {step.subject !== 'model' && `${t(DECISIONS[step.decision])}. `}
                          {t(rehearsalReason(step.reasonCode))}
                        </small>
                      </span>
                    </li>
                  ))}
                </ol>
                {report.failureCodes.length > 0 && (
                  <>
                    <h3 className="gap-above-large">{t('What went wrong')}</h3>
                    <ul>
                      {report.failureCodes.map((code, index) => (
                        <li key={`${index}-${code}`}>{t(rehearsalReason(code))}</li>
                      ))}
                    </ul>
                  </>
                )}
                <h3 className="gap-above-large">{t('Changes outside Ensemus')}</h3>
                {report.wouldWriteOutside.length ? (
                  <>
                    <p className="muted">{t('These were only described; none was carried out.')}</p>
                    <ul>
                      {report.wouldWriteOutside.map((tool, index) => (
                        <li key={`${index}-${tool}`}>{t(studioToolName(tool))}</li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="muted">{t('None.')}</p>
                )}
              </section>
            </Card>
          ) : (
            <Empty
              title={t('No usable result')}
              action={
                <ActionLink href={parent} variant="secondary">
                  {t('Back to the draft')}
                </ActionLink>
              }
            >
              {t(
                'The result is missing, incomplete or does not match this version, so it does not count as passed. Rehearse the draft again.',
              )}
            </Empty>
          )}
        </div>

        <aside className="card" aria-labelledby="rehearsal-summary">
          <div className="spread">
            <h2 id="rehearsal-summary">{t('Summary')}</h2>
            <StatusBadge status={status} t={t} />
          </div>
          <dl className="details gap-above-small">
            <div>
              <dt>{t('Requested')}</dt>
              <dd>{formatDateTime(run.createdAt, t.language)}</dd>
            </div>
            {run.finishedAt && (
              <div>
                <dt>{t('Finished')}</dt>
                <dd>{formatDateTime(run.finishedAt, t.language)}</dd>
              </div>
            )}
          </dl>
          {skills && (
            <div className="divided">
              <h3>{t('Skills this assistant will have')}</h3>
              <SkillList t={t} skills={skills} />
              {skills.length > 0 && (
                <p className="muted">
                  <small>
                    {t(
                      'The rehearsal did not read them, because no AI model was called. The checks on a real model, before it is published, do include them.',
                    )}
                  </small>
                </p>
              )}
            </div>
          )}
          <ul className="studio-links divided">
            <li className="link-line">
              <Link href={`${base}/simulations/${run.id}`}>{t('Refresh the report')}</Link>
            </li>
            <li className="link-line">
              <Link href={parent}>{t(returnLabel)}</Link>
            </li>
          </ul>
          <details className="divided">
            <summary>{t('Technical details')}</summary>
            <dl className="details gap-above-small">
              <div>
                <dt>{t('Version fingerprint')}</dt>
                <dd>
                  <code>{run.subjectSha256}</code>
                </dd>
              </div>
              <div>
                <dt>{t('Example')}</dt>
                <dd>
                  <code>{run.scenarioKey}</code>
                </dd>
              </div>
            </dl>
          </details>
        </aside>
      </div>
    </>
  );
}
