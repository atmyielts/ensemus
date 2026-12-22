import { listObjectTypes } from '@ensemus/application/custom-objects';
import { canProduct } from '@ensemus/domain/product-policy';
import { Table2Icon } from 'lucide-react';
import Link from 'next/link';
import { PageHead, Empty, ClassificationBadge, ErrorNotice, ActionLink } from '@/components/ui';
import { TableTemplates } from '@/components/objects/table-templates';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Tables');
export default async function ObjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireTenant(organizationId),
    all = await listObjectTypes(database, context),
    types = all.filter((type) => type.state === 'active'),
    archived = all.filter((type) => type.state === 'archived'),
    base = `/o/${organizationId}/objects`,
    manager = canProduct(context.role, 'object_type.manage');
  return (
    <div className="stack">
      <PageHead
        title={t('Tables')}
        description={t(
          'A custom record is a list your company keeps in its own shape, such as suppliers or equipment, with the fields your team chooses.',
        )}
        actions={
          manager && types.length ? (
            <ActionLink href={`${base}/new`}>{t('Create record type')}</ActionLink>
          ) : undefined
        }
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      {types.length ? (
        <ul
          className="m-0 grid min-w-0 list-none grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3 p-0"
          aria-label={t('Record types')}
        >
          {types.map((type) => (
            <li key={type.id} className="min-w-0">
              <Link
                href={`${base}/types/${type.id}`}
                className="grid h-full min-w-0 content-start gap-3 rounded-xl border border-border bg-card p-5 text-foreground no-underline hover:border-primary/40 hover:shadow-md"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                  >
                    <Table2Icon className="size-4.5" />
                  </span>
                  <strong className="min-w-0 font-medium wrap-anywhere">{type.displayName}</strong>
                </span>
                <span className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground">
                  {t.list(type.fields.slice(0, 4).map(({ label }) => label))}
                </span>
                <span className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <small>{t.count(type.fields.length, '{count} column', '{count} columns')}</small>
                  <ClassificationBadge value={type.classification} t={t} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty
          title={t('No record types yet')}
          action={
            manager ? (
              <ActionLink href={`${base}/new`}>{t('Create record type')}</ActionLink>
            ) : (
              <ActionLink href={`/o/${organizationId}/people`} variant="secondary">
                {t('See who to ask')}
              </ActionLink>
            )
          }
        >
          {manager
            ? t(
                'Create a type, such as Suppliers or Equipment, and choose the fields your team fills in for each one.',
              )
            : t(
                'Record types, such as Suppliers or Equipment, are lists your team fills in. An owner or admin can add one.',
              )}
        </Empty>
      )}
      {manager && <TableTemplates t={t} organizationId={organizationId} />}
      {archived.length > 0 && (
        <details>
          <summary>{t('Archived types ({count})', { count: archived.length })}</summary>
          <p className="muted gap-above-small">
            {t('They take no new records. The records they have can still be read.')}
          </p>
          <ul className="list">
            {archived.map((type) => (
              <li key={type.id}>
                <Link href={`${base}/types/${type.id}`}>{type.displayName}</Link>
                <ClassificationBadge value={type.classification} t={t} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
