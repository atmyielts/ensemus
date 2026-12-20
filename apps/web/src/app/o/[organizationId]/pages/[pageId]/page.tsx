import { getPage } from '@ensemus/application/pages';
import { PAGE_LIMITS } from '@ensemus/domain/pages';
import { ConfirmForm } from '@/components/confirm-form';
import { RefreshOnNews } from '@/components/live-workspace';
import { CustomizeBlocks } from '@/components/pages/customize-blocks';
import { PageBlocks } from '@/components/pages/page-blocks';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, BackLink, ErrorNotice, PageHead } from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { getText, titled } from '@/server/language';
import { deletePageAction, savePageDetailsAction } from '@/server/page-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Pages');

export default async function OwnPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; pageId: string }>;
  searchParams: Promise<{
    view?: string;
    selected?: string;
    customize?: string;
    error?: string;
    saved?: string;
  }>;
}) {
  const t = await getText();
  const [{ organizationId, pageId }, query] = await Promise.all([params, searchParams]);
  const { context, database } = await requireTenant(organizationId);
  const page = await orNotFound(getPage(database, context, pageId));
  const path = `/o/${organizationId}/pages/${pageId}`;
  const isChanging = Boolean(query.customize) && page.isMine;
  const isShared = page.visibility === 'company';
  const which = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="page" value={pageId} />
      <input type="hidden" name="version" value={page.version} />
    </>
  );
  return (
    <>
      <BackLink href={`/o/${organizationId}/pages`}>{t('Pages')}</BackLink>
      <PageHead
        title={page.title}
        description={
          page.isMine ? (isShared ? t('Shared with the company') : undefined) : page.ownerName
        }
        actions={
          isChanging ? (
            <ActionLink href={path}>{t('Done', undefined, 'finish')}</ActionLink>
          ) : page.isMine ? (
            <ActionLink href={`${path}?customize=1`} variant="quiet">
              {t('Customize')}
            </ActionLink>
          ) : undefined
        }
      />
      <ErrorNotice code={query.error} t={t} />
      {query.saved && (
        <p className="visually-hidden" role="status">
          {t('Saved.')}
        </p>
      )}
      {isChanging ? (
        <div className="stack">
          <form
            // Saved details come back as what the fields start from.
            key={page.version}
            action={savePageDetailsAction}
            className="flex max-w-2xl flex-wrap items-end gap-2"
          >
            {which}
            <Label className="grid min-w-0 grow basis-48 gap-1">
              {t('Title')}
              <Input
                className="h-11"
                name="title"
                required
                maxLength={PAGE_LIMITS.titleLength}
                autoComplete="off"
                defaultValue={page.title}
              />
            </Label>
            <Label className="grid min-w-0 grow basis-48 gap-1">
              {t('Who can read it')}
              <NativeSelect
                name="visibility"
                className="[&>select]:h-11"
                defaultValue={page.visibility}
              >
                <option value="private">{t('Only me')}</option>
                <option value="company">{t('Everyone in the company')}</option>
              </NativeSelect>
            </Label>
            <SubmitButton className="secondary min-h-11">{t('Save')}</SubmitButton>
          </form>
          <CustomizeBlocks t={t} organizationId={organizationId} page={page} />
          <div>
            <ConfirmForm
              action={deletePageAction}
              fields={which}
              summary={t('Delete page')}
              consequence={t('The page and its text are deleted for good.')}
              confirmLabel={t('Yes, delete it')}
            />
          </div>
        </div>
      ) : (
        <>
          <RefreshOnNews />
          <PageBlocks t={t} organizationId={organizationId} page={page} query={query} />
        </>
      )}
    </>
  );
}
