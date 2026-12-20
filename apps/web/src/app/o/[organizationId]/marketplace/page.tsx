import { AppError, listListings } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionLink, BackLink, Empty, PageHead } from '@/components/ui';
import { featureOffWords } from '@/lib/feature-off';
import { phrase } from '@/lib/text';
import { getSkillFeatureGate, skillFeatureOff } from '@/server/skill-runtime';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { MarketplaceNavigation } from './navigation';

export const generateMetadata = titled('Skills Marketplace');

export default async function MarketplacePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const t = await getText();
  const [{ organizationId }, { cursor }] = await Promise.all([params, searchParams]);
  const { database, context } = await requireTenant(organizationId);
  const gate = getSkillFeatureGate();
  const base = `/o/${organizationId}/marketplace`;
  const off = await skillFeatureOff(context, 'marketplace');
  const page = !off
    ? await listListings(database, context, gate, {
        ...(cursor && { after: cursor }),
        limit: 30,
      }).catch((error: unknown) => {
        if (error instanceof AppError && error.code === 'INVALID_INPUT') notFound();
        throw error;
      })
    : null;
  return (
    <>
      <BackLink href={`/o/${organizationId}/skills`}>{t('Skill catalog')}</BackLink>
      <PageHead title={t('Skills Marketplace')} />
      {page ? (
        <>
          <MarketplaceNavigation
            t={t}
            base={base}
            canPublish={can(context.role, 'marketplace.publish')}
          />
          {page.items.length === 0 ? (
            <Empty title={cursor ? t('No more listings') : t('No skills listed yet')}>
              {cursor ? (
                <Link href={base}>{t('Back to listings')}</Link>
              ) : (
                t('Listed skills will appear here.')
              )}
            </Empty>
          ) : (
            <ul className="activity-rows" aria-label={t('Skill listings')} role="list">
              {page.items.map((listing) => (
                <li key={listing.id}>
                  <Link className="activity-row" href={`${base}/listings/${listing.id}`}>
                    <span className="activity-subject min-w-0">
                      <span className="activity-title wrap-anywhere">{listing.displayName}</span>
                      <small className="wrap-anywhere">
                        {t('By {name}', { name: listing.publisherDisplayName })}
                      </small>
                    </span>
                    <span className="activity-meta font-mono text-xs wrap-anywhere">
                      {listing.semver}
                    </span>
                    <ChevronRightIcon className="activity-chevron" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {page.nextCursor && (
            <p className="gap-above-large">
              <ActionLink
                href={`${base}?cursor=${encodeURIComponent(page.nextCursor)}`}
                variant="secondary"
              >
                {t('Next page')}
              </ActionLink>
            </p>
          )}
        </>
      ) : (
        <Empty
          title={t('The marketplace is off')}
          action={
            <ActionLink href={`/o/${organizationId}/skills`} variant="secondary">
              {t('Back to the skill catalog')}
            </ActionLink>
          }
        >
          {t('Here you could browse skills other organizations share.')}{' '}
          {off && featureOffWords(phrase('The marketplace'), off, t)}
        </Empty>
      )}
    </>
  );
}
