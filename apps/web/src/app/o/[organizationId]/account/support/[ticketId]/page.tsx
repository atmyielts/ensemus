import { getTicket, supportContentWritable } from '@ensemus/application/saas/support';
import { ConfirmForm } from '@/components/confirm-form';
import { BackLink, ErrorNotice, PageHead, formatDateTime } from '@/components/ui';
import { closeTicketAction } from '@/server/support-actions';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { SupportMessageForm } from '../message-form';
import { getText, titled } from '@/server/language';
import { phrase } from '@/lib/text';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Support ticket');
// English shows each category as it is on record, the other languages in their own words.
const categoryWords: Record<string, string> = {
  account: phrase('account'),
  billing: phrase('billing'),
  incident: phrase('incident'),
  security: phrase('security'),
  other: phrase('other'),
};
const statusWords: Record<string, string> = {
  open: phrase('open'),
  waiting_on_customer: phrase('waiting on customer'),
  waiting_on_support: phrase('waiting on support'),
  resolved: phrase('resolved'),
  closed: phrase('closed'),
};
export default async function TicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; ticketId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, ticketId } = await params,
    { database, context } = await requireAccountTenant(organizationId),
    [ticket, writable] = await Promise.all([
      orNotFound(getTicket(database, context, ticketId)),
      orNotFound(supportContentWritable(database, context)),
    ]);
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account/support`}>{t('All tickets')}</BackLink>
      <PageHead
        title={ticket.subject}
        description={`${t(categoryWords[ticket.category] ?? ticket.category)} · ${t(statusWords[ticket.status] ?? ticket.status.replaceAll('_', ' '))}`}
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      <p className="notice">
        {t(
          "This conversation is visible to support and your organization's administrators. Keep secrets and credentials out of messages.",
        )}
      </p>
      <ol className="list">
        {ticket.messages.map((message) => (
          <li key={message.id}>
            <article className="stack">
              <div>
                <strong>
                  {message.authorKind === 'support' ? t('Support') : t('Your organization')}
                </strong>
                <p className="muted">{formatDateTime(message.createdAt, t.language)}</p>
              </div>
              <p className="pre-wrap">{message.body}</p>
            </article>
          </li>
        ))}
      </ol>
      {!writable ? (
        <p className="notice" role="status">
          {t('Erasure has started. This conversation is read-only.')}
        </p>
      ) : ticket.status === 'closed' ? (
        <p className="notice">
          {t('This ticket is closed. You can open a new ticket for another issue.')}
        </p>
      ) : (
        <>
          <section className="stack" aria-labelledby="ticket-reply">
            <h2 id="ticket-reply">{t('Reply')}</h2>
            <ClientWords t={t} areas={['support-message', 'account-notice']}>
              <SupportMessageForm
                organizationId={organizationId}
                ticket={{ id: ticket.id, version: ticket.version }}
              />
            </ClientWords>
          </section>
          <ConfirmForm
            action={closeTicketAction}
            summary={t('Close this ticket')}
            consequence={t('This conversation is finished. Any new issue will need a new ticket.')}
            confirmLabel={t('Close ticket')}
            fields={
              <>
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="ticketId" value={ticket.id} />
                <input type="hidden" name="version" value={ticket.version} />
              </>
            }
          />
        </>
      )}
    </div>
  );
}
