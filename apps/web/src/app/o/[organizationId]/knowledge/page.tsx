import { Card } from '@/components/ui/card';
import { AppError } from '@ensemus/application';
import { listSources } from '@ensemus/application/knowledge/sources';
import { can } from '@ensemus/domain/policy';
import { FileTextIcon } from 'lucide-react';
import Link from 'next/link';
import {
  PageHead,
  Empty,
  ErrorNotice,
  ClassificationBadge,
  StatusBadge,
  ActionLink,
  formatDateTime,
} from '@/components/ui';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('Knowledge');
export default async function KnowledgePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string; error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId),
    query = await searchParams;
  let error = query.error;
  const page = await listSources(database, context, {
    ...(query.cursor ? { after: query.cursor } : {}),
  }).catch((failure: unknown) => {
    if (!(failure instanceof AppError) || failure.code !== 'INVALID_INPUT') throw failure;
    error = 'INVALID_INPUT';
    return listSources(database, context, {});
  });
  const base = `/o/${organizationId}/knowledge`,
    canAdd = can(context.role, 'knowledge.add'),
    empty = !page.items.length;
  return (
    <>
      <PageHead
        title={t('Company knowledge')}
        description={t(
          'The documents your team relies on. Find a passage in them, or ask a question and see exactly where the answer came from.',
        )}
        actions={
          canAdd && !empty ? (
            <ActionLink href={`${base}/new`}>{t('Add a source')}</ActionLink>
          ) : undefined
        }
      />
      <ErrorNotice code={error} t={t} />
      {empty ? (
        <Empty
          title={t('Your company library is empty')}
          action={
            canAdd ? <ActionLink href={`${base}/new`}>{t('Add a source')}</ActionLink> : undefined
          }
        >
          {canAdd
            ? t(
                'Add documents your team relies on, and you can search them and ask questions about them here.',
              )
            : t(
                'When someone shares documents with you, you can search them and ask questions about them here.',
              )}
        </Empty>
      ) : (
        <Card asChild>
          <section className="card" aria-labelledby="sources-heading">
            <h2 id="sources-heading" className="visually-hidden">
              {t('Knowledge sources')}
            </h2>
            <ul className="list">
              {page.items.map((source) => (
                <li key={source.id}>
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                  >
                    <FileTextIcon className="size-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`${base}/sources/${source.id}`}>
                      {source.title ?? t('Source with limited access')}
                    </Link>
                    <br />
                    <small>
                      {source.kind === 'connector' ? t('Connected source') : t('Uploaded file')}
                      {source.searchableAt && (
                        <>
                          {' '}
                          {t.parts('· searchable since {when}', {
                            when: formatDateTime(source.searchableAt, t.language),
                          })}
                        </>
                      )}
                      {!source.canRead && <> {t('· Its contents are not shared with you.')}</>}
                    </small>
                  </div>
                  <div className="row">
                    <ClassificationBadge value={source.classification} t={t} />
                    <StatusBadge
                      status={
                        source.state === 'active'
                          ? (source.documentState ?? 'unavailable')
                          : source.state
                      }
                      t={t}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </Card>
      )}
      {page.next && (
        <p>
          <Link
            className="button secondary"
            href={`${base}?cursor=${encodeURIComponent(page.next)}`}
          >
            {t('More sources')}
          </Link>
        </p>
      )}
    </>
  );
}
