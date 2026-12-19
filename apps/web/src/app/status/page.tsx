import Link from 'next/link';
import { getStatusPage, type StatusPage } from '@ensemus/application/saas/status';
import { Empty, PageHead, Wordmark, formatDateTime } from '@/components/ui';
import { phrases, type Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { getRuntime } from '@/server/runtime';

export const dynamic = 'force-dynamic';
export const generateMetadata = titled('Service status');
const origins = phrases({
  ensemus: 'Ensemus',
  model_provider: 'AI model service',
  connector_provider: 'A connected service',
  unknown: 'Cause not confirmed yet',
});
const states = phrases({
  investigating: 'Investigating',
  identified: 'Cause identified',
  monitoring: 'Monitoring',
});
const stateOf = (state: string, t: Text) =>
  state === 'resolved'
    ? t('Resolved', undefined, 'problem')
    : t(states[state as keyof typeof states] ?? state);
const severities = phrases({
  critical: 'critical severity',
  high: 'high severity',
  medium: 'medium severity',
});
const headlines = phrases({
  operational: 'No known problems right now',
  provider_degraded: 'A service Ensemus relies on is having problems',
  degraded: 'Ensemus is having problems',
  unknown: 'We could not confirm the current status',
});
export default async function Status() {
  const t = await getText();
  let page: StatusPage;
  try {
    page = await getStatusPage(getRuntime().app, { limit: 20 });
  } catch {
    page = { overall: 'unknown', open: [], recent: [], updates: [] };
  }
  const history = (incidents: StatusPage['open']) => (
    <ul className="list">
      {incidents.map((incident) => (
        <li key={incident.id}>
          <article className="stack" aria-labelledby={`incident-${incident.id}`}>
            <div>
              <h3 id={`incident-${incident.id}`}>{incident.title}</h3>
              <p>
                {t(origins[incident.origin])} · {stateOf(incident.state, t)} ·{' '}
                {t(severities[incident.severity])}
              </p>
              <p>
                {t.parts('Started {time}', {
                  time: (
                    <time dateTime={incident.startedAt.toISOString()}>
                      {formatDateTime(incident.startedAt, t.language)}
                    </time>
                  ),
                })}
                {incident.resolvedAt && (
                  <>
                    {' '}
                    ·{' '}
                    {t.parts('Resolved {time}', {
                      time: (
                        <time dateTime={incident.resolvedAt.toISOString()}>
                          {formatDateTime(incident.resolvedAt, t.language)}
                        </time>
                      ),
                    })}
                  </>
                )}
              </p>
            </div>
            <ol className="list">
              {page.updates
                .filter((update) => update.incidentId === incident.id)
                .map((update, index) => (
                  <li key={`${update.occurredAt.toISOString()}-${index}`}>
                    <p className="pre-wrap">{update.message}</p>
                    <p>
                      <time dateTime={update.occurredAt.toISOString()}>
                        {formatDateTime(update.occurredAt, t.language)}
                      </time>{' '}
                      · {stateOf(update.state, t)}
                    </p>
                  </li>
                ))}
            </ol>
          </article>
        </li>
      ))}
    </ul>
  );
  return (
    <main className="centered">
      <Wordmark t={t} />
      <div className="sheet stack">
        <PageHead
          title={t('Service status')}
          description={t(
            'Problems we know about, and what is being done about them. When the cause is a service Ensemus relies on, this page says which.',
          )}
          actions={<Link href="/security">{t('Security and reporting')}</Link>}
        />
        <section className="stack" aria-labelledby="current-status">
          <h2 id="current-status">{t(headlines[page.overall])}</h2>
          {page.overall === 'unknown' && page.open.length === 0 ? (
            <p role="status">
              {t('We could not confirm the current status. Refresh this page to try again.')}
            </p>
          ) : (
            <p>
              {t(
                'This page lists the problems that have been published. It does not measure uptime or promise availability.',
              )}
            </p>
          )}
          {page.open.length > 0 && history(page.open)}
        </section>
        <section className="stack" aria-labelledby="recent-incidents">
          <h2 id="recent-incidents">{t('Recently resolved')}</h2>
          {page.recent.length ? (
            history(page.recent)
          ) : (
            <Empty>
              {t('Nothing has been resolved recently. Past problems appear here once fixed.')}
            </Empty>
          )}
        </section>
        <nav className="row" aria-label={t('Status links')}>
          <Link href="/status">{t('Refresh status')}</Link>
          <Link href="/">{t('Go to your organizations')}</Link>
        </nav>
      </div>
    </main>
  );
}
