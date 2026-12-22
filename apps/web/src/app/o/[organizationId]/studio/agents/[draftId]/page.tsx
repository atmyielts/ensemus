import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import {
  getAgentDraft,
  assessAgentDraft,
  getAgentDraftChoices,
} from '@ensemus/application/agent-drafts';
import { describeAgentSkills } from '@ensemus/application/ai-agent-skills';
import { getRunReadiness } from '@ensemus/application/ai-run-control';
import { listSimulations } from '@ensemus/application/simulations';
import { listPublishReviews } from '@ensemus/application/publish-reviews';
import { applicableAgentScenarios, requiredAgentScenarioKey } from '@ensemus/domain/simulation';
import { usdTextFromMicros } from '@ensemus/domain/agent-draft';
import { can } from '@ensemus/domain/policy';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import {
  ActionLink,
  BackLink,
  ErrorNotice,
  PageHead,
  StatusBadge,
  formatDateTime,
} from '@/components/ui';
import { ResourceRefresh } from '@/components/resource-refresh';
import { SubmitButton } from '@/components/submit-button';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
import { webProductPorts } from '@/server/product-ports';
import { simulateAgentAction, requestStudioReviewAction } from '@/server/studio-actions';
import { messageFor } from '@/lib/messages';
import { phrases } from '@/lib/text';
import { studioRiskText, studioScenarioName } from '@/lib/studio-present';
import { DraftArchive } from '@/components/studio/draft-archive';
import { SkillList } from '@/components/studio/skill-list';
import { toolName } from '@/components/studio/tool-words';

export const generateMetadata = titled('Assistant draft');
const issueText = phrases({
  REQUIRED: 'An answer that is needed is still empty.',
  UNKNOWN_TOOL: 'One of its abilities is no longer offered.',
  TOOL_NEEDS_APPROVAL_MODE:
    'An ability that changes things outside Ensemus needs “Propose actions for approval”.',
  SECRET_TOOL_REFUSED: 'An ability that could reveal passwords or keys cannot be chosen.',
  LIMIT_TOO_HIGH: 'A limit is higher than your organization allows.',
  NO_BUDGET: 'Choose how much it may spend per run.',
  RESTRICTED_NOT_OFFERED: 'Restricted material is not offered to this assistant.',
});
/** Which answer a problem is about, named as on the form. In English the answer's own key is shown. */
const ANSWER: Record<string, string> = phrases({
  role: 'What should it help with?',
  intendedOutcome: 'What should a good result contain?',
  ownerMembershipId: 'Responsible person',
  dataClasses: 'Company information it may read',
  toolIds: 'Extra abilities',
  skillVersionIds: 'Skills it follows',
  maxCostMicros: 'Most it may spend per run (USD)',
  maxTurns: 'Most model replies',
  maxToolCalls: 'Most ability uses',
  timeoutSeconds: 'Longest running time (seconds)',
  maxTotalTokens: 'Most text read and written (tokens)',
  boundaries: 'What must it avoid?',
});

