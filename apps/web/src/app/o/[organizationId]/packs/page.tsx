import { Card } from '@/components/ui/card';
import { createPackService, type PackCatalogEntry } from '@ensemus/application/packs';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PackStatusBadge } from '@/components/packs/words';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import type { Text } from '@/lib/text';
import { requestPackInstallAction } from '@/server/pack-actions';
import { webProductPorts } from '@/server/product-ports';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Packs');

function VersionAction({
  organizationId,
  entry,
  base,
  t,
}: {
  organizationId: string;
  entry: PackCatalogEntry;
  base: string;
  t: Text;
}) {
  const { installation, upgrade } = entry;
  if (installation?.status === 'reviewing') {
    return installation.version === entry.version ? (
      <Link href={`${base}/packs/installations/${installation.id}`}>
        {t('Continue the review')}
      </Link>
    ) : (
      <small className="muted">{t('Finish the review that is open first.')}</small>
    );
  }
  if (installation?.version === entry.version) {
    return (
      <Link href={`${base}/packs/installations/${installation.id}`}>{t('See what it made')}</Link>
    );
  }
  // Going back is a rollback from the installed version's page, and it is never a new install.
  if (upgrade?.refused) {
    return <small className="muted">{t('This version cannot replace the one installed.')}</small>;
  }
  return (
    <form action={requestPackInstallAction}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="packKey" value={entry.key} />
      <input type="hidden" name="version" value={entry.version} />
      <SubmitButton
        className="secondary"
        label={t('Review {name} {version}', { name: entry.name, version: entry.version })}
      >
        {t('Review what it asks for')}
      </SubmitButton>
    </form>
  );
}

export default async function PacksPage({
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
  if (!canProduct(context.role, 'pack.manage')) notFound();
  const base = `/o/${organizationId}`;
  const service = createPackService({ toolCatalog: webProductPorts().toolCatalog });
  const [catalog, history] = await Promise.all([
    orNotFound(service.listPackCatalog(database, context)),
    orNotFound(service.listPackInstallations(database, context)),
  ]);
  const packName = (key: string) => catalog.find((entry) => entry.key === key)?.name ?? key;

  return (
    <>
      <BackLink href={`${base}/studio`}>{t('Automation Studio')}</BackLink>
      <PageHead
        title={t('Packs')}
        description={t(
          'A pack is a ready-made starting point for a department: record types, assistant drafts and workflows. Packs come with this release; nothing is downloaded.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <p className="notice">
        {t(
          'Installing a pack gives nobody new permissions. You decide on each thing it asks for. Record types can be used manually. Assistants and workflows stay inactive until they have been rehearsed, reviewed and published.',
        )}
      </p>
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="catalog-heading">
            <h2 id="catalog-heading">{t('Available in this release')}</h2>
            {catalog.length === 0 ? (
              <Empty title={t('No packs in this release')}>
                {t(
                  'You can still build assistants and workflows of your own in Automation Studio.',
                )}
              </Empty>
            ) : (
              <ul className="list">
                {catalog.map((entry) => (
                  <li key={`${entry.key}-${entry.version}`} className="block">
                    <div className="spread">
                      <span>
                        <strong>{entry.name}</strong>{' '}
                        <small>{t('Version {number}', { number: entry.version })}</small>
                      </span>
                      {entry.upgrade?.needsReview && !entry.upgrade.refused && (
                        <span className="badge active">{t('Asks for something new')}</span>
                      )}
                    </div>
                    <p className="muted">{entry.description}</p>
                    <div className="link-line gap-above-small">
                      <VersionAction
                        t={t}
                        organizationId={organizationId}
                        entry={entry}
                        base={base}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Card>
        <Card asChild>
          <section className="card" aria-labelledby="history-heading">
            <h2 id="history-heading">{t('In your organization')}</h2>
            {history.length === 0 ? (
              <Empty title={t('No packs yet')}>
                {t(
                  'Choose “Review what it asks for” on a pack above. You see everything it needs before anything is made.',
                )}
              </Empty>
            ) : (
              <ul className="list">
                {history.map((row) => (
                  <li key={row.id}>
                    <span>
                      <Link href={`${base}/packs/installations/${row.id}`}>
                        {packName(row.packKey)} {row.packVersion}
                      </Link>
                      <br />
                      <small>
                        {row.activatedAt
                          ? t.parts('Installed {date}', {
                              date: formatDateTime(row.activatedAt, t.language),
                            })
                          : t.parts('Review started {date}', {
                              date: formatDateTime(row.createdAt, t.language),
                            })}
                      </small>
                    </span>
                    <PackStatusBadge status={row.status} t={t} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
