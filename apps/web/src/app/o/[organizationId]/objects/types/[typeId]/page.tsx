import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';
import { randomUUID } from 'node:crypto';
import {
  getObjectType,
  listObjectRecords,
  listObjectMigrations,
  summarizeObjectRecords,
  type ObjectRecordView,
  type RecordTotals,
} from '@ensemus/application/custom-objects';
import { AppError } from '@ensemus/application';
import { isSafeObjectLink, type ObjectField } from '@ensemus/domain/custom-object';
import { GRID_LIMITS, type RecordCondition } from '@ensemus/domain/record-grid';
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
import { ClientWords } from '@/components/client-words';
import { GridChoices } from '@/components/objects/grid-choices';
import { RecordGrid, type GridCell, type GridRow } from '@/components/objects/record-grid';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import {
  addRecordRowAction,
  archiveObjectTypeAction,
  raiseObjectTypeAction,
  renameObjectTypeAction,
  restoreObjectTypeAction,
  retryObjectMigrationAction,
} from '@/server/object-actions';
import { gridQuery, readGridAddress } from '@/lib/record-grid';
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
const LOCALE = { en: 'en-GB', uz: 'uz-Latn-UZ', ru: 'ru-RU' } as const;
const numberText = (t: Text, value: number) =>
  // An ordinary space between thousands, the same on every computer.
  new Intl.NumberFormat(LOCALE[t.language], { maximumFractionDigits: 6 })
    .format(value)
    .replace(/[\u00a0\u202f]/g, ' ');

/** One value in the table. A record without it, or saved before the field existed, is an empty cell. */
function cellOf(t: Text, record: ObjectRecordView, field: ObjectField): GridCell {
  const value = Object.hasOwn(record.attributes, field.key)
    ? record.attributes[field.key]
    : undefined;
  if (value === undefined || value === null || value === '') return { raw: '', shown: '' };
  const raw = String(value);
  if (typeof value === 'boolean') return { raw, shown: value ? t('Yes') : t('No') };
  if (typeof value === 'number') return { raw, shown: numberText(t, value) };
  if (field.kind === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(raw))
    return { raw, shown: formatDate(new Date(`${raw}T00:00:00Z`), t.language) };
  return {
    raw,
    shown: raw,
    ...(field.kind === 'url' && isSafeObjectLink(raw) ? { link: raw } : {}),
  };
}
/** How many of each group are on the page. The rest are one press away, as a list of their own. */
const GROUP_ROWS = 20;