export default async function AgentDraftPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; draftId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, draftId } = await params;
  const { database, context } = await requireStudio(organizationId);
  const draft = await studioRead(getAgentDraft(database, context, draftId));
  const ports = webProductPorts(),
    base = `/o/${organizationId}/studio`;
  const skills = await studioRead(
    describeAgentSkills(database, context, draft.answers.skillVersionIds ?? []),
  );
  const [choices, runs, reviews] = await Promise.all([
    studioRead(
      getAgentDraftChoices(
        database,
        context,
        draft.ownerMembershipId,
        draft.answers.knowledgeSourceIds,
      ),
    ),
    studioRead(
      listSimulations(database, context, { subject: { kind: 'agent_draft', draftId: draft.id } }),
    ),
    studioRead(
      listPublishReviews(database, context, { subjectKind: 'agent_draft', subjectId: draft.id }),
    ),
  ]);
  let assessment: Awaited<ReturnType<typeof assessAgentDraft>> | null = null;
  let unavailable = false;
  try {
    assessment = await assessAgentDraft(context, ports, draft.answers);
  } catch (error) {
    if (error instanceof AppError && error.code === 'CAPABILITY_UNAVAILABLE') unavailable = true;
    else throw error;
  }
  const savedOwner = choices.people.find((person) => person.id === draft.ownerMembershipId);
  const missingSources = draft.answers.knowledgeSourceIds.filter(
    (id) => !choices.sources.some((source) => source.id === id),
  );
  const requiredScenario = assessment?.spec ? requiredAgentScenarioKey(assessment.spec) : null;
  const scenarios = assessment?.spec ? applicableAgentScenarios(assessment.spec) : [];
  const ready =
    draft.status !== 'archived' &&
    Boolean(
      draft.specSha256 &&
      assessment?.spec &&
      !assessment.issues.length &&
      savedOwner &&
      !missingSources.length,
    );
  const qualifyingRuns =
    ready && requiredScenario
      ? runs.filter(
          (run) =>
            run.subjectSha256 === draft.specSha256 &&
            run.scenarioKey === requiredScenario &&
            run.status === 'passed' &&
            run.report?.outcome === 'passed' &&
            run.report.subjectSha256 === draft.specSha256 &&
            run.report.scenarioKey === requiredScenario,
        )
      : [];
  const elevated = assessment?.riskLevel === 'elevated';
  // ADR-041 D4: a result is kept as a draft file, or as what it proposed outside.
  const savesResult =
    draft.answers.toolIds.some(
      (id) => id === 'artifact.draft.create' || id.endsWith('.create_draft'),
    ) || Boolean(assessment?.risk.some((risk) => risk.code === 'WRITES_OUTSIDE'));
  const readiness = can(context.role, 'agent.run')
    ? await studioRead(getRunReadiness(database, context))
    : null;
  const reviewers = choices.people.filter(
    (person) =>
      canProduct(person.role, 'studio.review') && (!elevated || person.id !== context.membershipId),
  );
  const openReview = reviews.find(
    (review) => review.status === 'pending' || review.status === 'approved',
  );
  const editable = draft.status !== 'archived' && !unavailable;
  return (
    <OneActionAtATime>
      <BackLink href={`${base}/agents`}>{t('Assistant drafts')}</BackLink>
      <PageHead
        title={draft.name}
        description={t(
          'Check what you described, rehearse it with made-up examples, then ask a colleague to review it. Nothing here starts the assistant.',
        )}
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="saved-assistant">
              <h2 id="saved-assistant">{t('What it does', undefined, 'assistant')}</h2>
              <dl className="details">
                <div>
                  <dt>{t('What it helps with')}</dt>
                  <dd>{draft.answers.role}</dd>
                </div>
                <div>
                  <dt>{t('A good result contains')}</dt>
                  <dd>{draft.answers.intendedOutcome}</dd>
                </div>
                <div>
                  <dt>{t('How it works')}</dt>
                  <dd>
                    {t(
                      draft.answers.autonomy === 'suggest_only'
                        ? 'Makes suggestions for a person'
                        : draft.answers.autonomy === 'draft_for_review'
                          ? 'Prepares drafts for a person to review'
                          : 'Proposes actions for a person to approve',
                    )}
                  </dd>
                </div>
              </dl>
              <h3 className="gap-above-large">{t('What it must avoid')}</h3>
              {draft.answers.boundaries.length ? (
                <ul>
                  {draft.answers.boundaries.map((boundary, index) => (
                    <li key={index}>{boundary}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t('No extra rules written down.')}</p>
              )}
              <h3 className="gap-above">{t('What it may do')}</h3>
              {draft.answers.toolIds.length ? (
                <ul>
                  {draft.answers.toolIds.map((id) => (
                    <li key={id}>{toolName(id, {}, t)}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t('Read and answer only.')}</p>
              )}
              <details className="gap-above">
                <summary>{t('Technical details')}</summary>
                <dl className="details gap-above-small">
                  <div>
                    <dt>{t('Definition fingerprint', undefined, 'version')}</dt>
                    <dd>
                      <code>{draft.specSha256 ?? t('Not compiled yet')}</code>
                    </dd>
                  </div>
                  <div>
                    <dt>{t('Draft identifier')}</dt>
                    <dd>
                      <code>{draft.id}</code>
                    </dd>
                  </div>
                  <div>
                    <dt>{t('Abilities')}</dt>
                    <dd>
                      {draft.answers.toolIds.length ? (
                        <code>{draft.answers.toolIds.join(', ')}</code>
                      ) : (
                        t('None')
                      )}
                    </dd>
                  </div>
                </dl>
              </details>
            </section>
          </Card>

          <Card asChild>
            <section className="card" aria-labelledby="assistant-assessment">
              <h2 id="assistant-assessment">{t('Checks')}</h2>
              {unavailable ? (
                <p className="notice warn">
                  {t(
                    'The checks cannot run here right now, so this draft has not passed them. Try again later.',
                  )}
                </p>
              ) : assessment?.issues.length ? (
                <>
                  <p>{t('Fix these in the draft before you rehearse it:')}</p>
                  <ul>
                    {assessment.issues.map((issue, index) => (
                      <li key={index}>
                        {t(issueText[issue.code])}{' '}
                        <small>
                          (
                          {t.language === 'en'
                            ? issue.path
                            : t(ANSWER[issue.path.split('.')[0] ?? ''] ?? issue.path)}
                          )
                        </small>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>
                  {t(
                    'Your answers follow the builder’s rules. This checks the set-up, not how well the AI model will do.',
                  )}
                </p>
              )}
              {assessment?.risk.length ? (
                <>
                  <h3 className="gap-above">{t('Worth knowing')}</h3>
                  <ul>
                    {assessment.risk.map((risk, index) => (
                      <li key={index}>{t(studioRiskText(risk))}</li>
                    ))}
                  </ul>
                </>
              ) : null}
              {assessment && !savesResult && (
                <p className="notice gap-above">
                  {t(
                    'Nobody will be able to read what this assistant writes. Its answer is deleted when a run ends, and it may not save a draft file. To keep the result, edit the draft and tick “Can prepare draft files”.',
                  )}
                </p>
              )}
              {readiness && (
                <p className="notice gap-above">
                  {t('Before it can run once published:')} {t(messageFor(readiness))}
                </p>
              )}
              {elevated && (
                <p className="notice gap-above">
                  {t('Because of what it may do, someone other than you has to review it.')}
                </p>
              )}
              {!draft.specSha256 && !unavailable && (
                <p className="notice gap-above">
                  {t(
                    'This version could not be prepared for a rehearsal. Correct the answers and save them again.',
                  )}
                </p>
              )}
              {missingSources.length > 0 && (
                <p className="notice gap-above">
                  {t(
                    'Some Knowledge sources it was given are no longer available to you, so their names are hidden. Untick them in the draft, or ask for access again, before saving.',
                  )}
                </p>
              )}
              {!savedOwner && (
                <p className="notice gap-above">
                  {t('The responsible person is no longer active.')}{' '}
                  {t(
                    draft.agentDefinitionId
                      ? 'A published assistant keeps its responsible person: restore their membership or create a separate assistant.'
                      : 'Choose someone active when you edit the draft.',
                  )}
                </p>
              )}
            </section>
          </Card>

          <Card asChild>
            <section className="card" aria-labelledby="assistant-rehearsal">
              <h2 id="assistant-rehearsal">{t('Rehearse it')}</h2>
              <p className="muted">
                {t(
                  'A rehearsal plays a made-up example against your rules. No AI model is called, no email is sent and nothing outside Ensemus changes.',
                )}
              </p>
              <h3 className="gap-above">{t('Skills this assistant will have')}</h3>
              <SkillList t={t} skills={skills} />
              {skills.length > 0 && (
                <p className="muted">
                  {t(
                    'A rehearsal does not read them, because no AI model is called. The checks on a real model, before it is published, do include them.',
                  )}
                </p>
              )}
              {ready && scenarios.length ? (
                <form action={simulateAgentAction} className="inline-form gap-above">
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="draftId" value={draft.id} />
                  <input type="hidden" name="requestKey" value={randomUUID()} />
                  <Label htmlFor="assistant-scenario">
                    {t('Example to play')}
                    <NativeSelect
                      id="assistant-scenario"
                      name="scenarioKey"
                      defaultValue={requiredScenario ?? undefined}
                    >
                      {scenarios.map((scenario) => (
                        <option key={scenario.key} value={scenario.key}>
                          {t(studioScenarioName(scenario.key))}
                          {scenario.key === requiredScenario ? ` ${t('(needed for review)')}` : ''}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                  <SubmitButton working={t('Requesting the rehearsal')}>
                    {t('Run this rehearsal')}
                  </SubmitButton>
                </form>
              ) : (
                <p className="muted">
                  {t('Once the checks above pass, you can rehearse it here.')}
                </p>
              )}
              <ResourceRefresh
                active={runs.some((run) => run.status === 'queued' || run.status === 'running')}
              />
              {runs.length ? (
                <ul className="list gap-above" aria-label={t('Recent rehearsals')}>
                  {runs.slice(0, 10).map((run) => (
                    <li key={run.id}>
                      <span>
                        <Link href={`${base}/simulations/${run.id}`}>
                          {t(studioScenarioName(run.scenarioKey))}
                        </Link>
                        <br />
                        <small>
                          {formatDateTime(run.createdAt, t.language)} ·{' '}
                          {t(
                            run.subjectSha256 === draft.specSha256
                              ? 'This version'
                              : 'An earlier version',
                          )}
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
                <Link href={`${base}/agents/${draft.id}`}>{t('Refresh rehearsal status')}</Link>
              </p>
            </section>
          </Card>

          <Card asChild>
            <section className="card" aria-labelledby="assistant-review">
              <h2 id="assistant-review">{t('Ask for a review')}</h2>
              <p className="muted">
                {t(
                  'The reviewer sees exactly this version. Approving it does not publish or start anything.',
                )}
              </p>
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
              ) : qualifyingRuns.length && reviewers.length ? (
                <form action={requestStudioReviewAction} className="fields gap-above">
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="draftId" value={draft.id} />
                  <input type="hidden" name="requestKey" value={randomUUID()} />
                  <Label htmlFor="assistant-passed-rehearsal">
                    {t('Passed rehearsal to show the reviewer')}
                  </Label>
                  <NativeSelect id="assistant-passed-rehearsal" name="simulationId" required>
                    {qualifyingRuns.map((run) => (
                      <option key={run.id} value={run.id}>
                        {t(studioScenarioName(run.scenarioKey))} ·{' '}
                        {formatDateTime(run.createdAt, t.language)}
                      </option>
                    ))}
                  </NativeSelect>
                  <Label htmlFor="assistant-reviewer">
                    <span id="assistant-reviewer-label">{t('Named reviewer')}</span>
                    <small id="assistant-reviewer-help">
                      {t('To change the reviewer later, cancel the review and ask again.')}
                    </small>
                    <NativeSelect
                      id="assistant-reviewer"
                      name="reviewerMembershipId"
                      required
                      aria-labelledby="assistant-reviewer-label"
                      aria-describedby="assistant-reviewer-help"
                    >
                      {reviewers.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name}
                          {person.id === context.membershipId
                            ? ` ${t('(you, standard reviews only)')}`
                            : ''}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                  <div>
                    <SubmitButton working={t('Requesting review')}>
                      {t('Request review of this snapshot')}
                    </SubmitButton>
                  </div>
                </form>
              ) : (
                <p className="muted gap-above">
                  {!qualifyingRuns.length ? (
                    t('Run the rehearsal marked “needed for review” on this version first.')
                  ) : (
                    <>
                      {t(
                        'Because of what it may do, a second owner or admin has to check this one.',
                      )}{' '}
                      <Link href={`/o/${organizationId}/people?show=invitations`}>
                        {t('Invite someone')}
                      </Link>
                    </>
                  )}
                </p>
              )}
              {reviews.length > 0 && (
                <ul className="list gap-above" aria-label={t('Recent publication reviews')}>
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

        <aside className="card" aria-labelledby="assistant-summary">
          <div className="spread">
            <h2 id="assistant-summary">{t('Summary')}</h2>
            <StatusBadge status={draft.status} t={t} />
          </div>
          <dl className="details gap-above-small">
            <div>
              <dt>{t('Responsible person')}</dt>
              <dd>{savedOwner?.name ?? t('No longer active')}</dd>
            </div>
            <div>
              <dt>{t('Most it may spend per run')}</dt>
              <dd>
                {draft.answers.maxCostMicros === null
                  ? t('Not set yet')
                  : t('USD {amount}', { amount: usdTextFromMicros(draft.answers.maxCostMicros) })}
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
          {editable && (
            <div className="divided">
              <ActionLink href={`${base}/agents/${draft.id}/edit`} variant="secondary">
                {t('Edit this draft')}
              </ActionLink>
              <p className="muted gap-above-small">
                <small>
                  {t(
                    'Saving changes closes open reviews and needs a new rehearsal. Published versions stay as they are.',
                  )}
                </small>
              </p>
            </div>
          )}
          <DraftArchive t={t} organizationId={organizationId} kind="agent" draft={draft} />
          <p className="muted divided">
            <small>
              {t(
                'The spending limit is a ceiling, not a charge. Your organization’s model and budget settings still decide whether a run can start.',
              )}
            </small>
          </p>
        </aside>
      </div>
    </OneActionAtATime>
  );
}
