import { AppError, listSkillPackages } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionLink, ClassificationBadge, Empty, PageHead, StatusBadge } from '@/components/ui';
import { featureOffWords } from '@/lib/feature-off';
import { phrase } from '@/lib/text';
import { getSkillFeatureGate, skillFeatureOff } from '@/server/skill-runtime';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Skill catalog');

export default async function SkillsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const t = await getText();
  const [{ organizationId }, { cursor }] = await Promise.all([params, searchParams]);
  const { database, context } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const manage = can(context.role, 'skill.manage');
  const gate = getSkillFeatureGate();
  const [page, creationOff, marketplaceEnabled] = await Promise.all([
    listSkillPackages(database, context, cursor === undefined ? {} : { after: cursor }).catch(
      (error) => {
        if (error instanceof AppError && error.code === 'INVALID_INPUT') notFound();
        throw error;
      },
    ),
    manage ? skillFeatureOff(context, 'skill_catalog') : null,
    gate.isEnabled(context, 'marketplace'),
  ]);
  const canCreate = manage && creationOff === null;
  return (
    <>
      <PageHead
        title={t('Skill catalog')}
        actions={
          <>
            {marketplaceEnabled && (
              <ActionLink href={`${base}/marketplace`} variant="secondary">
                {t('Marketplace')}
              </ActionLink>
            )}
            {manage && (
              <ActionLink href={`${base}/settings/skills/signers`} variant="secondary">
                {t('Publisher keys')}
              </ActionLink>
            )}
            {canCreate && <ActionLink href={`${base}/skills/new`}>{t('New package')}</ActionLink>}
          </>
        }
      />
      {creationOff && page.items.length > 0 && (
        <p className="notice">{featureOffWords(phrase('Adding skill packages'), creationOff, t)}</p>
      )}
      {page.items.length === 0 ? (
        <Empty title={cursor ? t('No more packages') : t('No skill packages yet')}>
          {cursor ? (
            <Link href={`${base}/skills`}>{t('Back to the catalog')}</Link>
          ) : canCreate ? (
            t('Create a package to give a skill a name in this workspace.')
          ) : creationOff ? (
            featureOffWords(phrase('Adding skill packages'), creationOff, t)
          ) : (
            t('Packages added by your workspace administrators will appear here.')
          )}
        </Empty>
      ) : (
        <section className="activity-list" aria-label={t('Skill packages')}>
          <ul className="activity-rows" role="list">
            {page.items.map((pkg) => (
              <li key={pkg.id}>
                <Link className="activity-row" href={`${base}/skills/${pkg.id}`}>
                  <span className="activity-subject">
                    <span className="activity-title">{pkg.displayName}</span>
                    <small className="font-mono">{pkg.name}</small>
                  </span>
                  <span className="activity-meta">
                    <StatusBadge status={pkg.state} t={t} />
                    <ClassificationBadge value={pkg.contentClassification} t={t} />
                  </span>
                  <ChevronRightIcon className="activity-chevron" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {page.nextCursor && (
        <p className="gap-above-large">
          <ActionLink
            variant="secondary"
            href={`${base}/skills?cursor=${encodeURIComponent(page.nextCursor)}`}
          >
            {t('Next page')}
          </ActionLink>
        </p>
      )}
    </>
  );
}
