import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { randomUUID } from 'node:crypto';
import {
  getObjectType,
  listObjectRecords,
  listObjectMigrations,
} from '@ensemus/application/custom-objects';
import { AppError } from '@ensemus/application';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import {
  PageHead,
  Empty,
  ClassificationBadge,
  StatusBadge,
  ErrorNotice,
  ActionLink,
  BackLink,
  formatDate,
} from '@/components/ui';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import {
  archiveObjectTypeAction,
  raiseObjectTypeAction,
  renameObjectTypeAction,
  restoreObjectTypeAction,
  retryObjectMigrationAction,
} from '@/server/object-actions';
import { readRecordSort, recordSortChoices, writeRecordSort } from '@/lib/record-sort';
import { getText, titled } from '@/server/language';
import { phrases, type Text } from '@/lib/text';
import { requireTenant, orNotFound } from '@/server/tenant';
export const generateMetadata = titled('Custom type');
const LEVEL: Record<string, string> = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
});
/** One value in the list. A record without it, or saved before the field existed, shows a dash. */
function shown(t: Text, attributes: Record<string, unknown>, key: string) {
  const value = Object.hasOwn(attributes, key) ? attributes[key] : undefined;
  if (typeof value === 'boolean') return value ? t('Yes') : t('No');
  return value === undefined || value === null || value === '' ? '–' : String(value);
}

