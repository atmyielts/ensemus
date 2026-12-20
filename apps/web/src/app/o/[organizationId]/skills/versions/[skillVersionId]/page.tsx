import { randomUUID } from 'node:crypto';
import {
  getPublisher,
  getSandboxStatus,
  getSkillPackage,
  getSkillVersionReview,
  idSchema,
  listSubmissions,
} from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { sandboxAcceptsClassification } from '@ensemus/domain/sandbox';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import {
  BackLink,
  ClassificationBadge,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { verificationError } from '@/lib/skill-version-copy';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';
import { featureOffWords } from '@/lib/feature-off';
import { phrase, phrases } from '@/lib/text';
import { getSandboxCeilings, getSkillFeatureGate, skillFeatureOff } from '@/server/skill-runtime';
import { SandboxTrialForm } from '../../../sandbox/trial-form';
import { MarketplaceChangeForm } from '../../../marketplace/forms';
import { SkillReleaseForm } from './release-form';

export const generateMetadata = titled('Skill version');

/** What an automatic check found, by the kind of check it was. */
const TEST_RESULT = phrases({
  contract: '{passed} of {total} contract fixtures passed.',
  sandbox: '{passed} of {total} sandbox fixtures passed.',
} as const);

export default async function SkillVersionPage({
  params,
}: {
  params: Promise<{ organizationId: string; skillVersionId: string }>;
}) {
  const t = await getText();
  const { organizationId, skillVersionId } = await params;
  const id = idSchema.safeParse(skillVersionId);
  if (!id.success) notFound();
  const { database, context } = await requireTenant(organizationId);
  const { version, uploadedByViewer } = await orNotFound(
    getSkillVersionReview(database, context, id.data),
  );
  const pkg = await orNotFound(getSkillPackage(database, context, version.packageId));
  const test = version.latestTest;
  const root = `/o/${organizationId}`;
  const gate = getSkillFeatureGate();
  const canTrial = version.executionKind === 'sandbox' && can(context.role, 'sandbox.run');
  const trialsOff = canTrial ? await skillFeatureOff(context, 'sandbox') : null;
  const sandboxStatus = canTrial
    ? await getSandboxStatus(database, context, {
        enabled: trialsOff === null,
        ceilings: getSandboxCeilings(),
      })
    : null;
  const maximum = version.maxClassification;
  const trialClassifications = maximum
    ? (['public', 'internal', 'confidential'] as const).filter((value) =>
        sandboxAcceptsClassification(value, maximum),
      )
    : [];
  const canQueueTrial =
    pkg.state === 'active' &&
    (version.state === 'verified' || version.state === 'published') &&
    trialClassifications.length > 0;
  const canReview = version.state === 'verified' && can(context.role, 'skill.publish');
  const publishingOff = canReview ? await skillFeatureOff(context, 'skill_catalog') : null;
  const catalogEnabled = canReview && publishingOff === null;
  const canPublish = catalogEnabled && !uploadedByViewer && pkg.state === 'active';
  const canYank =
    (version.state === 'verified' || version.state === 'published') &&
    can(context.role, 'skill.manage');
  const maySubmit =
    can(context.role, 'marketplace.publish') &&
    pkg.origin === 'tenant' &&
    pkg.state === 'active' &&
    pkg.contentClassification === 'public' &&
    (version.state === 'verified' || version.state === 'published') &&
    !!version.license &&
    version.license !== 'LicenseRef-Proprietary-Tenant' &&
    (await gate.isEnabled(context, 'marketplace'));
  const [publisher, submissions] = maySubmit
    ? await Promise.all([getPublisher(database, context), listSubmissions(database, context)])
    : [null, []];
  const existing = submissions.find(
    (submission) =>
      submission.skillVersionId === version.id &&
      (submission.state === 'submitted' ||
        submission.state === 'in_review' ||
        submission.state === 'approved'),
  );
  return (
    <>
      <BackLink href={`/o/${organizationId}/skills/${pkg.id}`}>{pkg.displayName}</BackLink>
      <PageHead
        title={
          version.semver ? t('Version {number}', { number: version.semver }) : t('Uploaded bundle')
        }
      />
      <section className="card" aria-labelledby="verification-status">
        <h2 id="verification-status">{t('Verification')}</h2>
        <div className="row">
          <StatusBadge status={version.state === 'uploaded' ? 'queued' : version.state} t={t} />
          {version.maxClassification && (
            <ClassificationBadge value={version.maxClassification} t={t} />
          )}
        </div>
        {version.rejectCode && <p>{t(verificationError(version.rejectCode))}</p>}
        {test && (
          <p>
            {t(TEST_RESULT[test.mode], { passed: test.fixturesPassed, total: test.fixturesTotal })}
          </p>
        )}
        <small>
          {t.parts('Uploaded {date}', { date: formatDateTime(version.uploadedAt, t.language) })}
        </small>
        {version.publishedAt && (
          <small>
            {t.parts('Published {date}', { date: formatDateTime(version.publishedAt, t.language) })}
          </small>
        )}
        {version.yankCode && <p>{t(withdrawalReason(version.yankCode))}</p>}
        {version.license && (
          <dl className="grid min-w-0 gap-2 text-sm">
            <div>
              <dt className="muted">{t('License')}</dt>
              <dd>{version.license}</dd>
            </div>
            {version.signerKeyId && (
              <div>
                <dt className="muted">{t('Signer fingerprint')}</dt>
                <dd className="wrap-anywhere font-mono">{version.signerKeyId}</dd>
              </div>
            )}
          </dl>
        )}
      </section>
      {version.toolBoundaries.length > 0 && (
        <section className="card" aria-labelledby="declared-tools">
          <h2 id="declared-tools">{t('Declared tools')}</h2>
          <ul className="list" role="list">
            {Array.from(new Set(version.toolBoundaries)).map((tool) => (
              <li key={tool} className="wrap-anywhere">
                {tool}
              </li>
            ))}
          </ul>
        </section>
      )}
      {sandboxStatus && (
        <section className="card" aria-labelledby="skill-sandbox-trial">
          <h2 id="skill-sandbox-trial">{t('Sandbox trial')}</h2>
          {trialsOff ? (
            <p>
              {t('A trial runs this skill on an example, on its own and away from your work.')}{' '}
              {featureOffWords(phrase('Trying a skill out'), trialsOff, t)}
            </p>
          ) : !canQueueTrial ? (
            <p>{t('Trials require an active package and a verified skill version.')}</p>
          ) : (
            <ClientWords t={t} areas={['skill-trial']}>
              <SandboxTrialForm
                organizationId={organizationId}
                skillVersionId={version.id}
                requestToken={randomUUID()}
                classifications={trialClassifications}
              />
            </ClientWords>
          )}
          <small className="text-muted-foreground">
            {sandboxStatus.lastProbePassedAt
              ? t.parts('Limits on this server were last checked at {date}.', {
                  date: formatDateTime(sandboxStatus.lastProbePassedAt, t.language),
                })
              : t('No run has checked the limits on this server yet.')}{' '}
            {t('Independent review is pending.')}
          </small>
        </section>
      )}
      {(canReview || canYank) && (
        <section className="card" aria-labelledby="skill-version-release">
          <h2 id="skill-version-release">{t('Release')}</h2>
          {publishingOff && (
            <p>{featureOffWords(phrase('Publishing a skill'), publishingOff, t)}</p>
          )}
          {catalogEnabled && uploadedByViewer && (
            <p>{t('Ask another workspace admin to publish this version.')}</p>
          )}
          {catalogEnabled && !uploadedByViewer && pkg.state !== 'active' && (
            <p>{t('Enable the package before publishing this version.')}</p>
          )}
          <ClientWords t={t} areas={['skill-release']}>
            <SkillReleaseForm
              organizationId={organizationId}
              skillVersionId={version.id}
              version={version.version}
              canPublish={canPublish}
              canYank={canYank}
            />
          </ClientWords>
        </section>
      )}
      {maySubmit && (
        <section className="card" aria-labelledby="skill-marketplace">
          <h2 id="skill-marketplace">{t('Marketplace')}</h2>
          {existing ? (
            <div className="row">
              <StatusBadge status={existing.state} t={t} />
              <a href={`${root}/marketplace/publishing`}>{t('View submissions')}</a>
            </div>
          ) : publisher?.state === 'active' ? (
            <ClientWords t={t} areas={['marketplace']}>
              <MarketplaceChangeForm
                organizationId={organizationId}
                href={`${root}/skills/versions/${version.id}`}
                operation="submit"
                targetId={version.id}
                confirmation={t(
                  'Other organizations using this Ensemus will be able to see this package if it is listed.',
                )}
                label={t('Submit for review')}
                working={t('Submitting for review')}
              />
            </ClientWords>
          ) : (
            <a href={`${root}/marketplace/publishing`}>
              {publisher ? t('View publisher status') : t('Set up your publisher profile')}
            </a>
          )}
        </section>
      )}
    </>
  );
}

function withdrawalReason(code: string) {
  switch (code) {
    case 'SIGNER_REVOKED':
      return phrase('The publisher key was revoked.');
    case 'LISTING_REVOKED':
      return phrase('The marketplace listing was revoked.');
    case 'SECURITY_ISSUE':
      return phrase('Withdrawn because of a security issue.');
    default:
      return phrase('Withdrawn by the workspace.');
  }
}
