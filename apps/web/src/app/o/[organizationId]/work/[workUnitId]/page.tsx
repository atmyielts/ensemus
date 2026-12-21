import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { randomUUID } from 'node:crypto';
import {
  AppError,
  getWorkDetail,
  getWorkTitle,
  listActionConnections,
  listDirectory,
  listExternalActions,
  listProjects,
  listWorkComments,
  listWorkUnits,
} from '@ensemus/application';
import { can, canReadWork, type Classification } from '@ensemus/domain/policy';
import {
  allowedTransitions,
  canChangeContent,
  canDeleteFile,
  isOverdue,
  isTerminal,
  unmetCriteria,
  type CompletionCriterion,
  type WorkState,
} from '@ensemus/domain/work-unit';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmForm } from '@/components/confirm-form';
import { EditWorkForm } from '@/components/edit-work-form';
import { FileField } from '@/components/file-field';
import { DraftScope, KeptTextarea } from '@/components/kept-field';
import { LiveStatus } from '@/components/live-status';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { NewEmailForm } from '@/components/new-email-form';
import { ReceiptStatusBadge } from '@/components/receipt-status';
import { PersonLink } from '@/components/relationship-parts';
import { SubmitButton } from '@/components/submit-button';
import { WorkComments } from '@/components/work-comments';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  Empty,
  ErrorNotice,
  formatBytes,
  formatDate,
  formatDateTime,
  PageHead,
  personLabel,
  StatusBadge,
  toDateInput,
} from '@/components/ui';
import {
  doneWhenSentence,
  evidenceSummary,
  moveLabel,
  offeredMoves,
  planNote,
  reopenDraftName,
  straightMoves,
} from '@/lib/work-view';
import { getRuntime } from '@/server/runtime';
import { orNotFound, requireTenant } from '@/server/tenant';
import {
  addDependencyAction,
  assignAction,
  carryWorkAction,
  deleteArtifactAction,
  removeDependencyAction,
  removeStoppedHiddenPrerequisitesAction,
  requestReviewAction,
  runPlanAction,
  setOwnerAction,
  transitionWorkAction,
  unassignAction,
  uploadArtifactAction,
} from '@/server/work-actions';
import { FILE_TOO_LARGE } from '@/lib/messages';
import { getText } from '@/server/language';
import { phrases } from '@/lib/text';
import { ClientWords } from '@/components/client-words';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The work's own title in the browser tab, for someone who can read it. Anyone else gets a 404. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
}): Promise<Metadata> {
  const t = await getText();
  const { organizationId, workUnitId } = await params;
  const unnamed = { title: `${t('Work')} | Ensemus` };
  if (!UUID.test(workUnitId)) return unnamed;
  const { context, database } = await requireTenant(organizationId);
  const title = await getWorkTitle(database, context, workUnitId).catch(() => null);
  return title ? { title: `${title} | Ensemus` } : unnamed;
}

const STATE_NOTE: Record<WorkState, string> = phrases({
  queued: 'Not started yet. Press Start now when you begin.',
  ready: 'Ready to begin. Press Start when you do.',
  running: 'This is in progress.',
  blocked: 'Something is in the way. Carry on when it is out of the way.',
  awaiting_approval: 'Paused while someone reviews it.',
  verifying: 'This is being checked.',
  completed: 'This is done.',
  failed: 'This did not finish. It can be tried again.',
  cancelled: 'This was stopped and cannot be restarted.',
});

const EVIDENCE: Record<CompletionCriterion['kind'], string> = phrases({
  artifact_exists: 'Someone attaches a file',
  reviewer_approved: 'A reviewer approves this version',
  external_receipt: 'The outside system confirms it happened',
});

const STILL_NEEDED: Record<CompletionCriterion['kind'], string> = phrases({
  artifact_exists: 'attach a file',
  reviewer_approved: 'get a reviewer’s approval',
  external_receipt: 'wait for the outside system to confirm it',
});

const PRIMARY_ORDER: readonly WorkState[] = ['completed', 'verifying', 'running', 'ready'];

const ROLE_ON_WORK: Record<string, string> = phrases({
  contributor: 'Contributor',
  reviewer: 'Reviewer',
});

// Each sentence states what the permission rules in @ensemus/domain/policy actually do.
const WHO_CAN_SEE: Record<string, string> = phrases({
  public: 'Everyone in this organization. Nothing in it is secret.',
  internal: 'Everyone in this organization.',
  confidential: 'The people on this work, and organization owners and admins.',
  restricted: 'Only the people on this work. Owners and admins cannot see it.',
});