export default async function TypePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; typeId: string }>;
  searchParams: Promise<{
    after?: string;
    field?: string;
    equals?: string;
    sort?: string;
    error?: string;
    saved?: string;
    imported?: string;
  }>;
}) {
  const t = await getText();
  const { organizationId, typeId } = await params,
    { database, context } = await requireTenant(organizationId),
    type = await orNotFound(getObjectType(database, context, typeId)),
    query = await searchParams,
    base = `/o/${organizationId}/objects`,
    path = `${base}/types/${type.id}`;
  let error = query.error;
  const filter =
    query.field && query.equals !== undefined
      ? { fieldKey: query.field, equals: query.equals }
      : undefined;
  // A list nobody sorted reads A to Z. An order the type no longer has is refused below, with the rest.
  const sort = readRecordSort(query.sort) ?? { by: 'name' as const, descending: false };
  const sorted = writeRecordSort(sort);
  const page = await listObjectRecords(database, context, {
    typeId,
    sort,
    ...(query.after ? { after: query.after } : {}),
    ...(filter ? { filter } : {}),
  }).catch((e: unknown) => {
    if (!(e instanceof AppError) || e.code !== 'INVALID_INPUT') throw e;
    error = e.code;
    return listObjectRecords(database, context, {
      typeId,
      sort: { by: 'name', descending: false },
    });
  });
  const manager = canProduct(context.role, 'object_type.manage'),
    migrations = manager ? await listObjectMigrations(database, context, typeId) : [],
    classes = ['public', 'internal', 'confidential', 'restricted'],
    active = type.state === 'active',
    imported = /^[1-9]\d{0,3}$/.test(query.imported ?? '') ? Number(query.imported) : null,
    // The field a person sorts by is shown, so the order can be seen.
    sortKey = typeof sort.by === 'string' ? undefined : sort.by.fieldKey,
    sortField = type.fields.find((f) => f.key === sortKey),
    byCreated = sort.by === 'created';
  return (
    <OneActionAtATime>
      <BackLink href={base}>{t('Back to custom records')}</BackLink>
      <PageHead
        title={type.displayName}
        description={t('Each record here follows the same fields. Open one to see or change it.')}
        actions={
          <>
            {active && <ActionLink href={`${path}/new`}>{t('Create record')}</ActionLink>}
            {active && (
              <ActionLink variant="secondary" href={`${path}/import`}>
                {t('Import CSV')}
              </ActionLink>
            )}
            {manager && active && (
              <ActionLink variant="secondary" href={`${path}/edit`}>
                {t('Edit type fields')}
              </ActionLink>
            )}
          </>
        }
      />
      <ErrorNotice code={error} t={t} />
      {!active && (
        <div className="notice">
          <p>{t('This type is archived. Its records can be read, but not added or changed.')}</p>
          {manager && (
            <form action={restoreObjectTypeAction} className="gap-above-small">
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="typeId" value={type.id} />
              <input type="hidden" name="version" value={type.version} />
              <SubmitButton className="secondary">{t('Restore this type')}</SubmitButton>
            </form>
          )}
        </div>
      )}
      {imported !== null && !error && (
        <p className="notice good" role="status">
          {t.count(imported, '{count} record was imported.', '{count} records were imported.')}
        </p>
      )}
      {query.saved && (
        <p className="notice good" role="status">
          {t(
            'The new version is saved. Existing records are updated in the background; a record that cannot be updated keeps its earlier version.',
          )}
        </p>
      )}
      <dl className="facts type-summary">
        <div>
          <dt>{t('Who can see records, at the least')}</dt>
          <dd>
            <ClassificationBadge value={type.classification} t={t} />
          </dd>
        </div>
        <div>
          <dt>{t('Fields')}</dt>
          <dd>{type.fields.length}</dd>
        </div>
        <div>
          <dt>{t('Field layout version')}</dt>
          <dd>{type.currentVersionNumber}</dd>
        </div>
      </dl>
      <Card asChild>
        <section className="card" aria-labelledby="records-heading">
          <h2 id="records-heading">{t('Records')}</h2>
          <form method="get" className="inline-form filter">
            {filter && (
              <>
                <input type="hidden" name="field" value={filter.fieldKey} />
                <input type="hidden" name="equals" value={filter.equals} />
              </>
            )}
            <Label htmlFor="object-sort">
              {t('Sort by')}
              <NativeSelect id="object-sort" name="sort" defaultValue={sorted}>
                {recordSortChoices(type.fields).map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {t(choice.label, choice.field ? { field: choice.field } : undefined)}
                  </option>
                ))}
              </NativeSelect>
            </Label>
            <button type="submit" className="secondary">
              {t('Sort records')}
            </button>
          </form>
          {type.fields.some((f) => f.indexed) && (
            <form method="get" className="inline-form filter">
              {query.sort && <input type="hidden" name="sort" value={sorted} />}
              <Label htmlFor="object-filter-field">
                {t('Filter by')}
                <NativeSelect id="object-filter-field" name="field" defaultValue={query.field}>
                  {type.fields
                    .filter((f) => f.indexed)
                    .map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                </NativeSelect>
              </Label>
              <Label htmlFor="object-filter-value">
                {t('Equals')}
                <Input
                  id="object-filter-value"
                  name="equals"
                  required
                  defaultValue={query.equals}
                />
              </Label>
              <button type="submit" className="secondary">
                {t('Filter records')}
              </button>
              {filter && (
                <span className="link-line">
                  <Link href={query.sort ? `${path}?sort=${sorted}` : path}>
                    {t('Clear filter')}
                  </Link>
                </span>
              )}
            </form>
          )}
          {page.items.length ? (
            <div className="table-wrap">
              <Table className="work-table">
                <TableCaption className="visually-hidden">
                  {t('Readable {name} records', { name: type.displayName })}
                </TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">{t('Record')}</TableHead>
                    {sortField && <TableHead scope="col">{sortField.label}</TableHead>}
                    <TableHead scope="col">
                      {byCreated ? t('Date created') : t('Last changed')}
                    </TableHead>
                    <TableHead scope="col">{t('Who can see this')}</TableHead>
                    <TableHead scope="col">{t('Field layout')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {page.items.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <Link href={`${base}/records/${r.id}`}>{r.displayName}</Link>
                      </TableCell>
                      {sortField && <TableCell>{shown(t, r.attributes, sortField.key)}</TableCell>}
                      <TableCell>
                        {formatDate(byCreated ? r.createdAt : r.updatedAt, t.language)}
                      </TableCell>
                      <TableCell>
                        <ClassificationBadge value={r.classification} t={t} />
                      </TableCell>
                      <TableCell>
                        {t(
                          r.typeVersionNumber < type.currentVersionNumber
                            ? 'Version {version} (earlier)'
                            : 'Version {version}',
                          { version: r.typeVersionNumber },
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Empty title={filter ? t('No records match this filter') : t('No records yet')}>
              {filter
                ? t('Try another value, or clear the filter to see every record you can read.')
                : active
                  ? t('Records you create, and records others share with you, appear here.')
                  : t('This type has been archived, so it no longer takes new records.')}
            </Empty>
          )}
          {page.next && (
            <p className="link-line gap-above">
              <Link
                href={`${path}?${new URLSearchParams({ after: page.next, sort: sorted, ...(filter ? { field: filter.fieldKey, equals: filter.equals } : {}) })}`}
              >
                {t('Next records')}
              </Link>
            </p>
          )}
        </section>
      </Card>
      {manager && (
        <section className="settings-section" aria-labelledby="updates-heading">
          <div className="section-intro">
            <h2 id="updates-heading">{t('Updates to existing records')}</h2>
            <p>
              {t(
                'When you change the fields, existing records are updated in the background. A record that cannot be updated keeps its earlier version, and its owner can correct it before you retry.',
              )}
            </p>
          </div>
          {migrations.length ? (
            <Card asChild>
              <div className="card">
                <ul className="list">
                  {migrations.map((m) => (
                    <li key={m.id}>
                      <div>
                        {t('Version {from} → {to}', { from: m.from, to: m.to })}
                        <br />
                        <small>
                          {t(
                            '{updated} updated · {failed} could not be updated and keep their earlier version',
                            { updated: m.migrated, failed: m.failed },
                          )}
                        </small>
                      </div>
                      <div className="row">
                        <StatusBadge status={m.status} t={t} />
                        {m.status === 'failed' &&
                          m.to === type.currentVersionNumber &&
                          !migrations.some(
                            (job) => job.status === 'queued' || job.status === 'running',
                          ) && (
                            <form action={retryObjectMigrationAction}>
                              <input type="hidden" name="organizationId" value={organizationId} />
                              <input type="hidden" name="typeId" value={type.id} />
                              <input type="hidden" name="migrationId" value={m.id} />
                              <input type="hidden" name="version" value={type.version} />
                              <input type="hidden" name="requestKey" value={randomUUID()} />
                              <SubmitButton className="secondary">
                                {t('Retry remaining records')}
                              </SubmitButton>
                            </form>
                          )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ) : (
            <p className="muted">{t('The fields have not changed since this type was created.')}</p>
          )}
          {active && classes.indexOf(type.classification) < 3 && (
            <details className="gap-above-large">
              <summary>{t('Make records of this type more private')}</summary>
              <p className="gap-above-small">
                {t(
                  'This also moves existing records up to the new level. Their owners keep them, and people who no longer qualify lose access. You cannot undo this for this type.',
                )}
              </p>
              <form action={raiseObjectTypeAction} className="fields">
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="typeId" value={type.id} />
                <input type="hidden" name="version" value={type.version} />
                <Label htmlFor="object-floor">
                  {t('New lowest level')}
                  <NativeSelect id="object-floor" name="classification">
                    {classes.slice(classes.indexOf(type.classification) + 1).map((c) => (
                      <option key={c} value={c}>
                        {t(LEVEL[c] ?? c)}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <div className="row">
                  <SubmitButton className="danger">{t('Make more private')}</SubmitButton>
                </div>
              </form>
            </details>
          )}
        </section>
      )}
      {manager && active && (
        <section className="settings-section" aria-labelledby="type-heading">
          <div className="section-intro">
            <h2 id="type-heading">{t('This type')}</h2>
          </div>
          <div className="stack">
            <details>
              <summary>{t('Rename this type')}</summary>
              <form action={renameObjectTypeAction} className="fields gap-above-small">
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="typeId" value={type.id} />
                <input type="hidden" name="version" value={type.version} />
                <Label htmlFor="object-type-name">
                  {t('Type name')}
                  <Input
                    id="object-type-name"
                    name="displayName"
                    required
                    maxLength={120}
                    defaultValue={type.displayName}
                  />
                </Label>
                <div>
                  <SubmitButton>{t('Save name')}</SubmitButton>
                </div>
              </form>
            </details>
            <ConfirmForm
              action={archiveObjectTypeAction}
              summary={t('Archive this type')}
              consequence={t(
                'It takes no new records and leaves the list. Nothing is deleted, and it can be restored.',
              )}
              confirmLabel={t('Archive')}
              fields={
                <>
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="typeId" value={type.id} />
                  <input type="hidden" name="version" value={type.version} />
                </>
              }
            />
          </div>
        </section>
      )}
    </OneActionAtATime>
  );
}
