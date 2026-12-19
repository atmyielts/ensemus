import {
  getPublishedCoverage,
  listTickets,
  supportContentWritable,
} from '@ensemus/application/saas/support';
import { loadSaasConfig } from '@ensemus/config';
import { withinCoverage } from '@ensemus/saas/support';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { BackLink, Empty, formatDateTime, PageHead } from '@/components/ui';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { SupportMessageForm } from './message-form';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Support');
const labels: Record<string, string> = phrases({
  waiting_on_customer: 'Waiting for your reply',
  waiting_on_support: 'Waiting for support',
  resolved: 'Resolved',
  closed: 'Closed',
});
const weekdays: readonly string[] = phrases([
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]);
export default async function SupportPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireAccountTenant(organizationId),
    [tickets, coverage, writable] = await Promise.all([
      orNotFound(listTickets(database, context)),
      getPublishedCoverage(database),
      orNotFound(supportContentWritable(database, context)),
    ]);
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account`}>{t('Account')}</BackLink>
      <PageHead
        title={t('Support')}
        description={t('Ask for help with your account, billing, an incident or security.')}
      />
      <p className="notice">
        {t(
          "Support sees what you write in your tickets. It has no default access to your organization's work or other records.",
        )}
      </p>
      <section className="stack" aria-labelledby="support-coverage">
        <h2 id="support-coverage">{t('When support is available')}</h2>
        {coverage ? (
          <>
            <p>
              {t(
                withinCoverage(coverage.windows, coverage.timezone, new Date())
                  ? 'Within published coverage. Times below use {zone}.'
                  : 'Outside published coverage. Times below use {zone}.',
                { zone: coverage.timezone },
              )}
            </p>
            <ul>
              {coverage.windows.map((window, index) => (
                <li key={index}>
                  {t(weekdays[window.day] ?? '')} · {window.from}–{window.to}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>{t('No support coverage hours have been published.')}</p>
        )}
      </section>
      <section className="stack" aria-labelledby="support-tickets">
        <h2 id="support-tickets">{t('Your tickets')}</h2>
        {tickets.length === 0 ? (
          <Empty title={t('No tickets yet')}>
            {t('No support tickets are visible to you yet. Open one below and replies show here.')}
          </Empty>
        ) : (
          <ul className="list">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <div>
                  <Link href={`/o/${organizationId}/account/support/${ticket.id}`}>
                    {ticket.subject}
                  </Link>
                  <p className="muted">
                    {ticket.status === 'open'
                      ? t('Open', undefined, 'ticket')
                      : t(labels[ticket.status] ?? ticket.status)}{' '}
                    ·{' '}
                    {t.parts('Updated {date}', {
                      date: formatDateTime(ticket.updatedAt, t.language),
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {writable ? (
        <section className="stack" aria-labelledby="support-new">
          <h2 id="support-new">{t('Open a ticket')}</h2>
          <p className="muted">{t('Say what happened and what you need. Support replies here.')}</p>
          <ClientWords t={t} areas={['support-message', 'account-notice']}>
            <SupportMessageForm organizationId={organizationId} />
          </ClientWords>
        </section>
      ) : (
        <p className="notice" role="status">
          {t('Erasure has started. Existing tickets are read-only.')}
        </p>
      )}
      {can(context.role, 'break_glass.authorize') && loadSaasConfig().breakGlass.enabled && (
        <Link href={`/o/${organizationId}/account/break-glass`}>
          {t('Review support access requests')}
        </Link>
      )}
    </div>
  );
}
