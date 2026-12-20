import { Card } from '@/components/ui/card';
import type { AdvisoryView } from '@ensemus/application';
import type { AdvisorySeverity } from '@ensemus/domain/license';
import { ENGLISH, type Text } from '@/lib/text';
import { Empty, formatDate } from './ui';

const SEVERITY_TONE: Record<AdvisorySeverity, string> = {
  low: '',
  moderate: 'attention',
  high: 'bad',
  critical: 'bad',
};

function severityWords(severity: AdvisorySeverity, t: Text) {
  switch (severity) {
    case 'low':
      return t('Low', undefined, 'severity');
    case 'moderate':
      return t('Moderate', undefined, 'severity');
    case 'high':
      return t('High', undefined, 'severity');
    case 'critical':
      return t('Critical', undefined, 'severity');
  }
}

function affected(advisory: AdvisoryView, t: Text) {
  if (advisory.affectsThisRelease === null) {
    return t('The version running here is not known, so compare the versions below yourself.');
  }
  return advisory.affectsThisRelease
    ? t('This advisory names the release running here.')
    : t('This advisory does not name the release running here.');
}

/** Security advisories that verified. They arrive as signed files, since this page checks nothing online. */
export function LicenseAdvisories({
  advisories,
  t = ENGLISH,
}: {
  advisories: readonly AdvisoryView[];
  t?: Text;
}) {
  return (
    <Card asChild>
      <section className="card" aria-labelledby="license-advisories">
        <h2 id="license-advisories">{t('Security advisories')}</h2>
        {advisories.length === 0 ? (
          <Empty>
            {t(
              'No advisories are installed. An advisory arrives as a signed file, and an owner installs it below.',
            )}
          </Empty>
        ) : (
          <ul className="list">
            {advisories.map((advisory) => {
              return (
                <li key={advisory.advisoryId} className="block">
                  <div className="row">
                    <strong>{advisory.title}</strong>
                    <span className={`badge ${SEVERITY_TONE[advisory.severity]}`}>
                      {severityWords(advisory.severity, t)}
                    </span>
                    {advisory.testKey && <span className="badge attention">{t('Test key')}</span>}
                  </div>
                  <p className="pre-wrap">{advisory.summary}</p>
                  <p className="muted">{affected(advisory, t)}</p>
                  <dl>
                    <dt>{t('Advisory')}</dt>
                    <dd>{advisory.advisoryId}</dd>
                    <dt>{t('Issued', undefined, 'document')}</dt>
                    <dd>{formatDate(advisory.issuedAt, t.language)}</dd>
                    <dt>{t('Affected versions')}</dt>
                    <dd>{advisory.affectedVersions.join(', ') || t('None listed')}</dd>
                    <dt>{t('Fixed in')}</dt>
                    <dd>{advisory.fixedInVersions.join(', ') || t('None listed')}</dd>
                  </dl>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Card>
  );
}
