import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  businessActionWords,
  businessPayload,
  BusinessActionPayload,
} from '@/components/business-action-payload';
import { getApproval, listDirectory } from '@ensemus/application';
import { getAgentActionForApproval } from '@ensemus/application/ai-tool-approvals';
import { effectiveApprovalStatus } from '@ensemus/domain/approval';
import { EMAIL_SEND_TOOL } from '@ensemus/domain/external-action';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ConfirmForm } from '@/components/confirm-form';
import { DraftScope, KeptTextarea } from '@/components/kept-field';
import { ExactEmail } from '@/components/receipt-email';
import { PersonLink } from '@/components/relationship-parts';
import { SubmitButton } from '@/components/submit-button';
import {
  BackLink,
  ClassificationBadge,
  ErrorNotice,
  formatBytes,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';
import { decideApprovalAction } from '@/server/work-actions';
import {
  AgentFacts,
  AgentInconsistent,
  AgentPayload,
  agentRisk,
  agentToolWords,
  suiteOf,
} from './agent-action';
import { getText, titled } from '@/server/language';
import { phrase, phrases, type Text } from '@/lib/text';

export const generateMetadata = titled('Approval');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TOOL_WORDS: Record<string, string> = phrases({
  'work.review': 'Review this work and decide whether it is acceptable',
  [EMAIL_SEND_TOOL]: 'Send an email through your mail server, exactly as written below',
});

const SENSITIVE = new Set(['confidential', 'restricted']);

/** What is at stake, said plainly. An action nobody described is treated as a warning, not as safe. */
function riskOf(toolName: string, classification: string, holdsWork: boolean, t: Text) {
  if (toolName === EMAIL_SEND_TOOL) {
    const leaves = t(
      'This leaves your organization, and it cannot be taken back once it goes. Your approval covers exactly what is shown here, so changing any of it needs a new approval.',
    );
    return SENSITIVE.has(classification)
      ? `${leaves} ${t('This work is sensitive, so check that nothing here should stay inside.')}`
      : leaves;
  }
  if (businessActionWords(toolName))
    return (
      t(
        'Approval lets Ensemus attempt exactly the change shown below in the connected system. Changing the proposal needs a new approval.',
      ) +
      (toolName === 'accounting.invoice_draft.create'
        ? ` ${t('Invoice drafts post and pay nothing.')}`
        : '')
    );
  if (toolName !== 'work.review') {
    return t(
      'Not assessed. Ensemus has no description of this action, so read its technical details before deciding.',
    );
  }
  const stakes = holdsWork
    ? t(
        'This work is paused until you decide. Approving lets it carry on, and denying stops it for good.',
      )
    : t(
        'Your decision is recorded as a review of this work, and it does not start or stop anything.',
      );
  const sensitivity = SENSITIVE.has(classification)
    ? ` ${t('This work is sensitive, so check that nothing here should stay with fewer people.')}`
    : '';
  return `${stakes} ${t('Nothing outside Ensemus changes.')}${sensitivity}`;
}

/** The subject of a proposed email, when the stored action has one to name it by. */
function subjectOf(action: unknown) {
  const payload = (action as { payload?: { subject?: unknown } } | null)?.payload;
  return typeof payload?.subject === 'string' && payload.subject.trim() ? payload.subject : null;
}

export default async function ApprovalPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; approvalId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, approvalId } = await params;
  const { error } = await searchParams;
  const { actor, context, database } = await requireTenant(organizationId);
  if (!UUID.test(approvalId)) notFound();
  const { approval, work, approverName, isMine, files, missingFileCount, decisions } =
    await orNotFound(getApproval(database, context, approvalId));
  const [members, agent] = await Promise.all([
    listDirectory(database, context),
    orNotFound(getAgentActionForApproval(database, context, approvalId)),
  ]);
  const base = `/o/${organizationId}`;

  // A pending approval past its time can no longer be decided, so it is not shown as open.
  const status = effectiveApprovalStatus(approval);
  const pending = status === 'pending';
  const requestedByMe = approval.requestedByMembershipId === context.membershipId;
  const businessTool = businessActionWords(approval.toolName);
  const businessWords = businessTool && t(businessTool);
  const businessValid =
    !businessWords ||
    businessPayload(approval.toolName, (approval.action as { payload?: unknown }).payload) !== null;
  const canDecide = isMine && pending && !requestedByMe && businessValid;
  const requesterName = approval.requestedByMembershipId
    ? (members.find((m) => m.membershipId === approval.requestedByMembershipId)?.name ??
      t('Someone no longer here'))
    : null;
  const requester = requesterName ?? t('Ensemus, as part of the plan');
  // Only the approval that paused the work can release it (see decideApproval).
  const holdingWork = approval.holdsWork && work.status === 'awaiting_approval';
  const isReview = approval.toolName === 'work.review';
  const isEmail = approval.toolName === EMAIL_SEND_TOOL;
  const suite = agent ? suiteOf(agent, t) : null;
  const agentTool = agent ? agentToolWords(agent) : null;
  const agentWords = agentTool && t(agentTool);
  const subject = isEmail ? subjectOf(approval.action) : null;

  // The title names the decision itself, in the words someone would use for it.
  const title = isReview
    ? t('Review “{title}”', { title: work.title })
    : businessWords
      ? t('{businessWords} for “{title}”', { businessWords, title: work.title })
      : agentWords
        ? t('{agentWords} for “{title}”', { agentWords, title: work.title })
        : isEmail
          ? subject
            ? t('Send the email “{subject}”', { subject })
            : t('Send an email for “{title}”', { title: work.title })
          : t('Approve an action on “{title}”', { title: work.title });

  // One sentence: who asked, whom, and by when (or how it ended).
  const asker = requestedByMe
    ? t('You', undefined, 'asker')
    : agent
      ? t('The assistant {agentName}', { agentName: agent.agentName })
      : (requesterName ?? t('Ensemus'));
  const whom = isMine
    ? requestedByMe
      ? t('yourself')
      : t('you', undefined, 'asked')
    : (approverName ?? t('someone who is no longer here'));
  // Ensemus asks on its own only as a step of the work's plan, and the sentence says so.
  const byThePlan = !requestedByMe && !agent && !requesterName;
  const decided = approval.decidedAt ? formatDateTime(approval.decidedAt, t.language) : null;
  const asked = { asker, whom, plan: byThePlan ? t(', as part of the plan,') : '' };
  const when = formatDateTime(approval.expiresAt, t.language);
  const sentence: ReactNode = pending
    ? t.parts('{asker} asked {whom}{plan} to decide by {when}.', { ...asked, when })
    : status === 'approved'
      ? decided
        ? t.parts('{asker} asked {whom}{plan} to decide, and it was approved on {decided}.', {
            ...asked,
            decided,
          })
        : t.parts('{asker} asked {whom}{plan} to decide, and it was approved.', asked)
      : status === 'denied'
        ? decided
          ? t.parts('{asker} asked {whom}{plan} to decide, and it was denied on {decided}.', {
              ...asked,
              decided,
            })
          : t.parts('{asker} asked {whom}{plan} to decide, and it was denied.', asked)
        : status === 'expired'
          ? t.parts('{asker} asked {whom}{plan} to decide, and the time ran out on {when}.', {
              ...asked,
              when,
            })
          : decided
            ? t.parts(
                '{asker} asked {whom}{plan} to decide, and it was closed without a decision on {decided}.',
                { ...asked, decided },
              )
            : t.parts(
                '{asker} asked {whom}{plan} to decide, and it was closed without a decision.',
                asked,
              );

  const bound = (decision: 'approve' | 'deny') => (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="approvalId" value={approval.id} />
      <input type="hidden" name="shownHash" value={approval.actionHash} />
      <input type="hidden" name="decision" value={decision} />
    </>
  );

  const affects = businessWords
    ? t('Exactly the source record or draft shown below.')
    : isReview
      ? files.length + missingFileCount === 0
        ? t('This work. No files are attached to it.')
        : t.count(
            files.length + missingFileCount,
            'This work, and one file.',
            'This work, and {count} files.',
          )
      : isEmail
        ? t('Everyone listed in the email below.')
        : suite || agent?.email
          ? t('Exactly what is shown below, and nothing else.')
          : t('Described in the technical details.');

  const ifApproved = businessWords
    ? t(
        'If you approve, Ensemus queues the change. Check its receipt on the Work page to learn whether the connected system accepted it.',
      )
    : isEmail
      ? t('If you approve, Ensemus sends exactly this, once, through your mail server.')
      : agent
        ? t('If you approve, the assistant makes exactly this change, once.')
        : holdingWork
          ? t('If you approve, the work carries on from where it paused.')
          : t('If you approve, it is recorded as the review of this work.');

  const stateNotice =
    isMine && pending && requestedByMe ? (
      <p className="notice warn flush">
        {t(
          'You asked for this approval, so someone else has to decide it. Ask for a new review from another person once this one has closed.',
        )}
      </p>
    ) : status === 'expired' ? (
      <p className="notice warn flush">
        {t('The time to decide has passed, so this can no longer be approved.')}{' '}
        {holdingWork
          ? t(
              'The work it paused stops at the next periodic check, unless someone asks for a new review first.',
            )
          : approval.holdsWork && work.status === 'cancelled'
            ? t('The work it paused has stopped.')
            : t('Ask for a new review if it is still needed.')}
      </p>
    ) : status === 'cancelled' ? (
      <p className="notice flush">
        {isEmail
          ? t(
              'This was closed, so it cannot be spent. Someone changed what would be sent, the work stopped, or the person asked lost access to it.',
            )
          : t(
              'This was closed without a decision, because the work changed, finished or was reopened, or the person asked lost access to it.',
            )}
      </p>
    ) : !isMine && pending ? (
      <p className="notice flush">
        {t('{approverName} decides this one.', {
          approverName: approverName ?? t('Someone else'),
        })}
      </p>
    ) : null;

  return (
    <DraftScope account={actor.userId}>
      <BackLink href={`${base}/approvals`}>{t('Back to approvals')}</BackLink>
      <PageHead title={title} description={sentence} />
      <ErrorNotice code={error} t={t} />
      <div className="detail-layout">
        <div className="stack">
          {agent && <AgentInconsistent t={t} view={agent} />}
          {stateNotice}

          {decisions.length > 0 && (
            <Card asChild>
              <section className="card" aria-labelledby="decision-heading">
                <h2 id="decision-heading">{t('Decision')}</h2>
                <ul className="list">
                  {decisions.map((decision) => (
                    <li key={decision.decidedAt.toISOString()} className="block">
                      <strong>
                        {t.parts('{detail} by {actorName}', {
                          detail: decision.decision === 'approve' ? t('Approved') : t('Denied'),
                          actorName: decision.actorName,
                        })}
                      </strong>{' '}
                      <small>{formatDateTime(decision.decidedAt, t.language)}</small>
                      {decision.reason && (
                        <p className="pre-wrap gap-above-small">{decision.reason}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            </Card>
          )}

          <Card asChild>
            <section className="card" aria-labelledby="summary-heading">
              <h2 id="summary-heading">{pending ? t('What would change') : t('What was asked')}</h2>
              <dl className="approval-pairs">
                <div className="wide">
                  <dt>{t('Asked for')}</dt>
                  <dd>
                    {businessWords ??
                      agentWords ??
                      t(
                        TOOL_WORDS[approval.toolName] ??
                          phrase('An action Ensemus has no description for'),
                      )}
                  </dd>
                </div>
                <div className="wide">
                  <dt>{t('Applies to')}</dt>
                  <dd>
                    <span className="row">
                      <Link href={`${base}/work/${work.id}`}>{work.title}</Link>
                      <StatusBadge status={work.status} t={t} />
                      <ClassificationBadge value={work.classification} t={t} />
                    </span>
                  </dd>
                </div>
                {/* What is at stake only matters while it can still be decided. */}
                {pending && (
                  <div className="wide">
                    <dt>{t('What could happen')}</dt>
                    <dd>
                      {agent
                        ? agentRisk(agent, suite, t)
                        : riskOf(approval.toolName, work.classification, holdingWork, t)}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{t('What this affects')}</dt>
                  <dd>{affects}</dd>
                </div>
                {/* Once decided or closed, when it would have run out no longer matters. */}
                {(pending || status === 'expired') && (
                  <div>
                    <dt>{status === 'expired' ? t('Expired') : t('Decide by')}</dt>
                    <dd>{formatDateTime(approval.expiresAt, t.language)}</dd>
                  </div>
                )}
              </dl>
            </section>
          </Card>

          {isReview && (
            <Card asChild>
              <section className="card" aria-labelledby="covers-heading">
                <h2 id="covers-heading">{t('What this review covers')}</h2>
                <p>
                  {t.parts(
                    'The title and objective of {link}, as they stood when this was asked for. The work last changed on {when}.',
                    {
                      link: <Link href={`${base}/work/${work.id}`}>{work.title}</Link>,
                      when: formatDateTime(work.updatedAt, t.language),
                    },
                  )}
                </p>
                {files.length === 0 && missingFileCount === 0 ? (
                  <p className="muted">{t('No files were attached.')}</p>
                ) : (
                  <ul className="list">
                    {files.map((file) => (
                      <li key={file.id}>
                        <a href={`${base}/work/${work.id}/files/${file.id}`}>{file.name}</a>
                        <small>{formatBytes(file.sizeBytes, t.language)}</small>
                      </li>
                    ))}
                  </ul>
                )}
                {missingFileCount > 0 && (
                  <p className="notice warn">
                    {t.count(
                      missingFileCount,
                      'One file this covered has since been deleted.',
                      '{count} files this covered has since been deleted.',
                    )}
                  </p>
                )}
              </section>
            </Card>
          )}

          {agent && <AgentPayload t={t} view={agent} suite={suite} />}
          {businessWords && (
            <BusinessActionPayload
              t={t}
              tool={approval.toolName}
              payload={(approval.action as { payload?: unknown }).payload}
            />
          )}
          {isEmail && (
            <Card asChild>
              <section className="card" aria-labelledby="email-heading">
                <h2 id="email-heading">{t('The exact email')}</h2>
                <ExactEmail t={t} payload={(approval.action as { payload?: unknown }).payload} />
              </section>
            </Card>
          )}

          {canDecide && (
            <Card asChild>
              <section className="card approval-decision" aria-labelledby="decide-heading">
                <h2 id="decide-heading">{t('Your decision is needed')}</h2>
                <form className="fields" action={decideApprovalAction}>
                  {bound('approve')}
                  <p>
                    {ifApproved}{' '}
                    <span className="muted">
                      {t(
                        'Your approval covers exactly what is shown here. If anything changes, it needs a new approval.',
                      )}
                    </span>
                  </p>
                  <Label>
                    {t('Note for approving')}
                    <small>{t('Optional. People on this work can read it.')}</small>
                    <KeptTextarea keep="approve" name="reason" maxLength={2000} rows={3} />
                  </Label>
                  <div>
                    <SubmitButton>{t('Approve')}</SubmitButton>
                  </div>
                </form>
                <div className="divided">
                  {holdingWork ? (
                    <ConfirmForm
                      action={decideApprovalAction}
                      fields={bound('deny')}
                      summary={t('Deny instead')}
                      reasonLabel={t('Why are you denying this? People on this work can read it.')}
                      consequence={t(
                        'Deny this and stop the work for good. It cannot be restarted.',
                      )}
                      confirmLabel={t('Deny and stop the work')}
                    />
                  ) : (
                    <details className="confirm">
                      <summary>{t('Deny instead')}</summary>
                      <form className="fields" action={decideApprovalAction}>
                        {bound('deny')}
                        <p>
                          {isEmail || businessWords
                            ? t(
                                'If you deny it, it is not sent, and it will not be without a new approval.',
                              )
                            : agent
                              ? t('If you deny it, the assistant does not make this change.')
                              : t(
                                  'If you deny it, the work stays as it is, without your approval.',
                                )}
                        </p>
                        <Label>
                          {t('Reason for denying')}
                          <small>{t('Optional. People on this work can read it.')}</small>
                          <KeptTextarea keep="deny" name="reason" maxLength={2000} rows={3} />
                        </Label>
                        <div>
                          <SubmitButton className="danger">{t('Deny')}</SubmitButton>
                        </div>
                      </form>
                    </details>
                  )}
                </div>
              </section>
            </Card>
          )}
        </div>

        <aside className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="about-heading">
              <h2 id="about-heading">{t('About this approval')}</h2>
              <dl className="approval-pairs">
                <div>
                  <dt>{t('Status')}</dt>
                  <dd>
                    <StatusBadge status={status === 'cancelled' ? 'closed' : status} t={t} />
                  </dd>
                </div>
                {agent ? (
                  <AgentFacts t={t} view={agent} />
                ) : (
                  <div>
                    <dt>{t('Asked by')}</dt>
                    <dd>
                      {requesterName && approval.requestedByMembershipId ? (
                        <PersonLink
                          base={`/o/${organizationId}`}
                          membershipId={approval.requestedByMembershipId}
                          name={requesterName}
                          fallback={t('Unknown')}
                        />
                      ) : (
                        requester
                      )}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{t('Who decides')}</dt>
                  <dd>
                    {isMine ? (
                      approverName ? (
                        t('You ({approverName})', { approverName })
                      ) : (
                        t('You')
                      )
                    ) : approverName ? (
                      <PersonLink
                        base={`/o/${organizationId}`}
                        membershipId={approval.approverMembershipId}
                        name={approverName}
                        fallback={t('Unknown')}
                      />
                    ) : (
                      t('Someone no longer here')
                    )}
                  </dd>
                </div>
                {approval.decidedAt && (
                  <div>
                    <dt>
                      {status === 'approved' || status === 'denied' ? t('Decided') : t('Closed')}
                    </dt>
                    <dd>{formatDateTime(approval.decidedAt, t.language)}</dd>
                  </div>
                )}
              </dl>
            </section>
          </Card>
          <details className="card">
            <summary>{t('Technical details')}</summary>
            <pre tabIndex={0} aria-label={t('The exact action, as stored')}>
              {JSON.stringify(approval.action, null, 2)}
            </pre>
          </details>
        </aside>
      </div>
    </DraftScope>
  );
}
