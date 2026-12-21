import { listConnections } from '@ensemus/application';
import { listRuleMembers } from '@ensemus/application/automation-rules';
import { listSharedInboxes } from '@ensemus/application/shared-inboxes';
import { EMAIL_CONNECTOR_TYPE } from '@ensemus/domain/external-action';
import Link from 'next/link';
import { InboxSetup } from '@/components/automation/inbox-setup';
import { ClientWords } from '@/components/client-words';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { phrase, phrases } from '@/lib/text';
import { removeSharedInboxAction, setSharedInboxActiveAction } from '@/server/shared-inbox-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Shared inboxes');

const CATEGORY: Readonly<Record<string, string>> = phrases({
  invoice: 'Invoice',
  order: 'Order',
  complaint: 'Complaint',
  question: 'Question',
  other: 'Email',
});

function outcome(message: { status: string; resultCode: string | null }) {
  if (message.status === 'new') return phrase('Waiting to be filed');
  if (message.status === 'skipped') return phrase('Could not be filed');
  if (message.resultCode === 'FILED_WITH_REPLY') return phrase('Filed, reply waiting for approval');
  if (message.resultCode?.startsWith('REPLY_')) return phrase('Filed, reply could not be drafted');
  return phrase('Filed');
}

export default async function SharedInboxesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const admin = context.role === 'owner' || context.role === 'admin';
  const inboxes = await orNotFound(listSharedInboxes(database, context));
  const members = admin
    ? (await listRuleMembers(database, context)).map((m) => ({ id: m.membershipId, name: m.name }))
    : [];
  const emailConnections = admin
    ? (await listConnections(database, context))
        .filter((c) => c.connectorType === EMAIL_CONNECTOR_TYPE && c.state === 'active')
        .map((c) => ({ id: c.id, name: c.displayName }))
    : [];
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/clients`}>{t('Clients and projects')}</BackLink>
      <PageHead
        title={t('Shared inboxes')}
        description={t(
          'Mail to a shared address is filed as work by a triage assistant, as the person you choose. A reply is drafted for a second person to approve, and nothing is sent until they do.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      {query.notice === 'removed' && (
        <p className="notice good" role="status">
          {t('Removed.')}
        </p>
      )}
      <div className="stack">
        {inboxes.length === 0 && (
          <section className="card fields">
            <p className="muted">{t('No shared inboxes you run or approve for yet.')}</p>
          </section>
        )}
        {inboxes.map((inbox) => (
          <section key={inbox.id} className="card fields" aria-labelledby={`inbox-${inbox.id}`}>
            <h2 id={`inbox-${inbox.id}`}>
              {inbox.name} <small className="muted">{inbox.addressLabel}</small>
            </h2>
            <p className="muted">
              {inbox.status === 'active'
                ? t('Taking mail.')
                : inbox.stopCode === 'PERSON_LEFT'
                  ? t('Paused because the person it files work as left.')
                  : inbox.stopCode === 'RESTORED'
                    ? t(
                        'Paused because Ensemus was restored from a backup. Turn it on again if you still want it.',
                      )
                    : t('Paused.')}{' '}
              {inbox.repliesOn
                ? t('Replies are drafted for approval.')
                : t('No replies are drafted.')}
            </p>
            {inbox.messages.length === 0 ? (
              <p className="muted">{t('No mail yet.')}</p>
            ) : (
              <ul>
                {inbox.messages.map((message) => (
                  <li key={message.id}>
                    {formatDateTime(message.receivedAt, t.language)}, {message.fromAddress}:{' '}
                    {message.urgent && <strong>{t('urgent')} </strong>}
                    {message.category ? `${t(CATEGORY[message.category] ?? 'Email')}, ` : ''}
                    {message.subject || t('(no subject)')}. {t(outcome(message))}
                    {message.workUnitId && (
                      <>
                        {' '}
                        <Link href={`${base}/work/${message.workUnitId}`}>
                          {t('Open the work')}
                        </Link>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {admin && (
              <>
                <form action={setSharedInboxActiveAction.bind(null, organizationId)}>
                  <input type="hidden" name="id" value={inbox.id} />
                  <input type="hidden" name="version" value={inbox.version} />
                  <input
                    type="hidden"
                    name="active"
                    value={inbox.status === 'active' ? 'no' : 'yes'}
                  />
                  <SubmitButton className="secondary" working={t('Saving')}>
                    {inbox.status === 'active' ? t('Pause') : t('Take mail again')}
                  </SubmitButton>
                </form>
                <ConfirmForm
                  action={removeSharedInboxAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="id" value={inbox.id} />}
                  summary={t('Remove')}
                  summaryLabel={t('Remove {name}', { name: inbox.name })}
                  consequence={t(
                    'Its forwarding address stops working and the mail kept here is deleted. Work it filed stays.',
                  )}
                  confirmLabel={t('Remove it')}
                />
              </>
            )}
          </section>
        ))}
        {admin && (
          <section className="card fields" aria-labelledby="new-inbox-heading">
            <h2 id="new-inbox-heading">{t('New shared inbox')}</h2>
            <p className="muted">
              {t(
                'Replies need an email connection and a second person to approve them. Without both, mail is still filed as work.',
              )}
            </p>
            <ClientWords t={t} areas={['inbox-setup']}>
              <InboxSetup
                organizationId={organizationId}
                members={members}
                emailConnections={emailConnections}
              />
            </ClientWords>
          </section>
        )}
      </div>
    </>
  );
}
