import { Card } from '@/components/ui/card';
import type { LicenseStatusView, LicenseView } from '@ensemus/application';
import type { UpdateRights } from '@ensemus/domain/license';
import { dayText } from '@/lib/moment-words';
import { ENGLISH, phrases, type Text } from '@/lib/text';
import { Empty, formatDate } from './ui';
import { STANDING_WORDS, SUPPORT_WORDS } from './license-notice-list';

const shown = (value: number | null, t: Text) => (value === null ? t('Not stated') : String(value));

/** A day a signed document names. English keeps it as the document writes it. */
const dayIn = (day: string, t: Text) =>
  t.language === 'en' ? day : dayText(new Date(day), t.language);

const updateRightWords = (rights: UpdateRights): readonly [string, string][] =>
  phrases([
    [
      'Security patches after maintenance ends',
      rights.security_patches_after_lapse === 'licensed_line'
        ? 'Included on the licensed line'
        : 'Not included',
    ],
    [
      'New major versions',
      rights.major_versions_with_maintenance === 'included'
        ? 'Included while maintained'
        : 'A separate purchase',
    ],
    [
      'Releases published while maintained',
      rights.releases_published_during_maintenance === 'kept_after_lapse'
        ? 'Can still be installed after maintenance ends'
        : 'Can be installed only while maintained',
    ],
    [
      'Installing a release outside these rights',
      rights.outside_rights_on_install === 'refuse'
        ? 'The install tool refuses it. Nothing already running changes'
        : 'The install tool asks you to confirm. Nothing already running changes',
    ],
  ]);

function LicenseFacts({ license, t }: { license: LicenseView; t: Text }) {
  return (
    <dl>
      <dt>{t('Licensee')}</dt>
      <dd>{license.licensee.displayName}</dd>
      <dt>{t('Contract reference')}</dt>
      <dd>{license.licensee.contractReference}</dd>
      <dt>{t('License ID')}</dt>
      <dd>{license.licenseId}</dd>
      <dt>{t('Term')}</dt>
      <dd>
        {license.term.kind === 'pilot'
          ? t('Pilot, with a review on {date}', { date: dayIn(license.term.review_on, t) })
          : t('Perpetual, for the licensed version')}
      </dd>
      <dt>{t('Licensed version')}</dt>
      <dd>
        {t('{version} (line {line})', {
          version: license.licensedRelease.version,
          line: license.licensedRelease.line,
        })}
      </dd>
      <dt>{t('Issued', undefined, 'document')}</dt>
      <dd>{formatDate(license.issuedAt, t.language)}</dd>
      <dt>{t('Signed by')}</dt>
      <dd>{license.keyIds.join(', ')}</dd>
      <dt>{t('Components')}</dt>
      <dd>{license.components.join(', ') || t('Not stated')}</dd>
    </dl>
  );
}

/** The whole standing, in words. Reading it changes nothing, and nothing else in the product reads it. */
export function LicenseSummary({ status, t = ENGLISH }: { status: LicenseStatusView; t?: Text }) {
  const { license, maintenance, runningRelease } = status;
  return (
    <>
      <Card asChild>
        <section className="card" aria-labelledby="license-standing">
          <h2 id="license-standing">{t('License')}</h2>
          <p>{t(STANDING_WORDS[status.standing])}</p>
          {license ? (
            <LicenseFacts license={license} t={t} />
          ) : (
            <Empty>{t('There is no license to show here yet.')}</Empty>
          )}
        </section>
      </Card>

      <Card asChild>
        <section className="card" aria-labelledby="license-support">
          <h2 id="license-support">{t('Support and maintenance')}</h2>
          <p>{t(SUPPORT_WORDS[maintenance.status])}</p>
          <dl>
            <dt>{t('Last day covered')}</dt>
            <dd>
              {maintenance.lastCoveredOn
                ? dayIn(maintenance.lastCoveredOn, t)
                : t('None installed')}
            </dd>
          </dl>
        </section>
      </Card>

      <Card asChild>
        <section className="card" aria-labelledby="license-release">
          <h2 id="license-release">{t('The version you are running')}</h2>
          {runningRelease ? (
            <dl>
              <dt>{t('Running release')}</dt>
              <dd>{runningRelease.version}</dd>
              <dt>{t("Within this license's update rights")}</dt>
              <dd>
                {runningRelease.verdict === null
                  ? t('Not known')
                  : runningRelease.verdict.covered
                    ? t('Yes')
                    : t('No. It keeps running')}
              </dd>
            </dl>
          ) : (
            <p className="muted">
              {t(
                'The version running here could not be confirmed from a signed release, so it is not shown. The software keeps running.',
              )}
            </p>
          )}
        </section>
      </Card>

      {license && (
        <Card asChild>
          <section className="card" aria-labelledby="license-footprint">
            <h2 id="license-footprint">{t('What the license states')}</h2>
            <p className="muted">
              {t(
                'These come from the signed license. They are shown for your records, and nothing here is enforced.',
              )}
            </p>
            <dl>
              <dt>{t('Seats')}</dt>
              <dd>
                {t('{stated} stated, {used} in use', {
                  stated: shown(license.footprint.seats, t),
                  used: status.seatsInUse,
                })}
              </dd>
              <dt>{t('Organizations')}</dt>
              <dd>{shown(license.footprint.organizations, t)}</dd>
              <dt>{t('Live installations')}</dt>
              <dd>{shown(license.footprint.production_deployments, t)}</dd>
              <dt>{t('Test and other installations')}</dt>
              <dd>{shown(license.footprint.nonproduction_deployments, t)}</dd>
              {updateRightWords(license.updateRights).map(([label, value]) => (
                <div key={label} className="contents">
                  <dt>{t(label)}</dt>
                  <dd>{t(value)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Card>
      )}
    </>
  );
}
