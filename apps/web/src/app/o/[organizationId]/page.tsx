import { getMyHome } from '@ensemus/application/pages';
import { SlidersHorizontalIcon } from 'lucide-react';
import { ConfirmForm } from '@/components/confirm-form';
import { RefreshOnNews } from '@/components/live-workspace';
import { CustomizeBlocks } from '@/components/pages/customize-blocks';
import { PageBlocks } from '@/components/pages/page-blocks';
import { ActionLink, ErrorNotice, PageHead } from '@/components/ui';
import { blocksOnScreen } from '@/lib/page-view';
import { getText, titled } from '@/server/language';
import { resetHomeAction } from '@/server/page-actions';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('My work');
/** Home is the person's own page of blocks. Until they change it, it is the standard one (ADR-077). */
export default async function HomePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{
    view?: string;
    selected?: string;
    customize?: string;
    error?: string;
    saved?: string;
  }>;
}) {
  const t = await getText();
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const home = await getMyHome(database, context);
  const status = (
    <>
      <ErrorNotice code={query.error} t={t} />
      {query.saved && (
        <p className="visually-hidden" role="status">
          {t('Saved.')}
        </p>
      )}
    </>
  );
  if (query.customize)
    return (
      <>
        <PageHead
          title={t('Home')}
          actions={<ActionLink href={base}>{t('Done', undefined, 'finish')}</ActionLink>}
        />
        {status}
        <CustomizeBlocks t={t} organizationId={organizationId} page={home} />
        {home.id && (
          <div className="gap-above-large">
            <ConfirmForm
              action={resetHomeAction}
              fields={<input type="hidden" name="organizationId" value={organizationId} />}
              summary={t('Back to the standard Home')}
              consequence={t('Your blocks and notes here are deleted.')}
              confirmLabel={t('Yes, go back')}
            />
          </div>
        )}
      </>
    );
  const hasQueue = blocksOnScreen(home.blocks, query, true).some(({ kind }) => kind === 'work');
  return (
    <>
      <PageHead
        title={hasQueue ? t('My work') : t('Home')}
        actions={
          <>
            <ActionLink href={`${base}?customize=1`} variant="quiet">
              {/* An icon on a phone, where both words would push the heading onto a second line. */}
              <SlidersHorizontalIcon className="min-[768px]:hidden" aria-hidden="true" />
              <span className="max-[767px]:sr-only">{t('Customize')}</span>
            </ActionLink>
            <ActionLink href={`${base}/work/new`}>{t('New work')}</ActionLink>
          </>
        }
      />
      {status}
      <RefreshOnNews />
      <PageBlocks t={t} organizationId={organizationId} page={home} query={query} />
    </>
  );
}
