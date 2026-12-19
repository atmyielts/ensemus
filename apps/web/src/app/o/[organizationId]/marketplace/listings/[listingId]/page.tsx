import {
  getListing,
  getMarketplaceListingReview,
  idSchema,
  listInstallations,
} from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { notFound, redirect } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { getSkillFeatureGate } from '@/server/skill-runtime';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';
import { MarketplaceChangeForm } from '../../forms';

export const generateMetadata = titled('Marketplace listing');

export default async function MarketplaceListingPage({
  params,
}: {
  params: Promise<{ organizationId: string; listingId: string }>;
}) {
  const t = await getText();
  const { organizationId, listingId } = await params;
  const id = idSchema.safeParse(listingId);
  if (!id.success) notFound();
  const { database, context } = await requireTenant(organizationId);
  const gate = getSkillFeatureGate();
  if (!(await gate.isEnabled(context, 'marketplace'))) redirect(`/o/${organizationId}/marketplace`);
  const base = `/o/${organizationId}/marketplace`;
  const canInstall = can(context.role, 'marketplace.install');
  const [listing, review, installations] = await Promise.all([
    orNotFound(getListing(database, context, gate, id.data)),
    orNotFound(getMarketplaceListingReview(database, context, id.data)),
    canInstall ? listInstallations(database, context) : [],
  ]);
  const installed = installations.find(
    (entry) =>
      entry.listingId === listing.id && entry.state !== 'failed' && entry.state !== 'removed',
  );
  return (
    <>
      <BackLink href={base}>{t('Skills Marketplace')}</BackLink>
      <PageHead
        title={listing.displayName}
        description={t('Published by {name}', { name: listing.publisherDisplayName })}
      />
      <section className="card min-w-0" aria-labelledby="listing-details">
        <h2 id="listing-details">{t('Package details')}</h2>
        <p className="wrap-anywhere">{listing.summary}</p>
        <dl className="grid min-w-0 gap-3 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="muted">{t('Package and version')}</dt>
            <dd className="wrap-anywhere font-mono">
              {listing.name} {listing.semver}
            </dd>
          </div>
          <div>
            <dt className="muted">{t('License')}</dt>
            <dd className="wrap-anywhere">{listing.license}</dd>
          </div>
          <div>
            <dt className="muted">{t('Highest declared data classification')}</dt>
            <dd>
              <ClassificationBadge value={listing.maxClassification} t={t} />
            </dd>
          </div>
          <div>
            <dt className="muted">{t('Execution type')}</dt>
            <dd>
              {listing.executionKind === 'declarative' ? t('Declarative') : t('Code package')}
            </dd>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <dt className="muted">{t('Package fingerprint')}</dt>
            <dd className="wrap-anywhere font-mono">{listing.digest}</dd>
          </div>
        </dl>
        {listing.toolBoundaries.length > 0 && (
          <>
            <h3>{t('Declared tools')}</h3>
            <ul className="list">
              {Array.from(new Set(listing.toolBoundaries)).map((tool) => (
                <li key={tool} className="wrap-anywhere">
                  {tool}
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="muted wrap-anywhere">
          {t.parts('Reviewed by {name} on {date}', {
            name: review.reviewerLabel,
            date: formatDateTime(review.decidedAt, t.language),
          })}
        </p>
      </section>
      <section className="card" aria-labelledby="install-package">
        <h2 id="install-package">{t('Workspace installation')}</h2>
        {installed ? (
          <div className="row">
            <StatusBadge status={installed.state} t={t} />
            <ActionLink href={`${base}/installations`} variant="secondary">
              {t('View installations')}
            </ActionLink>
          </div>
        ) : listing.state === 'delisted' ? (
          <p>{t('This listing is no longer offered.')}</p>
        ) : canInstall ? (
          <ClientWords t={t} areas={['marketplace']}>
            <MarketplaceChangeForm
              organizationId={organizationId}
              href={`${base}/listings/${listing.id}`}
              operation="install"
              targetId={listing.id}
              confirmation={t(
                'This copies the package here and grants it nothing. Someone in your organization still has to publish it.',
              )}
              label={t('Install package')}
              working={t('Requesting installation')}
            />
          </ClientWords>
        ) : (
          <p>{t('Ask a workspace administrator to install this package.')}</p>
        )}
      </section>
    </>
  );
}