export default async function TypePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; typeId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getText();
  const { organizationId, typeId } = await params,
    { database, context } = await requireTenant(organizationId),
    type = await orNotFound(getObjectType(database, context, typeId)),
    raw = await searchParams,
    one = (key: string) => (typeof raw[key] === 'string' ? raw[key] : undefined),
    query = {
      after: one('after'),
      sort: one('sort'),
      error: one('error'),
      saved: one('saved'),
      imported: one('imported'),
    },
    base = `/o/${organizationId}/objects`,
    path = `${base}/types/${type.id}`;
  let error = query.error;
  const address = readGridAddress(raw, type.fields);
  const { where, groupBy } = address;
  // A list nobody sorted reads A to Z. An order the type no longer has is refused below, with the rest.
  const sort = readRecordSort(query.sort) ?? { by: 'name' as const, descending: false };
  const sorted = writeRecordSort(sort);
  const [page, totals] = await Promise.all([
    listObjectRecords(database, context, {
      typeId,
      sort,
      where,
      ...(query.after && !groupBy ? { after: query.after } : {}),
    }).catch((e: unknown) => {
      if (!(e instanceof AppError) || e.code !== 'INVALID_INPUT') throw e;
      error = e.code;
      return listObjectRecords(database, context, {
        typeId,
        where,
        sort: { by: 'name', descending: false },
      });
    }),
    summarizeObjectRecords(database, context, { typeId, where, ...(groupBy ? { groupBy } : {}) }),
  ]);
  const manager = canProduct(context.role, 'object_type.manage'),
    migrations = manager ? await listObjectMigrations(database, context, typeId) : [],
    classes = ['public', 'internal', 'confidential', 'restricted'],
    active = type.state === 'active',
    imported = /^[1-9]\d{0,3}$/.test(query.imported ?? '') ? Number(query.imported) : null,
    byCreated = sort.by === 'created',
    group = type.fields.find((field) => field.key === groupBy),
    narrowed = where.length > 0,
    // The field a person sorts by is shown, so the order can be seen.
    sortKey = typeof sort.by === 'string' ? undefined : sort.by.fieldKey,
    visible = type.fields.filter(({ key }) => key === sortKey || !address.hidden.includes(key));
  // Groups in the order the type lists its choices, with the records that have none last.
  const order = group?.kind === 'boolean' ? ['true', 'false'] : (group?.options ?? []);
  const place = (value: string | null) =>
    value === null ? Infinity : order.includes(value) ? order.indexOf(value) : order.length;
  const groups = group
    ? await Promise.all(
        [...totals.groups]
          .sort((a, b) => place(a.value) - place(b.value))
          .slice(0, GRID_LIMITS.groups)
          .map(async (each) => {
            const only: RecordCondition =
              each.value === null
                ? { fieldKey: group.key, test: 'empty', value: '' }
                : { fieldKey: group.key, test: 'is', value: each.value };
            // A group that is already the only thing asked for needs no second condition.
            const inside = [...where.filter(({ fieldKey }) => fieldKey !== group.key), only].slice(
              -GRID_LIMITS.conditions,
            );
            const { items } = await listObjectRecords(database, context, {
              typeId,
              sort,
              where: inside,
              limit: GROUP_ROWS,
            });
            return { ...each, items, inside };
          }),
      )
    : [];
  const table = (caption: string, items: readonly ObjectRecordView[], sums: RecordTotals) => (
    <RecordGrid
      organizationId={organizationId}
      caption={caption}
      changedLabel={byCreated ? t('Date created') : t('Last changed')}
      totalLabel={
        visible.some(({ key }) => Object.hasOwn(sums.sums, key)) && sums.count > 1
          ? t('Total of {count}', { count: sums.count })
          : undefined
      }
      columns={visible.map(({ key, label, kind, options, maxLength }) => ({
        key,
        label,
        kind,
        options,
        maxLength,
        total: Object.hasOwn(sums.sums, key) ? numberText(t, sums.sums[key] ?? 0) : undefined,
      }))}
      rows={items.map((record): GridRow => ({
        id: record.id,
        name: record.displayName,
        version: record.version,
        editable:
          active && record.canChange && record.typeVersionNumber === type.currentVersionNumber,
        older:
          record.typeVersionNumber < type.currentVersionNumber
            ? t('Version {version} (earlier)', { version: record.typeVersionNumber })
            : undefined,
        cells: Object.fromEntries(visible.map((field) => [field.key, cellOf(t, record, field)])),
        changed: formatDate(byCreated ? record.createdAt : record.updatedAt, t.language),
        level: t(LEVEL[record.classification] ?? record.classification),
      }))}
    />
  );
  return (
    <OneActionAtATime>
      <BackLink href={base}>{t('Back to custom records')}</BackLink>
      <PageHead
        title={type.displayName}
        description={t('Press a cell to change it, or a name to open the whole record.')}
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
            {[...new URLSearchParams(gridQuery(address))].map(([name, value], index) => (
              <input key={index} type="hidden" name={name} value={value} />
            ))}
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
          <GridChoices
            t={t}
            path={path}
            fields={type.fields}
            address={address}
            sort={query.sort ? sorted : undefined}
          />
          <p className="muted m-0">{t.count(totals.count, '{count} record', '{count} records')}</p>
          {page.items.length ? (
            <ClientWords t={t} areas={['records']}>
              {group ? (
                <div className="grid gap-6">
                  {groups.map((each) => {
                    const name =
                      each.value === null
                        ? t('Not specified')
                        : group.kind === 'boolean'
                          ? each.value === 'true'
                            ? t('Yes')
                            : t('No')
                          : each.value;
                    return (
                      <section key={each.value ?? ''} className="grid min-w-0 gap-2">
                        <h3 className="m-0 flex min-w-0 items-center gap-2">
                          <span className="min-w-0 wrap-anywhere">{name}</span>
                          <span className="count">{each.count}</span>
                        </h3>
                        {table(`${type.displayName}, ${group.label}: ${name}`, each.items, each)}
                        {each.count > each.items.length && (
                          <Link
                            href={`${path}${gridQuery({ ...address, where: each.inside, groupBy: '' }, { sort: sorted })}`}
                          >
                            {t('Show all {count} in this group', { count: each.count })}
                          </Link>
                        )}
                      </section>
                    );
                  })}
                </div>
              ) : (
                table(t('Readable {name} records', { name: type.displayName }), page.items, totals)
              )}
            </ClientWords>
          ) : (
            <Empty
              title={narrowed ? t('No records match this filter') : t('No records yet')}
              action={
                narrowed ? (
                  <ActionLink href={path} variant="secondary">
                    {t('Show everything again')}
                  </ActionLink>
                ) : undefined
              }
            >
              {narrowed
                ? t('Try another value, or clear the filter to see every record you can read.')
                : active
                  ? t('Records you create, and records others share with you, appear here.')
                  : t('This type has been archived, so it no longer takes new records.')}
            </Empty>
          )}
          {active && !type.fields.some((field) => field.required) && (
            <form action={addRecordRowAction} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="typeId" value={type.id} />
              <input type="hidden" name="requestKey" value={randomUUID()} />
              <Label className="min-w-0 grow basis-52" htmlFor="object-new-row">
                {t('Add a row')}
                <Input
                  id="object-new-row"
                  name="displayName"
                  required
                  maxLength={120}
                  placeholder={t('Name of the new record')}
                />
              </Label>
              <SubmitButton className="secondary">{t('Add')}</SubmitButton>
              <small className="basis-full">
                {t('Who can see it: {level}. To choose another level, use Create record.', {
                  level: t(LEVEL[type.classification] ?? type.classification),
                })}
              </small>
            </form>
          )}
          {page.next && !group && (
            <p className="link-line gap-above">
              <Link href={`${path}${gridQuery(address, { after: page.next, sort: sorted })}`}>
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
