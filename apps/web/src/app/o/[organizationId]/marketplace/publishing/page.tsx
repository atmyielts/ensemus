import { getPublisher, listSubmissions } from '@ensemus/application';
import type { ReviewFindingCode } from '@ensemus/domain/marketplace';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { BackLink, Empty, formatDateTime, PageHead, StatusBadge } from '@/components/ui';
import { phrases } from '@/lib/text';
import { getSkillFeatureGate } from '@/server/skill-runtime';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { MarketplaceChangeForm, PublisherRegistrationForm } from '../forms';
import { MarketplaceNavigation } from '../navigation';

export const generateMetadata = titled('Marketplace publishing');

const FINDINGS: Record<ReviewFindingCode, string> = phrases({
  SIGNATURE_PROBLEM: 'Signature could not be accepted',
  LICENSE_PROBLEM: 'License problem',
  DEPENDENCY_PROBLEM: 'Dependency problem',
  EXCESSIVE_TOOLS: 'More tools requested than needed',
  EXCESSIVE_DATA_ACCESS: 'More data access requested than needed',
  HARMFUL_INSTRUCTIONS: 'Harmful instructions',
  HARMFUL_CODE: 'Harmful code',
  INADEQUATE_TESTS: 'Insufficient tests',
  MISLEADING_DESCRIPTION: 'Misleading description',
});

export default async function MarketplacePublishingPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { database, context } = await requireTenant(organizationId);
  if (!can(context.role, 'marketplace.publish')) notFound();
  if (!(await getSkillFeatureGate().isEnabled(context, 'marketplace')))
    redirect(`/o/${organizationId}/marketplace`);
  const base = `/o/${organizationId}/marketplace`;
  const href = `${base}/publishing`;
  const [publisher, submissions] = await Promise.all([
    getPublisher(database, context),
    listSubmissions(database, context),
  ]);
  return (
    <>
      <BackLink href={base}>{t('Skills Marketplace')}</BackLink>
      <PageHead title={t('Marketplace publishing')} />
      <MarketplaceNavigation t={t} base={base} canPublish />
      <section className="card" aria-labelledby="publisher-heading">
        <h2 id="publisher-heading">{t('Publisher profile')}</h2>
        {publisher ? (
          <div className="row">
            <strong className="wrap-anywhere">{publisher.displayName}</strong>
            <StatusBadge status={publisher.state} t={t} />
          </div>
        ) : (
          <>
            <p className="muted">{t('This name appears on listings from your workspace.')}</p>
            <ClientWords t={t} areas={['marketplace']}>
              <PublisherRegistrationForm organizationId={organizationId} href={href} />
            </ClientWords>
          </>
        )}
      </section>
      {publisher?.state === 'active' && (
        <p>
          {t.parts('{link} to submit a version.', {
            link: <Link href={`/o/${organizationId}/skills`}>{t('Open the skill catalog')}</Link>,
          })}
        </p>
      )}
      <section className="activity-list" aria-labelledby="submissions-heading">
        <h2 id="submissions-heading">{t('Submissions')}</h2>
        {submissions.length === 0 ? (
          <Empty title={t('No submissions yet')}>
            {t('Versions sent for review will appear here.')}
          </Empty>
        ) : (
          <ul className="activity-rows" role="list">
            {submissions.map((submission) => (
              <li key={submission.id} className="grid min-w-0 gap-3 py-3">
                <div className="row">
                  <Link
                    className="wrap-anywhere"
                    href={`/o/${organizationId}/skills/versions/${submission.skillVersionId}`}
                  >
                    {submission.name} <span className="font-mono text-xs">{submission.semver}</span>
                  </Link>
                  <StatusBadge status={submission.state} t={t} />
                </div>
                <small className="muted">
                  {t.parts('Submitted {date}', {
                    date: formatDateTime(submission.createdAt, t.language),
                  })}
                </small>
                {submission.findingCodes.length > 0 && (
                  <ul aria-label={t('Review findings')} className="list">
                    {submission.findingCodes.map((code) => (
                      <li key={code}>{t(FINDINGS[code])}</li>
                    ))}
                  </ul>
                )}
                {submission.delistRequestedAt && (
                  <small>
                    {t.parts('Delisting requested {date}', {
                      date: formatDateTime(submission.delistRequestedAt, t.language),
                    })}
                  </small>
                )}
                {(submission.state === 'submitted' || submission.state === 'in_review') && (
                  <ClientWords t={t} areas={['marketplace']}>
                    <MarketplaceChangeForm
                      organizationId={organizationId}
                      href={href}
                      operation="withdraw"
                      targetId={submission.id}
                      version={submission.version}
                      confirmation={t('End review of this submission.')}
                      label={t('Withdraw submission')}
                      working={t('Withdrawing')}
                      destructive
                    />
                  </ClientWords>
                )}
                {submission.state === 'approved' && !submission.delistRequestedAt && (
                  <ClientWords t={t} areas={['marketplace']}>
                    <MarketplaceChangeForm
                      organizationId={organizationId}
                      href={href}
                      operation="delist"
                      targetId={submission.id}
                      version={submission.version}
                      confirmation={t('Ask the reviewer to take this listing down.')}
                      label={t('Request delisting')}
                      working={t('Requesting delisting')}
                    />
                  </ClientWords>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
