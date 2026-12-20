import { randomUUID } from 'node:crypto';
import { listPages, type PageLine } from '@ensemus/application/pages';
import { PAGE_LIMITS } from '@ensemus/domain/pages';
import { Row } from '@/components/home/news';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getText, titled } from '@/server/language';
import { createPageAction } from '@/server/page-actions';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Pages');

export default async function PagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const { mine, shared } = await listPages(database, context);
  const lines = (pages: readonly PageLine[], who: (page: PageLine) => string | null) => (
    <ul className="queue-list">
      {pages.map((page) => (
        <Row
          key={page.id}
          href={`/o/${organizationId}/pages/${page.id}`}
          title={page.title}
          meta={
            <>
              {who(page) && <small>{who(page)}</small>}
              {formatDateTime(page.updatedAt, t.language)}
            </>
          }
        />
      ))}
    </ul>
  );
  return (
    <>
      <PageHead title={t('Pages')} />
      <ErrorNotice code={error} t={t} />
      <form action={createPageAction} className="flex max-w-2xl flex-wrap items-end gap-2">
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="requestKey" value={randomUUID()} />
        <Label className="grid min-w-0 grow basis-48 gap-1">
          {t('New page')}
          <Input
            className="h-11"
            name="title"
            required
            maxLength={PAGE_LIMITS.titleLength}
            autoComplete="off"
          />
        </Label>
        <SubmitButton className="min-h-11">{t('Add')}</SubmitButton>
      </form>
      <section className="gap-above-large" aria-labelledby="my-pages-heading">
        <h2 id="my-pages-heading">{t('My pages')}</h2>
        {mine.length > 0 ? (
          lines(mine, (page) =>
            page.visibility === 'company' ? t('Shared with the company') : null,
          )
        ) : (
          <p className="muted">{t('No pages yet')}</p>
        )}
      </section>
      {shared.length > 0 && (
        <section className="gap-above-large" aria-labelledby="shared-pages-heading">
          <h2 id="shared-pages-heading">{t('Shared with the company')}</h2>
          {lines(shared, (page) => page.ownerName)}
        </section>
      )}
    </>
  );
}
