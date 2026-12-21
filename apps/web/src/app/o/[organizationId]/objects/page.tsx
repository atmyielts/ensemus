import { Card } from '@/components/ui/card';
import { listObjectTypes } from '@ensemus/application/custom-objects';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import { PageHead, Empty, ClassificationBadge, ErrorNotice, ActionLink } from '@/components/ui';
import { TableTemplates } from '@/components/objects/table-templates';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Custom records');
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
        title={t('Custom records')}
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
        <Card asChild>
          <section className="card" aria-labelledby="types-heading">
            <div className="section-heading">
              <h2 id="types-heading">{t('Record types')}</h2>
              <p>{t('Open a type to see its records or add one.')}</p>
            </div>
            <ul className="list">
              {types.map((type) => (
                <li key={type.id}>
                  <div>
                    <Link href={`${base}/types/${type.id}`}>{type.displayName}</Link>
                    <br />
                    <small>
                      {t.count(
                        type.fields.length,
                        '{count} field · field layout version {version}',
                        '{count} fields · field layout version {version}',
                        { version: type.currentVersionNumber },
                      )}
                    </small>
                  </div>
                  <ClassificationBadge value={type.classification} t={t} />
                </li>
              ))}
            </ul>
          </section>
        </Card>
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