export default async function WorkDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
  searchParams: Promise<{ error?: string; comments?: string | string[] }>;
}) {
  const t = await getText();
  const { organizationId, workUnitId } = await params;
  const { error, comments } = await searchParams;
  const { actor, context, database } = await requireTenant(organizationId);
  if (!UUID.test(workUnitId)) notFound();
  const detail = await orNotFound(getWorkDetail(database, context, workUnitId));
  const {
    work,
    ownerName,
    prerequisites,
    dependents,
    people,
    files,
    reviews,
    history,
    canChange,
    canManage,
  } = detail;

  const status = work.status as WorkState;
  const finished = isTerminal(status);
  const canAddDependency = canChange && (status === 'queued' || status === 'blocked');
  const [members, projects, candidates, externalActions, actionConnections] = await Promise.all([
    listDirectory(database, context),
    work.projectId ? listProjects(database, context, { archived: 'include' }) : [],
    canAddDependency ? listWorkUnits(database, context) : null,
    listExternalActions(database, context, { workUnitId: work.id }),
    listActionConnections(database, context),
  ]);
  // A broken link to earlier comments shows the newest ones, which is where the conversation is.
  const before = typeof comments === 'string' ? comments : undefined;
  const thread = await orNotFound(
    listWorkComments(database, context, {
      workUnitId: work.id,
      ...(before ? { before } : {}),
    }).catch((failure: unknown) => {
      if (!(failure instanceof AppError) || failure.code !== 'INVALID_INPUT') throw failure;
      return listWorkComments(database, context, { workUnitId: work.id });
    }),
  );
  const connectorsEnabled = getRuntime().config.connectorsEnabled;
  const senders = actionConnections.filter((connection) => connection.fromAddress);

  const base = `/o/${organizationId}`;
  const today = new Date();
  const now = today.getTime();
  const project = projects.find((p) => p.id === work.projectId);
  const nameOf = new Map(members.map((member) => [member.membershipId, member.name]));
  const active = members.filter((member) => member.status === 'active');
  const assigned = new Set(people.map((person) => person.membershipId));
  const newOwners = active.filter((m) => m.membershipId !== work.ownerMembershipId);
  const newContributors = newOwners.filter((m) => !assigned.has(m.membershipId));
  // Someone cannot approve their own request, and an approver has to be able to see the work. This
  // uses the same rule the service applies when the review is requested.
  const approvers = active.filter(
    (member) =>
      member.membershipId !== context.membershipId &&
      canReadWork(
        {
          classification: work.classification as Classification,
          ownerMembershipId: work.ownerMembershipId,
          isAssigned: assigned.has(member.membershipId),
        },
        { membershipId: member.membershipId, role: member.role },
      ),
  );

  const linked = new Set(prerequisites.map((p) => p.id));
  const dependencyOptions = (candidates?.items ?? []).filter(
    // Stopped work can never finish, so depending on it would block this forever.
    (item) => item.id !== work.id && !linked.has(item.id) && item.status !== 'cancelled',
  );

  // The evidence the service worked out, the same way it does when someone marks the work done.
  const criteria = work.completionCriteria as CompletionCriterion[];
  const unmet = unmetCriteria(criteria, detail.evidence);

  // This list only holds prerequisites this person can see, so an empty result does not prove there
  // are none outstanding. The service makes the real check when someone marks the work ready.
  const waitingOn = prerequisites.filter((p) => p.status !== 'completed');
  // Counted by the service, which can see what this person cannot. Never named.
  const hidden = detail.hiddenPrerequisites;
  const isHeldUp = waitingOn.length > 0 || hidden.unfinished > 0;
  const isOwner = work.ownerMembershipId === context.membershipId;
  const noEvidenceAsked = criteria.length === 0;
  const hasPlan = Boolean(work.executionPlan);
  const planHolds = Boolean(work.runId);
  const runRequested = Boolean(work.runRequestedAt);
  const canRunPlan = canChange && hasPlan && status === 'ready' && !runRequested;
  const needsReview = criteria.some((criterion) => criterion.kind === 'reviewer_approved');
  const planWords = planNote(status, { hasPlan, planHolds, runRequested });
  const whoDoesIt = planWords && t(planWords);

  const openReview = reviews.find(
    (review) => review.status === 'pending' && review.expiresAt.getTime() > now,
  );
  // Time ran out, and the periodic check has not got to it yet.
  const overdueHold = reviews.some(
    (review) =>
      review.status === 'pending' && review.holdsWork && review.expiresAt.getTime() <= now,
  );
  const iReview = openReview?.approverMembershipId === context.membershipId;
  const canAskForReview = canChange && !finished && !planHolds && !openReview;

  const transitions = allowedTransitions(status);
  const buttons = offeredMoves(status, {
    criteria,
    evidence: detail.evidence,
    isOwner,
    isHeldUp,
  });
  const straight = straightMoves(status, {
    criteria,
    evidence: detail.evidence,
    isOwner,
    isHeldUp,
    hasPlan: hasPlan || planHolds || runRequested,
    isUnderReview: Boolean(openReview),
  });
  const canStop = canManage && transitions.includes('cancelled');
  const needsReason = status === 'completed' || status === 'failed';
  const doneLeads = straight.done && status === 'running';
  const primary =
    canRunPlan || doneLeads ? undefined : PRIMARY_ORDER.find((to) => buttons.includes(to));
  const labelFor = (to: WorkState) =>
    to === 'running' && canRunPlan
      ? t('Start by hand')
      : t(moveLabel(status, to, noEvidenceAsked) ?? '');

  const ids = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="id" value={work.id} />
    </>
  );
  const versioned = (
    <>
      {ids}
      <input type="hidden" name="version" value={work.version} />
    </>
  );

  // Where the "done when" checks stand, said once in the summary and in full under Checks and reviews.
  const doneWhen = doneWhenSentence(criteria, t);
  const doneWhenState = evidenceSummary(status, criteria, detail.evidence, t);

  // Whatever needs a second person says how to get one, never only that there is none.
  const addSomeone = !canManage ? (
    ownerName ? (
      t('Ask {ownerName} to add someone first.', { ownerName })
    ) : (
      t('Ask its owner to add someone first.')
    )
  ) : newContributors.length > 0 ? (
    <a href="#owner-heading">{t('Add someone to this work first.')}</a>
  ) : can(context.role, 'member.manage') ? (
    <Link href={`${base}/people?show=invitations`}>{t('Invite a colleague first.')}</Link>
  ) : (
    t('Ask an owner or admin to invite a colleague first.')
  );

  // Done or failed work goes round again only with a reason, kept in its history.
  const reasonForm = (
    <form className="fields gap-above-small" action={transitionWorkAction}>
      {versioned}
      <input type="hidden" name="to" value="ready" />
      <Label>
        {status === 'completed'
          ? t('Why does this need reopening?')
          : t('Why is it worth trying again?')}
        <KeptTextarea
          keep={reopenDraftName(status, history, work.version)}
          name="reason"
          required
          maxLength={2000}
        />
      </Label>
      <small>{t('Kept in its history. Earlier reviews stop counting.')}</small>
      <div>
        <SubmitButton className={status === 'completed' ? 'secondary' : undefined}>
          {status === 'completed' ? t('Reopen') : t('Try again')}
        </SubmitButton>
      </div>
    </form>
  );

  const moves = (first: WorkState | undefined) =>
    [...buttons]
      .sort((a, b) => Number(b === first) - Number(a === first))
      .map((to) => (
        <form key={to} action={transitionWorkAction}>
          {versioned}
          <input type="hidden" name="to" value={to} />
          <SubmitButton className={to === first ? undefined : 'secondary'}>
            {labelFor(to)}
          </SubmitButton>
        </form>
      ));
  // For work that needs nobody else, finishing it is one press from wherever it stands.
  const allDone = (
    <form action={carryWorkAction}>
      {versioned}
      <input type="hidden" name="to" value="completed" />
      <SubmitButton className={doneLeads ? undefined : 'secondary'}>
        {t('This is done')}
      </SubmitButton>
    </form>
  );

  const summary = (
    <aside aria-labelledby="state-heading">
      <Card asChild>
        <div className="card work-summary">
          <h2 id="state-heading" className="visually-hidden">
            {t('Summary')}
          </h2>
          <dl className="work-key-facts">
            <div>
              <dt>{t('Status')}</dt>
              <dd>
                <StatusBadge status={status} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t('Owner', undefined, 'responsible')}</dt>
              <dd>
                <PersonLink
                  base={base}
                  membershipId={work.ownerMembershipId}
                  name={ownerName}
                  fallback={t('Unknown')}
                />
                {canManage && !finished && newOwners.length > 0 && (
                  <small>
                    {' '}
                    <a href="#owner-heading">{t('Give it to someone else')}</a>
                  </small>
                )}
              </dd>
            </div>
            <div>
              <dt>{t('Due')}</dt>
              <dd>
                {work.dueAt ? formatDate(work.dueAt, t.language) : t('No due date')}
                {isOverdue(work.dueAt, today) && !finished && (
                  <>
                    {' '}
                    <span className="badge attention">{t('Overdue')}</span>
                  </>
                )}
              </dd>
            </div>
            <div>
              <dt>{t('Comments')}</dt>
              <dd>
                <a href="#comments">
                  {thread.total === 0
                    ? t('None yet. Add one')
                    : t.count(thread.total, '1 comment', '{count} comments')}
                </a>
                {thread.newestAt && (
                  <small>
                    {' '}
                    {t.parts('Newest {when}', {
                      when: formatDateTime(thread.newestAt, t.language),
                    })}
                  </small>
                )}
              </dd>
            </div>
          </dl>

          {/* The person asked to review sees the way to their decision first. */}
          {iReview && openReview && (
            <div className="divided">
              <p>
                {t.parts('Your review is needed by {when}.', {
                  when: formatDateTime(openReview.expiresAt, t.language),
                })}
              </p>
              <ActionLink
                href={`${base}/approvals/${openReview.id}`}
                variant={
                  canChange && ((primary && !needsReason) || canRunPlan) ? 'secondary' : 'primary'
                }
              >
                {t('Review and decide')}
              </ActionLink>
            </div>
          )}

          {canChange && (
            <section className="divided" aria-labelledby="actions-heading">
              <h2 id="actions-heading">{t('Next step')}</h2>
              {isHeldUp && transitions.includes('ready') && (
                <p className="notice warn">
                  {t('This cannot be marked ready until what it depends on is done.')}
                </p>
              )}
              {unmet.length > 0 && transitions.includes('completed') && (
                <p className="notice warn">
                  {t('Something under Checks and reviews is still needed.')}
                </p>
              )}
              {unmet.length > 0 && status === 'running' && (
                <p className="muted">
                  {t.parts('Before it can be marked done: {checks}.', {
                    checks: (
                      <a href="#verification-heading">
                        {t.list(unmet.map(({ kind }) => t(STILL_NEEDED[kind])))}
                      </a>
                    ),
                  })}
                </p>
              )}
              {noEvidenceAsked && transitions.includes('completed') && (
                <p className="muted">
                  {isOwner
                    ? t(
                        'Your word as owner is the only check on this work, and its history will say so.',
                      )
                    : t('Only {ownerName}, as owner, can confirm this is done.', {
                        ownerName: ownerName ?? t('its owner'),
                      })}
                </p>
              )}
              {canRunPlan && (
                <form className="fields" action={runPlanAction}>
                  {ids}
                  <p className="muted">
                    {needsReview
                      ? t(
                          'Adds a checklist, asks for a review and sends the work for checking. It does not do the work, and it does not mark it done.',
                        )
                      : t(
                          'Adds a checklist and sends the work for checking. It does not do the work, and it does not mark it done.',
                        )}
                  </p>
                  {needsReview && approvers.length > 0 && (
                    <Label>
                      {t('Who should review it?')}
                      <small>{t('They have 3 days to decide.')}</small>
                      <NativeSelect
                        name="reviewerMembershipId"
                        required
                        defaultValue={
                          work.ownerMembershipId !== context.membershipId
                            ? work.ownerMembershipId
                            : ''
                        }
                      >
                        <option value="" disabled>
                          {t('Choose a person')}
                        </option>
                        {approvers.map((member) => (
                          <option key={member.membershipId} value={member.membershipId}>
                            {personLabel(member)}
                          </option>
                        ))}
                      </NativeSelect>
                    </Label>
                  )}
                  {needsReview && approvers.length === 0 ? (
                    <p className="notice warn flush">
                      {t(
                        'This plan needs a review, and nobody else who can see this work can give one.',
                      )}{' '}
                      {addSomeone}
                    </p>
                  ) : (
                    <div>
                      <SubmitButton>{t('Run the plan')}</SubmitButton>
                    </div>
                  )}
                </form>
              )}
              {needsReason ? (
                buttons.includes('ready') &&
                (status === 'completed' ? (
                  // Finished work needs nothing more, so going round again is offered, not urged.
                  <details>
                    <summary>{t('Reopen this work')}</summary>
                    {reasonForm}
                  </details>
                ) : (
                  reasonForm
                ))
              ) : straight.start ? (
                <>
                  <div className="row">
                    <form action={carryWorkAction}>
                      {versioned}
                      <input type="hidden" name="to" value="running" />
                      <SubmitButton>{t('Start now')}</SubmitButton>
                    </form>
                    {straight.done && allDone}
                  </div>
                  <details className="gap-above">
                    <summary>{t('Other steps')}</summary>
                    <div className="row gap-above-small">{moves(undefined)}</div>
                  </details>
                </>
              ) : buttons.length > 0 ? (
                <div className={canRunPlan ? 'row gap-above' : 'row'}>
                  {/* The one next step leads; the other moves follow it, outlined. */}
                  {doneLeads && allDone}
                  {moves(primary)}
                  {straight.done && !doneLeads && allDone}
                </div>
              ) : status === 'cancelled' ? (
                <div className="muted">
                  <p>{t('Stopped work cannot be edited or restarted.')}</p>
                  <details>
                    <summary>{t('What you can still do')}</summary>
                    <p>
                      {t(
                        'Its files can be deleted, people can be taken off it, and it can be handed to a new owner.',
                      )}
                    </p>
                  </details>
                </div>
              ) : status === 'awaiting_approval' ? (
                <p className="muted">
                  {iReview
                    ? t('Your decision lets this carry on, or stops it for good.')
                    : t('Only the reviewer’s decision lets this carry on.')}
                </p>
              ) : null}
              {!finished && work.classification !== 'restricted' && (
                <p className="link-line">
                  <Link href={`${base}/assistant?about=${work.id}`}>
                    {t('Ask my assistant to help')}
                  </Link>
                </p>
              )}
            </section>
          )}

          {canStop && (
            <div className="divided work-stop">
              <ConfirmForm
                action={transitionWorkAction}
                fields={
                  <>
                    {versioned}
                    <input type="hidden" name="to" value="cancelled" />
                  </>
                }
                summary={t('Stop this work')}
                reasonLabel={t('Why is this being stopped?')}
                consequence={t(
                  'Stop this work for good. It cannot be restarted, and any running plan and open review end too.',
                )}
                confirmLabel={t('Stop this work')}
              />
            </div>
          )}
        </div>
      </Card>
    </aside>
  );

  const story = (
    <div className="stack work-story">
      <Card asChild>
        <section className="card work-purpose" aria-labelledby="purpose-heading">
          <h2 id="purpose-heading">{t('Purpose', undefined, 'work')}</h2>
          <p className="pre-wrap">{work.objective || t('No details were written.')}</p>
          <dl className="work-purpose-facts">
            <div className="work-done-when">
              <dt>{t('Done when')}</dt>
              <dd>
                {doneWhen}
                {criteria.length > 0 && status !== 'completed' && (
                  <small className="work-summary-note">{doneWhenState.text}</small>
                )}
              </dd>
            </div>
            <div>
              <dt>{t('Who can see this')}</dt>
              <dd>
                <ClassificationBadge value={work.classification} t={t} />
                <small className="work-summary-note">
                  {t(WHO_CAN_SEE[work.classification] ?? '')}
                </small>
              </dd>
            </div>
            {project && (
              <div>
                <dt>{t('Project')}</dt>
                <dd>
                  <Link href={`${base}/projects/${project.id}`}>{project.name}</Link>
                  {project.clientName && ` (${project.clientName})`}
                </dd>
              </div>
            )}
          </dl>
          {canChange && canChangeContent(status) && (
            <details>
              <summary>{t('Edit the details')}</summary>
              {/* Stays mounted through live updates, so nothing typed is lost. */}
              <ClientWords t={t} areas={['edit-work']}>
                <EditWorkForm
                  organizationId={organizationId}
                  workId={work.id}
                  current={{
                    version: work.version,
                    title: work.title,
                    objective: work.objective ?? '',
                    dueAt: toDateInput(work.dueAt),
                  }}
                />
              </ClientWords>
            </details>
          )}
          {canChange && status === 'awaiting_approval' && (
            <p className="muted">{t('Locked while it is being reviewed.')}</p>
          )}
        </section>
      </Card>

      <Card asChild>
        <div className="card">
          <section aria-labelledby="progress-heading">
            <header className="work-progress-heading">
              <h2 id="progress-heading">{t('Progress')}</h2>
              <Link href={`${base}/work/${work.id}/run`}>{t('Assistant activity')}</Link>
            </header>
            <p>{t(STATE_NOTE[status])}</p>
            {status === 'awaiting_approval' &&
              (openReview ? (
                <p>
                  <PersonLink
                    base={base}
                    membershipId={openReview.approverMembershipId}
                    name={nameOf.get(openReview.approverMembershipId)}
                    fallback={t('The reviewer')}
                  />{' '}
                  {t.parts(
                    'has until {when} to decide. If they deny it, or time runs out, it stops for good.',
                    { when: formatDateTime(openReview.expiresAt, t.language) },
                  )}
                </p>
              ) : (
                <p>
                  {planHolds || overdueHold
                    ? t(
                        'The time for its review has run out, so it stops at the next periodic check, usually within 15 minutes.',
                      )
                    : t(
                        'The reviewer can no longer decide. It stays paused until someone decides.',
                      )}
                  {!planHolds && canAskForReview && (
                    <>
                      {' '}
                      {overdueHold
                        ? t(
                            'To keep it going, ask someone else under Checks and reviews before then.',
                          )
                        : t('Ask someone else under Checks and reviews.')}
                    </>
                  )}
                </p>
              ))}
            {status === 'verifying' &&
              (noEvidenceAsked ? (
                <p>
                  {t.parts('{ownerName} confirms when it is done.', {
                    ownerName: ownerName ?? t('its owner'),
                  })}
                </p>
              ) : unmet.length === 0 ? (
                <p>{t('Everything it needs is in place.')}</p>
              ) : (
                <p>{t('Something under Checks and reviews is still needed.')}</p>
              ))}
            {!finished && status !== 'awaiting_approval' && whoDoesIt && (
              <p className="muted">{whoDoesIt}</p>
            )}
            {runRequested && status === 'ready' && (
              <div className="notice">
                <p>{t('The plan was asked to run. Starting by hand instead cancels that.')}</p>
                <details>
                  <summary>{t('How this works')}</summary>
                  <p>
                    {t(
                      'The status changes here when the plan starts. If nothing picks it up, Ensemus asks again about every 15 minutes.',
                    )}
                  </p>
                </details>
              </div>
            )}
          </section>

          <section className="divided" aria-labelledby="verification-heading">
            <h2 id="verification-heading">{t('Checks and reviews')}</h2>
            {status === 'completed' && detail.evidence.artifactCount > 0 && (
              <p>{t('This is done. Its results are under Files.')}</p>
            )}
            {criteria.length === 0 ? (
              <p className="muted">{t('Owner confirms: no file or review was asked for.')}</p>
            ) : (
              <ul className="list">
                {criteria.map((criterion) => {
                  const missing = unmet.some((u) => u.kind === criterion.kind);
                  return (
                    <li key={criterion.kind}>
                      <span>{t(EVIDENCE[criterion.kind])}</span>
                      <span className={`badge ${missing ? 'attention' : 'done'}`}>
                        {missing ? t('Still needed') : t('In place')}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            {criteria.some((c) => c.kind === 'artifact_exists') &&
              files.length > 0 &&
              unmet.some((u) => u.kind === 'artifact_exists') && (
                <p className="muted gap-above">
                  {t('The plan’s checklist does not count. Attach the result.')}
                </p>
              )}
            {unmet.some((u) => u.kind === 'external_receipt') &&
              (actionConnections.length === 0 ? (
                <p className="muted gap-above">
                  {t('No connected service can confirm this yet.')}{' '}
                  {can(context.role, 'connection.manage') ? (
                    <Link href={`${base}/connections`}>{t('Add one under Connections.')}</Link>
                  ) : (
                    t('An organization owner or admin can add one.')
                  )}
                </p>
              ) : (
                <details className="muted gap-above">
                  <summary>{t('How this works')}</summary>
                  <p>
                    {t(
                      'An email below counts once your mail server accepts it, or once someone who answers for this work says it went. The email shows whose word it rests on.',
                    )}
                  </p>
                </details>
              ))}
            <h3 className="gap-above-large">{t('Reviews')}</h3>
            {reviews.length === 0 ? (
              <p className="muted">
                {finished
                  ? t('Nobody was asked to review this.')
                  : t('Nobody has been asked to review this yet.')}
              </p>
            ) : (
              <ul className="list">
                {reviews.map((review) => (
                  <li key={review.id}>
                    <Link href={`${base}/approvals/${review.id}`}>
                      {t.parts('Review by {name}', {
                        name:
                          nameOf.get(review.approverMembershipId) ?? t('someone no longer here'),
                      })}
                    </Link>
                    <span className="row">
                      {review.status === 'pending' && review.expiresAt.getTime() > now && (
                        <small>
                          {t.parts('Until {when}', {
                            when: formatDateTime(review.expiresAt, t.language),
                          })}
                        </small>
                      )}
                      {/* A review past its time can no longer be decided, whatever its row says. */}
                      <StatusBadge
                        status={
                          review.status === 'pending' && review.expiresAt.getTime() <= now
                            ? 'expired'
                            : review.status === 'cancelled'
                              ? 'closed'
                              : review.outdated
                                ? 'outdated'
                                : review.status
                        }
                        t={t}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {reviews.some((review) => review.outdated) && (
              <p className="muted gap-above">
                {t(
                  'This work has changed since, or the approval has run out. It needs a new review.',
                )}
              </p>
            )}
            {openReview && !finished && (
              <p className="muted gap-above">{t('One review at a time.')}</p>
            )}
            {canAskForReview &&
              (approvers.length === 0 ? (
                <p className="muted gap-above">
                  {t('Someone else has to check this, and nobody else can see it yet.')}{' '}
                  {addSomeone}
                </p>
              ) : (
                <form className="inline-form gap-above" action={requestReviewAction}>
                  {versioned}
                  <Label>
                    {t('Ask for a review from')}
                    <NativeSelect name="approverMembershipId" required defaultValue="">
                      <option value="" disabled>
                        {t('Choose a person')}
                      </option>
                      {approvers.map((member) => (
                        <option key={member.membershipId} value={member.membershipId}>
                          {personLabel(member)}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                  <SubmitButton className="secondary">{t('Request review')}</SubmitButton>
                  <small>
                    {t('They have 3 days. Changing this work afterwards needs a new review.')}
                    {(status === 'running' || status === 'awaiting_approval') &&
                      ` ${t('It is paused until then. If they deny it or the time runs out, it stops for good.')}`}
                  </small>
                </form>
              ))}
          </section>
        </div>
      </Card>

      <WorkComments
        t={t}
        organizationId={organizationId}
        workId={work.id}
        thread={thread}
        // The same people who could be asked to review: active, not the writer, and able to see this.
        people={approvers.map((member) => ({
          id: member.membershipId,
          label: personLabel(member),
        }))}
        showingEarlier={Boolean(before)}
      />

      <Card asChild>
        <section className="card" aria-labelledby="files-heading">
          <h2 id="files-heading">{t('Files')}</h2>
          {files.length === 0 ? (
            <Empty>{t('No files yet.')}</Empty>
          ) : (
            <ul className="list">
              {files.map((file) => (
                <li key={file.id}>
                  {/* A plain link: this is a file download from a route, not a page to navigate to. */}
                  <a href={`${base}/work/${work.id}/files/${file.id}`}>{file.name}</a>
                  <span className="row">
                    <small>
                      {t.parts('{size}, added {date}', {
                        size: formatBytes(file.sizeBytes, t.language),
                        date: formatDate(file.createdAt, t.language),
                      })}
                    </small>
                    {canChange && canDeleteFile(status) && (
                      <ConfirmForm
                        action={deleteArtifactAction}
                        fields={
                          <>
                            {ids}
                            <input type="hidden" name="artifactId" value={file.id} />
                          </>
                        }
                        summary={t('Delete')}
                        summaryLabel={t('Delete {name}', { name: file.name })}
                        consequence={t('Delete {name} for good. It cannot be recovered.', {
                          name: file.name,
                        })}
                        confirmLabel={t('Delete permanently')}
                      />
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {status === 'completed' && canChange && files.length > 0 && (
            <p className="muted gap-above">
              {t('Files on finished work are its record. Reopen it to change them.')}
            </p>
          )}
          {canChange && canChangeContent(status) && (
            <form className="inline-form divided" action={uploadArtifactAction}>
              {ids}
              <input type="hidden" name="requestKey" value={randomUUID()} />
              <Label>
                {t('Attach a file')}
                <FileField
                  {...(t.language !== 'en' && { tooLarge: t(FILE_TOO_LARGE) })}
                  name="file"
                  hint={t('Up to 25 MB. Anyone who can see this work can see it.')}
                />
              </Label>
              <SubmitButton className="secondary" working={t('Uploading')}>
                {t('Upload')}
              </SubmitButton>
            </form>
          )}
        </section>
      </Card>

      <Card asChild>
        <section className="card" aria-labelledby="external-heading">
          <h2 id="external-heading">{t('Changes outside Ensemus')}</h2>
          {externalActions.items.length === 0 ? (
            <p className="muted">
              {t('Nothing proposed yet. Someone else approves each change before it goes out.')}
            </p>
          ) : (
            <ul className="list">
              {externalActions.items.map((action) => (
                <li key={action.id}>
                  <Link href={`${base}/external-actions/${action.id}`}>
                    {action.subject ?? t('An action outside Ensemus')}
                  </Link>
                  <ReceiptStatusBadge
                    status={action.status}
                    statusReason={action.statusReason}
                    t={t}
                  />
                </li>
              ))}
            </ul>
          )}
          {externalActions.next && (
            <p className="muted gap-above">{t('Showing only the 50 most recent.')}</p>
          )}
          {canChange &&
            !finished &&
            (!connectorsEnabled ? (
              <p className="muted gap-above">
                {t(
                  'Sending email is not turned on here. Whoever set up Ensemus for you can turn it on.',
                )}
              </p>
            ) : work.classification === 'restricted' ? (
              <p className="muted gap-above">
                {t('Restricted work cannot be emailed outside Ensemus.')}
              </p>
            ) : senders.length === 0 ? (
              <p className="muted gap-above">
                {t('This organization has no connection that can send email.')}{' '}
                {can(context.role, 'connection.manage') ? (
                  <Link href={`${base}/connections`}>{t('Add one under Connections.')}</Link>
                ) : (
                  t('An organization owner or admin can add one.')
                )}
              </p>
            ) : approvers.length === 0 ? (
              <p className="muted gap-above">
                {t('Someone else has to approve an email, and nobody else can see this work yet.')}{' '}
                {addSomeone}
              </p>
            ) : (
              <details className="gap-above">
                <summary>{t('Propose an email')}</summary>
                <ClientWords t={t} areas={['email']}>
                  <NewEmailForm
                    organizationId={organizationId}
                    target={{ kind: 'propose', workUnitId: work.id }}
                    requestKey={randomUUID()}
                    connections={senders.map((connection) => ({
                      id: connection.id,
                      label: t('{displayName} (sends as {fromAddress})', {
                        displayName: connection.displayName,
                        fromAddress: String(connection.fromAddress),
                      }),
                    }))}
                    approvers={approvers.map((member) => ({
                      id: member.membershipId,
                      label: personLabel(member),
                    }))}
                    {...(senders.length === 1 && senders[0]
                      ? { defaults: { connectionId: senders[0].id } }
                      : {})}
                  />
                </ClientWords>
              </details>
            ))}
        </section>
      </Card>

      <Card asChild>
        <div className="card">
          <section aria-labelledby="owner-heading">
            <h2 id="owner-heading">{t('People', undefined, 'work')}</h2>
            <dl>
              <dt>{t('Accountable owner')}</dt>
              <dd>
                <PersonLink
                  base={base}
                  membershipId={work.ownerMembershipId}
                  name={ownerName}
                  fallback={t('Unknown')}
                />
              </dd>
            </dl>
            {canManage && newOwners.length > 0 && (
              <details className="divided">
                <summary>{t('Hand over to someone else')}</summary>
                <form className="fields gap-above" action={setOwnerAction}>
                  {versioned}
                  <Label>
                    {t('Hand over to')}
                    <small>{t('They answer for it from then on.')}</small>
                    <NativeSelect name="membershipId" required defaultValue="">
                      <option value="" disabled>
                        {t('Choose a person')}
                      </option>
                      {newOwners.map((member) => (
                        <option key={member.membershipId} value={member.membershipId}>
                          {personLabel(member)}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                  <div>
                    <SubmitButton className="secondary">{t('Change owner')}</SubmitButton>
                  </div>
                </form>
              </details>
            )}
            <h3 className="gap-above-large">{t('Also on this work')}</h3>
            {people.length === 0 ? (
              <p className="muted">{t('Nobody else yet.')}</p>
            ) : (
              <ul className="list">
                {people.map((person) => (
                  <li key={person.membershipId}>
                    <span>
                      <PersonLink
                        base={base}
                        membershipId={person.membershipId}
                        name={person.name}
                      />{' '}
                      <small>
                        {t(ROLE_ON_WORK[person.responsibility] ?? person.responsibility)}
                      </small>
                    </span>
                    {(canManage || person.membershipId === context.membershipId) && (
                      <form action={unassignAction}>
                        {ids}
                        <input type="hidden" name="membershipId" value={person.membershipId} />
                        {person.membershipId === context.membershipId ? (
                          <SubmitButton
                            className="secondary"
                            label={t('Take yourself off this work')}
                          >
                            {t('Take yourself off')}
                          </SubmitButton>
                        ) : (
                          <SubmitButton
                            className="secondary"
                            label={t('Remove {name} from this work', { name: person.name })}
                          >
                            {t('Remove')}
                          </SubmitButton>
                        )}
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {canChange && !canManage && (
              <p className="muted gap-above">
                {t.parts(
                  'Only {ownerName} or an organization admin can change the owner, add or remove people, or stop it.',
                  { ownerName: ownerName ?? t('its owner') },
                )}
              </p>
            )}
            {canManage && !finished && newContributors.length > 0 && (
              <form className="inline-form gap-above" action={assignAction}>
                {ids}
                <Label>
                  {t('Add someone')}
                  <NativeSelect name="membershipId" required defaultValue="">
                    <option value="" disabled>
                      {t('Choose a person')}
                    </option>
                    {newContributors.map((member) => (
                      <option key={member.membershipId} value={member.membershipId}>
                        {personLabel(member)}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <SubmitButton className="secondary">{t('Add')}</SubmitButton>
              </form>
            )}
          </section>

          <section className="divided" aria-labelledby="dependencies-heading">
            <h2 id="dependencies-heading">{t('Waits for')}</h2>
            {prerequisites.length === 0 ? (
              <p className="muted">
                {hidden.unfinished > 0 ? t('Nothing you can see.') : t('Nothing.')}
              </p>
            ) : (
              <ul className="list">
                {prerequisites.map((item) => (
                  <li key={item.id}>
                    <Link href={`${base}/work/${item.id}`}>{item.title}</Link>
                    <span className="row">
                      <StatusBadge status={item.status} t={t} />
                      {canChange && !finished && (
                        <form action={removeDependencyAction}>
                          {ids}
                          <input type="hidden" name="prerequisiteId" value={item.id} />
                          <SubmitButton
                            className="secondary"
                            label={t('Stop waiting on {title}', { title: item.title })}
                          >
                            {t('Stop waiting')}
                          </SubmitButton>
                        </form>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {hidden.unfinished > 0 && (
              <div className="notice warn flush gap-above">
                <p>
                  {t.count(
                    hidden.unfinished,
                    'This is also waiting on one piece of work you do not have access to.',
                    'This is also waiting on {count} pieces of work you do not have access to.',
                  )}{' '}
                  {t('Someone who can see it can tell you more.')}
                </p>
                {hidden.stopped > 0 && (
                  <>
                    <p>
                      {t.count(
                        hidden.stopped,
                        'One of these was stopped, so it can never finish.',
                        '{count} of these were stopped, so they can never finish.',
                      )}{' '}
                      {canChange &&
                        !finished &&
                        t(
                          'You can stop waiting on stopped work. This does not show it to you, or change it.',
                        )}
                    </p>
                    {canChange && !finished && (
                      <form action={removeStoppedHiddenPrerequisitesAction}>
                        {ids}
                        <SubmitButton className="secondary">
                          {t('Stop waiting on stopped work')}
                        </SubmitButton>
                      </form>
                    )}
                  </>
                )}
              </div>
            )}
            {canAddDependency && dependencyOptions.length > 0 && (
              <form className="inline-form gap-above" action={addDependencyAction}>
                {ids}
                <Label>
                  {t('Add work it waits for')}
                  <NativeSelect name="prerequisiteId" required defaultValue="">
                    <option value="" disabled>
                      {t('Choose work')}
                    </option>
                    {dependencyOptions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <SubmitButton className="secondary">{t('Add dependency')}</SubmitButton>
                {candidates?.nextCursor && (
                  <small>{t('Showing only your 50 most recent items.')}</small>
                )}
              </form>
            )}
            {canChange && !finished && !canAddDependency && (
              <p className="muted gap-above">
                {t('What it waits for can only change before it is ready, or while it is blocked.')}
              </p>
            )}
            {dependents.length > 0 && (
              <>
                <h3 className="gap-above-large">{t('Waiting on this')}</h3>
                <ul className="list">
                  {dependents.map((item) => (
                    <li key={item.id}>
                      <Link href={`${base}/work/${item.id}`}>{item.title}</Link>
                      <StatusBadge status={item.status} t={t} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </Card>

      <Card asChild>
        <section className="card" aria-labelledby="history-heading">
          <h2 id="history-heading">{t('History')}</h2>
          {history.length === 0 ? (
            <p className="muted">{t('No status changes yet.')}</p>
          ) : (
            <ul className="list">
              {history.map((entry) => (
                <li key={entry.id} className="block">
                  <span className="row">
                    <StatusBadge status={entry.fromStatus} t={t} />
                    <span aria-hidden="true">{t('to')}</span>
                    <span className="visually-hidden">{t('changed to')}</span>
                    <StatusBadge status={entry.toStatus} t={t} />
                    <small>
                      {entry.actorName ?? 'Ensemus'}, {formatDateTime(entry.occurredAt, t.language)}
                    </small>
                  </span>
                  {entry.completionBasis === 'owner_confirmed' && (
                    <p className="gap-above-small">
                      {t.parts(
                        'Confirmed by {actorName} as owner. No file or review was asked for.',
                        { actorName: entry.actorName ?? t('its owner') },
                      )}
                    </p>
                  )}
                  {entry.reason && <p className="gap-above-small">{entry.reason}</p>}
                </li>
              ))}
            </ul>
          )}
          <p className="muted gap-above">
            {t.parts('Last changed {when}.', { when: formatDateTime(work.updatedAt, t.language) })}
          </p>
        </section>
      </Card>
    </div>
  );

  const page = (
    <DraftScope account={actor.userId}>
      <BackLink href={`${base}/work`}>{t('Back to work')}</BackLink>
      <PageHead title={work.title} />
      <ErrorNotice code={error} t={t} />
      <LiveStatus
        url={`/api/v1/organizations/${organizationId}/work-units/${work.id}/events?include=evidence`}
        version={work.version}
        evidence={detail.evidenceStamp}
      />
      {/* The summary comes first, so on a phone the status and next step sit under the title. */}
      <div className="work-detail">
        {summary}
        {story}
      </div>
    </DraftScope>
  );

  // The forms here answer to one version, so none may go while another is on its way.
  return <OneActionAtATime>{page}</OneActionAtATime>;
}
