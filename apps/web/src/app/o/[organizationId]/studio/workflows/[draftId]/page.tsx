import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { randomUUID } from 'node:crypto';
import { listDirectory } from '@ensemus/application';
import { getProcessDraft, loadProcessCatalog } from '@ensemus/application/process-specs';
import { listAgentRegistry } from '@ensemus/application/ai-agents';
import { listSimulations } from '@ensemus/application/simulations';
import { listPublishReviews } from '@ensemus/application/publish-reviews';
import { canProduct, canReadRecord } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  ErrorNotice,
  PageHead,
  StatusBadge,
  formatDateTime,
} from '@/components/ui';
import { ClientWords } from '@/components/client-words';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { ResourceRefresh } from '@/components/resource-refresh';
import { SubmitButton } from '@/components/submit-button';
import { DraftArchive } from '@/components/studio/draft-archive';
import { WorkflowIssues, WorkflowOverview } from '@/components/studio/workflow-overview';
import { WorkflowMap } from '@/components/studio/workflow-map';
import { layoutWorkflowGraph } from '@/lib/graph-layout';
import { workflowChoiceData, workflowNeedsIndependentReview } from '@/lib/process-studio-present';
import { rehearseWorkflowAction, reviewWorkflowAction } from '@/server/process-studio-actions';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
import { webProductPorts } from '@/server/product-ports';
export const generateMetadata = titled('Workflow definition');
export default async function WorkflowPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; draftId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, draftId } = await params,
    { database, context } = await requireStudio(organizationId),
    ports = webProductPorts();
  const [draft, catalog, runs, reviews, people] = await Promise.all([
    studioRead(getProcessDraft(database, context, ports, draftId)),
    loadProcessCatalog(context, ports),
    studioRead(listSimulations(database, context, { subject: { kind: 'process_draft', draftId } })),
    studioRead(
      listPublishReviews(database, context, { subjectKind: 'process_draft', subjectId: draftId }),
    ),
    listDirectory(database, context),
  ]);
  const choices = workflowChoiceData(
      catalog,
      catalog.agents === null ? [] : await listAgentRegistry(database, context),
      t,
    ),
    base = `/o/${organizationId}/studio`,
    path = `${base}/workflows/${draft.id}`,
    owner = people.find((p) => p.membershipId === draft.ownerMembershipId);
  const unavailableReference = draft.graph.nodes.some(
    (node) =>
      (node.kind === 'agent_task' &&
        !choices.agents?.some((a) => a.id === node.agentDefinitionId)) ||
      (node.kind === 'external_action' && !choices.tools?.some((tool) => tool.id === node.toolId)),
  );
  const asksManager = draft.graph.nodes.some(
    (node) => node.kind === 'human_approval' && node.approverRole === 'starter_manager',
  );
  const ready = Boolean(
    draft.status !== 'archived' &&
    draft.specSha256 &&
    !draft.issues.length &&
    !unavailableReference &&
    owner?.status === 'active',
  );
  const elevated = workflowNeedsIndependentReview(draft.graph, draft.classification);
  const reviewers = people.filter(
    (person) =>
      person.status === 'active' &&
      canProduct(person.role, 'studio.review') &&
      canReadRecord(draft, { membershipId: person.membershipId, role: person.role }) &&
      (!elevated || person.membershipId !== context.membershipId),
  );
  const passed = ready
    ? runs.filter(
        (run) =>
          run.status === 'passed' &&
          run.subjectSha256 === draft.specSha256 &&
          run.scenarioKey === 'standard.process' &&
          run.report?.outcome === 'passed' &&
          run.report.subjectSha256 === draft.specSha256 &&
          run.report.scenarioKey === 'standard.process',
      )
    : [];
  const openReview = reviews.find(
    (review) => review.status === 'pending' || review.status === 'approved',
  );
  return (
    <ClientWords t={t} areas={['workflow']}>
      <OneActionAtATime>
        <BackLink href={`${base}/workflows`}>{t('Workflow drafts')}</BackLink>
        <PageHead
          title={draft.name}
          description={t(
            'Check the steps, rehearse the workflow with made-up examples, then ask a colleague to review it. Nothing here starts real work.',
          )}
        />
        <ErrorNotice code={(await searchParams).error} t={t} />
        <div className="detail-layout">
          <div className="stack">
            <Card asChild>
              <section className="card" aria-labelledby="workflow-snapshot">
                <h2 id="workflow-snapshot">{t('Steps')}</h2>
                <WorkflowIssues graph={draft.graph} issues={draft.issues} t={t} />
                {!draft.specSha256 && !draft.issues.length && (
                  <p className="notice gap-above">
                    {t(
                      'Something it relies on has changed since it was saved. Save it again before you rehearse it.',
                    )}
                  </p>
                )}
                {unavailableReference && (
                  <p className="notice gap-above">
                    {t(
                      'An assistant or outside action in this workflow is no longer offered. It stays selected so you can see it; choose one that is available before moving on.',
                    )}
                  </p>
                )}
                {asksManager && (
                  <p className="notice gap-above">
                    {t(
                      'One approval goes to the manager of whoever starts the run. Managers are set on each person’s page. If the person starting it has none, that step waits until one is set.',
                    )}
                  </p>
                )}
                {catalog.agents === null && (
                  <p className="muted gap-above">
                    {t(
                      'The list of assistants cannot be read right now. Workflows with only people in them can still be prepared.',
                    )}
                  </p>
                )}
                {catalog.tools === null && (
                  <p className="muted gap-above">
                    {t(
                      'The list of outside actions cannot be read right now, so none counts as ready.',
                    )}
                  </p>
                )}
                <div className="gap-above-large">
                  <WorkflowOverview graph={draft.graph} choices={choices} t={t} />
                </div>
                <div className="divided">
                  <WorkflowMap
                    draft={draft}
                    layout={layoutWorkflowGraph(draft.graph, t)}
                    id="saved-workflow-map"
                    editHref={`${path}/edit`}
                    readOnly={draft.status === 'archived'}
                    organizationId={organizationId}
                  />
                </div>
              </section>
            </Card>

            <Card asChild>
              <section className="card" aria-labelledby="workflow-rehearsal">
                <h2 id="workflow-rehearsal">{t('Rehearse it')}</h2>
                <p className="muted">
                  {t(
                    'A rehearsal walks through the saved steps with made-up facts. No AI model is called, nothing is sent and nothing outside Ensemus changes. It does not check that real connections are set up.',
                  )}
                </p>
                {ready ? (
                  <form action={rehearseWorkflowAction} className="gap-above">
                    <input type="hidden" name="organizationId" value={organizationId} />
                    <input type="hidden" name="draftId" value={draft.id} />
                    <input type="hidden" name="requestKey" value={randomUUID()} />
                    <SubmitButton working={t('Requesting the fixed rehearsal')}>
                      {t('Run the workflow rehearsal')}
                    </SubmitButton>
                  </form>
                ) : (
                  <p className="muted gap-above">
                    {t(
                      'Once the steps pass every check and the responsible person is active, you can rehearse it here.',
                    )}
                  </p>
                )}
                <ResourceRefresh
                  active={runs.some((run) => run.status === 'queued' || run.status === 'running')}
                />
                {runs.length ? (
                  <ul className="list gap-above" aria-label={t('Recent workflow rehearsals')}>
                    {runs.slice(0, 10).map((run) => (
                      <li key={run.id}>
                        <span>
                          <Link href={`${base}/simulations/${run.id}`}>
                            {t.parts('Rehearsal · {date}', {
                              date: formatDateTime(run.createdAt, t.language),
                            })}
                          </Link>
                          <br />
                          <small>
                            {run.subjectSha256 === draft.specSha256
                              ? t('This version')
                              : t('An earlier version')}
                          </small>
                        </span>
                        <StatusBadge status={run.status} t={t} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted gap-above">{t('No rehearsals yet.')}</p>
                )}
                <p className="link-line gap-above">
                  <Link href={path}>{t('Refresh rehearsal status')}</Link>
                </p>
              </section>
            </Card>

            <Card asChild>
              <section className="card" aria-labelledby="workflow-review">
                <h2 id="workflow-review">{t('Ask for a review')}</h2>
                <p className="muted">
                  {t(
                    'The reviewer sees exactly this version. Approving and publishing are separate steps, and neither starts the workflow.',
                  )}
                </p>
                {elevated && (
                  <p className="notice gap-above">
                    {t(
                      'Because of who can see it, or because it uses assistants or outside actions, someone other than you has to review it. They need to be able to read this draft.',
                    )}
                  </p>
                )}
                {openReview ? (
                  <p className="gap-above">
                    {t.parts(
                      'A review is already open. {link} to read or close it before asking again.',
                      {
                        link: (
                          <Link href={`${base}/reviews/${openReview.id}`}>
                            {t('Open that review')}
                          </Link>
                        ),
                      },
                    )}
                  </p>
                ) : passed.length && reviewers.length ? (
                  <form action={reviewWorkflowAction} className="fields gap-above">
                    <input type="hidden" name="organizationId" value={organizationId} />
                    <input type="hidden" name="draftId" value={draft.id} />
                    <input type="hidden" name="requestKey" value={randomUUID()} />
                    <Label htmlFor="workflow-passed-run">
                      {t('Passed rehearsal to show the reviewer')}
                    </Label>
                    <NativeSelect id="workflow-passed-run" name="simulationId" required>
                      {passed.map((run) => (
                        <option value={run.id} key={run.id}>
                          {t.parts('{date} · Passed', {
                            date: formatDateTime(run.createdAt, t.language),
                          })}
                        </option>
                      ))}
                    </NativeSelect>
                    <Label htmlFor="workflow-named-reviewer">
                      <span id="workflow-named-reviewer-label">{t('Named reviewer')}</span>
                      <small id="workflow-named-reviewer-help">
                        {t('To change the reviewer later, cancel the review and ask again.')}
                      </small>
                      <NativeSelect
                        id="workflow-named-reviewer"
                        name="reviewerMembershipId"
                        required
                        aria-labelledby="workflow-named-reviewer-label"
                        aria-describedby="workflow-named-reviewer-help"
                      >
                        {reviewers.map((person) => (
                          <option key={person.membershipId} value={person.membershipId}>
                            {person.membershipId === context.membershipId
                              ? t('{name} (you, standard reviews only)', { name: person.name })
                              : person.name}
                          </option>
                        ))}
                      </NativeSelect>
                    </Label>
                    <div>
                      <SubmitButton working={t('Requesting human review')}>
                        {t('Request review of this workflow')}
                      </SubmitButton>
                    </div>
                  </form>
                ) : (
                  <p className="muted gap-above">
                    {!passed.length
                      ? t(
                          'Run a rehearsal of this version first. Once it passes, you can ask for a review.',
                        )
                      : t(
                          'Nobody else who can review it is able to read this draft yet. Keep it private until someone can.',
                        )}
                  </p>
                )}
                {reviews.length > 0 && (
                  <ul className="list gap-above" aria-label={t('Recent workflow reviews')}>
                    {reviews.slice(0, 5).map((review) => (
                      <li key={review.id}>
                        <Link href={`${base}/reviews/${review.id}`}>
                          {t.parts('Review requested {date}', {
                            date: formatDateTime(review.createdAt, t.language),
                          })}
                        </Link>
                        <StatusBadge status={review.status} t={t} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </Card>
          </div>

          <aside className="card" aria-labelledby="workflow-summary">
            <div className="spread">
              <h2 id="workflow-summary">{t('Summary')}</h2>
              <StatusBadge status={draft.status} t={t} />
            </div>
            <dl className="details gap-above-small">
              <div>
                <dt>{t('Responsible person')}</dt>
                <dd>
                  {owner
                    ? owner.status === 'active'
                      ? owner.name
                      : t('{name} (no longer active)', { name: owner.name })
                    : t('No longer listed')}
                </dd>
              </div>
              <div>
                <dt>{t('Who can see this')}</dt>
                <dd>
                  <ClassificationBadge value={draft.classification} t={t} />
                </dd>
              </div>
              <div>
                <dt>{t('Version')}</dt>
                <dd>{draft.version}</dd>
              </div>
              <div>
                <dt>{t('Updated')}</dt>
                <dd>{formatDateTime(draft.updatedAt, t.language)}</dd>
              </div>
            </dl>
            {draft.status !== 'archived' && (
              <div className="divided">
                <ActionLink href={`${path}/edit`} variant="secondary">
                  {t('Edit workflow')}
                </ActionLink>
                <p className="muted gap-above-small">
                  <small>
                    {t('Saving changes closes open reviews. Published versions stay as they are.')}
                  </small>
                </p>
              </div>
            )}
            <DraftArchive organizationId={organizationId} kind="workflow" draft={draft} t={t} />
            <details className="divided">
              <summary>{t('Technical details')}</summary>
              <dl className="details gap-above-small">
                <div>
                  <dt>{t('Definition fingerprint')}</dt>
                  <dd>
                    <code>{draft.specSha256 ?? t('Not compiled')}</code>
                  </dd>
                </div>
                <div>
                  <dt>{t('Responsible membership')}</dt>
                  <dd>
                    <code>{draft.ownerMembershipId}</code>
                  </dd>
                </div>
                <div>
                  <dt>{t('Draft identifier')}</dt>
                  <dd>
                    <code>{draft.id}</code>
                  </dd>
                </div>
              </dl>
            </details>
          </aside>
        </div>
      </OneActionAtATime>
    </ClientWords>
  );
}
