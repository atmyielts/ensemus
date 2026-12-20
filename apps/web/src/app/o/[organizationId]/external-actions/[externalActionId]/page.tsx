import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { BusinessRevisionForm } from '@/components/business-revision-form';
import { businessRevisionFields } from '@/lib/business-revision-input';
import { businessActionWords, BusinessActionPayload } from '@/components/business-action-payload';
import { businessStatusExplanation } from '@/lib/business-receipt-words';
import { idempotencyKeyFor } from '@ensemus/domain/external-action';
import { randomUUID } from 'node:crypto';
import {
  getExternalActionDetail,
  getWorkDetail,
  listDirectory,
  getBusinessActionRecordId,
  listBusinessRecordReviewers,
} from '@ensemus/application';
import { emailSendPayloadSchema } from '@ensemus/contracts/external-actions';
import { canReadWork, type Classification } from '@ensemus/domain/policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { DraftScope } from '@/components/kept-field';
import { NewEmailForm } from '@/components/new-email-form';
import { ExactEmail } from '@/components/receipt-email';
import { ReceiptList } from '@/components/receipt-list';
import { ReceiptStatusBadge } from '@/components/receipt-status';
import { messageIdHint, statusExplanation } from '@/components/receipt-words';
import { ResolveForm } from '@/components/resolve-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead, personLabel } from '@/components/ui';
import { retryExternalActionAction } from '@/server/external-action-actions';
import { getText, titled } from '@/server/language';
import { getRuntime } from '@/server/runtime';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('External action');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ExternalActionPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; externalActionId: string }>;
  searchParams: Promise<{ error?: string; edit?: string }>;
}) {
  const t = await getText();
  const { organizationId, externalActionId } = await params;
  const { error } = await searchParams;
  const { actor, context, database } = await requireTenant(organizationId);
  if (!UUID.test(externalActionId)) notFound();
  const action = await orNotFound(getExternalActionDetail(database, context, externalActionId));
  const base = `/o/${organizationId}`;
  const facts = {
    status: action.status,
    statusReason: action.statusReason,
    resolvedByName: action.resolvedByName,
  };
  const business = businessActionWords(action.toolName);
  const hint = messageIdHint(action);
  const connectorsEnabled = getRuntime().config.connectorsEnabled;
  const mayAsk = connectorsEnabled && (action.canRetry || action.canRevise);

  // Who can be asked to decide, by the same rule the service applies when it is asked.
  const [work, members] = mayAsk
    ? await Promise.all([
        orNotFound(getWorkDetail(database, context, action.workUnitId)),
        listDirectory(database, context),
      ])
    : [null, []];
  const sourceRecord =
    business && mayAsk ? await getBusinessActionRecordId(database, context, action.id) : null;
  const sourceReviewers = sourceRecord
    ? new Set(
        (await listBusinessRecordReviewers(database, context, sourceRecord)).map(
          (person) => person.membershipId,
        ),
      )
    : null;
  const onWork = new Set(work?.people.map((person) => person.membershipId));
  const approvers = work
    ? members
        .filter(
          (member) =>
            member.status === 'active' &&
            member.membershipId !== context.membershipId &&
            (sourceReviewers === null || sourceReviewers.has(member.membershipId)) &&
            canReadWork(
              {
                classification: work.work.classification as Classification,
                ownerMembershipId: work.work.ownerMembershipId,
                isAssigned: onWork.has(member.membershipId),
              },
              { membershipId: member.membershipId, role: member.role },
            ),
        )
        .map((member) => ({ id: member.membershipId, label: personLabel(member) }))
    : [];
  const mail = emailSendPayloadSchema.safeParse(action.payload);
  const explanation = business ? businessStatusExplanation(facts, t) : statusExplanation(facts, t);
  const revisionFields = business
    ? businessRevisionFields(action.toolName, action.payload, t)
    : null;

  return (
    <DraftScope account={actor.userId}>
      <BackLink href={`${base}/external-actions`}>{t('Back to external actions')}</BackLink>
      <PageHead title={business ? t(business) : (action.subject ?? t('External action'))} />
      <ErrorNotice code={error} t={t} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="what-happened-heading">
            <h2 id="what-happened-heading">{t('What happened')}</h2>
            <dl className="facts">
              <div>
                <dt>{t('Status')}</dt>
                <dd>
                  <ReceiptStatusBadge {...facts} t={t} />
                </dd>
              </div>
              <div>
                <dt>{t('Work', undefined, 'one')}</dt>
                <dd>
                  <Link href={`${base}/work/${action.workUnitId}`}>{action.workTitle}</Link>
                </dd>
              </div>
              <div>
                <dt>{t('Goes through')}</dt>
                <dd>{action.connectionName}</dd>
              </div>
              <div>
                <dt>{t('Last changed')}</dt>
                <dd>{formatDateTime(action.updatedAt, t.language)}</dd>
              </div>
            </dl>
            {action.status === 'unknown' ? (
              <div className="notice unknown gap-above flush">
                <p>{explanation}</p>
                <p className="gap-above">
                  {t.parts(
                    business
                      ? 'Ensemus request key: {code}'
                      : hint.whole
                        ? 'Message-ID: {code}'
                        : 'The Message-ID starts with: {code}',
                    {
                      code: (
                        <code className="source-reference">
                          {business ? idempotencyKeyFor(action.id) : hint.value}
                        </code>
                      ),
                    },
                  )}
                </p>
                {!action.canResolve && (
                  <p className="gap-above">
                    {t(
                      'The accountable owner of this work or an organization admin says what they found.',
                    )}
                  </p>
                )}
              </div>
            ) : (
              <p className="gap-above">{explanation}</p>
            )}
            {action.status === 'sent' && action.externalId && (
              <p className="muted">
                {business ? t('Source reference', undefined, 'record') : 'Message-ID'}:{' '}
                <code className="source-reference">{action.externalId}</code>
              </p>
            )}
            {action.resolutionReason && (
              <>
                <h3 className="gap-above-large">
                  {action.resolvedByName
                    ? t('What {name} found', { name: action.resolvedByName })
                    : t('What someone no longer here found')}
                </h3>
                <p className="pre-wrap">{action.resolutionReason}</p>
              </>
            )}
            {action.approvalId && (
              <p className="gap-above">
                <Link href={`${base}/approvals/${action.approvalId}`}>{t('See its approval')}</Link>
              </p>
            )}
            {action.supersedesId && (
              <p className="gap-above">
                <Link href={`${base}/external-actions/${action.supersedesId}`}>
                  {t('See the version this replaced')}
                </Link>
              </p>
            )}
            {action.retryOfId && (
              <p className="gap-above">
                <Link href={`${base}/external-actions/${action.retryOfId}`}>
                  {t('See the action this asks for again')}
                </Link>
              </p>
            )}
          </section>
        </Card>

        {action.canResolve && (
          <Card asChild>
            <section className="card" aria-labelledby="resolve-heading">
              <h2 id="resolve-heading">{t('Say what you found')}</h2>
              <ResolveForm
                organizationId={organizationId}
                externalActionId={action.id}
                version={action.version}
                t={t}
              />
            </section>
          </Card>
        )}

        {action.canRetry && connectorsEnabled && (
          <Card asChild>
            <section className="card" aria-labelledby="retry-heading">
              <h2 id="retry-heading">{t('Ask for it again')}</h2>
              {approvers.length === 0 ? (
                <p className="muted">
                  {t('Nobody else who can see this work is able to approve it.')}
                </p>
              ) : (
                <form className="inline-form" action={retryExternalActionAction}>
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="id" value={action.id} />
                  <Label>
                    {t('Who approves it this time?')}
                    <NativeSelect name="approverMembershipId" required defaultValue="">
                      <option value="" disabled>
                        {t('Choose a person')}
                      </option>
                      {approvers.map((approver) => (
                        <option key={approver.id} value={approver.id}>
                          {approver.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                  <SubmitButton className="secondary">{t('Ask for approval')}</SubmitButton>
                  <small>
                    {t(
                      'This makes a new action with the same words, and it needs its own approval. Nothing goes until someone gives it.',
                    )}
                  </small>
                </form>
              )}
            </section>
          </Card>
        )}

        {business ? (
          <>
            <BusinessActionPayload t={t} tool={action.toolName} payload={action.payload} />
            {action.canRevise &&
              connectorsEnabled &&
              revisionFields &&
              (approvers.length === 0 ? (
                <p className="muted">
                  {t('No independent reviewer with the required access is available.')}
                </p>
              ) : (
                <ClientWords t={t} areas={['source-change']}>
                  <BusinessRevisionForm
                    organizationId={organizationId}
                    externalActionId={action.id}
                    version={action.version}
                    requestKey={randomUUID()}
                    fields={revisionFields}
                    approvers={approvers}
                  />
                </ClientWords>
              ))}
          </>
        ) : (
          <Card asChild>
            <section className="card" aria-labelledby="exact-heading">
              <h2 id="exact-heading">{t('Exactly what this covers')}</h2>
              <ExactEmail payload={action.payload} t={t} />
              {action.canRevise && connectorsEnabled && mail.success && (
                <details className="gap-above">
                  <summary>{t('Change what would be sent')}</summary>
                  {approvers.length === 0 ? (
                    <p className="muted">
                      {t('Nobody else who can see this work is able to approve it.')}
                    </p>
                  ) : (
                    <ClientWords t={t} areas={['email']}>
                      <NewEmailForm
                        organizationId={organizationId}
                        target={{
                          kind: 'revise',
                          externalActionId: action.id,
                          version: action.version,
                        }}
                        connections={[]}
                        approvers={approvers}
                        requestKey={randomUUID()}
                        defaults={{
                          to: mail.data.to.join(', '),
                          cc: mail.data.cc?.join(', ') ?? '',
                          bcc: mail.data.bcc?.join(', ') ?? '',
                          replyTo: mail.data.reply_to ?? '',
                          subject: mail.data.subject,
                          textBody: mail.data.text_body,
                        }}
                      />
                    </ClientWords>
                  )}
                </details>
              )}
            </section>
          </Card>
        )}

        <Card asChild>
          <section className="card" aria-labelledby="receipts-heading">
            <h2 id="receipts-heading">{t('Receipts')}</h2>
            <p className="muted">
              {action.attemptCount === 0
                ? t('Ensemus has not tried to send this.')
                : action.attemptCount === 1
                  ? t('Ensemus has tried to send this once.')
                  : t(
                      'Ensemus has tried {count} times, and every earlier try definitely did not go.',
                      { count: action.attemptCount },
                    )}
            </p>
            <ReceiptList receipts={action.receipts} business={business !== null} t={t} />
          </section>
        </Card>

        <details className="card">
          <summary>{t('Technical details')}</summary>
          <dl>
            <dt>{t('What the approval binds')}</dt>
            <dd>
              <code>{action.requestHash}</code>
            </dd>
          </dl>
          <pre tabIndex={0} aria-label={t('The exact action, as stored')}>
            {JSON.stringify(action.payload, null, 2)}
          </pre>
        </details>
      </div>
    </DraftScope>
  );
}
