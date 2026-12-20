import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  getObjectRecord,
  getObjectRecordShape,
  getObjectType,
  listObjectTypes,
  listObjectRecords,
  listObjectRelations,
} from '@ensemus/application/custom-objects';
import { idSchema } from '@ensemus/application';
import { isSafeObjectLink } from '@ensemus/domain/custom-object';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import { PageHead, ClassificationBadge, Empty, ErrorNotice, BackLink } from '@/components/ui';
import { ObjectRecordForm } from '@/components/objects/record-form';
import { SubmitButton } from '@/components/submit-button';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import {
  deleteObjectRecordAction,
  linkObjectRecordsAction,
  unlinkObjectRecordsAction,
} from '@/server/object-actions';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import { requireTenant, orNotFound } from '@/server/tenant';
export const generateMetadata = titled('Custom record');
export default async function RecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; recordId: string }>;
  searchParams: Promise<{ relation?: string; target_after?: string; relation_after?: string }>;
}) {
  const t = await getText();
  const { organizationId, recordId } = await params,
    { database, context } = await requireTenant(organizationId),
    record = await orNotFound(getObjectRecord(database, context, recordId)),
    shape = await getObjectRecordShape(database, context, record.id),
    type = await getObjectType(database, context, record.typeId),
    base = `/o/${organizationId}/objects`,
    types = record.canChange ? await listObjectTypes(database, context) : [];
  const query = await searchParams;
  const targetAfter = query.target_after ? idSchema.safeParse(query.target_after) : undefined,
    relationAfter = query.relation_after ? idSchema.safeParse(query.relation_after) : undefined;
  const invalidCursor =
    (targetAfter && !targetAfter.success) || (relationAfter && !relationAfter.success);
  const relations = await listObjectRelations(
    database,
    context,
    record.id,
    relationAfter?.success ? { after: relationAfter.data } : {},
  );
  const choices = [];
  for (const definition of type.relations) {
    const targetType = types.find((each) => each.slug === definition.toTypeSlug);
    // Nothing can be linked to or from an archived type, so it is not offered.
    if (targetType?.state !== 'active' || type.state !== 'active') continue;
    const targets = await listObjectRecords(database, context, {
      typeId: targetType.id,
      limit: 100,
      ...(query.relation === definition.key && targetAfter?.success
        ? { after: targetAfter.data }
        : {}),
    });
    choices.push({
      definition,
      targets: targets.items.filter((each) => each.id !== record.id),
      next: targets.next,
    });
  }
  return (
    <ClientWords t={t} areas={['records']}>
      <OneActionAtATime>
        <BackLink href={`${base}/types/${type.id}`}>
          {t('Back to {name}', { name: type.displayName }, 'type')}
        </BackLink>
        <PageHead title={record.displayName} />
        <ErrorNotice code={invalidCursor ? 'INVALID_INPUT' : undefined} t={t} />
        <div className="detail-layout">
          <div className="stack">
            {type.state === 'archived' && (
              <p className="notice">
                {t(
                  'The type of this record is archived, so the record can be read but not changed.',
                )}
              </p>
            )}
            {record.typeVersionNumber < type.currentVersionNumber && (
              <p className="notice" role="status">
                {t(
                  'This record still uses an earlier version of the fields. What it holds is shown below. If an update fails, that version stays as it is.',
                )}
              </p>
            )}
            <Card asChild>
              <section className="card" aria-labelledby="record-details-heading">
                <h2 id="record-details-heading">{t('Details')}</h2>
                {shape.fields.length ? (
                  <dl className="details">
                    {shape.fields.map((f) => {
                      const value = Object.hasOwn(record.attributes, f.key)
                        ? record.attributes[f.key]
                        : undefined;
                      return (
                        <div key={f.key}>
                          <dt>{f.label}</dt>
                          <dd>
                            {value === null || value === undefined ? (
                              <span className="muted">{t('Not specified')}</span>
                            ) : f.kind === 'url' && isSafeObjectLink(value) ? (
                              <a href={value} rel="noreferrer noopener">
                                {value}
                              </a>
                            ) : typeof value === 'boolean' ? (
                              value ? (
                                t('Yes')
                              ) : (
                                t('No')
                              )
                            ) : (
                              String(value)
                            )}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                ) : (
                  <p className="muted">{t('This type has no fields beyond the record name.')}</p>
                )}
              </section>
            </Card>
            {record.canChange && type.state === 'active' && (
              <ObjectRecordForm
                organizationId={organizationId}
                typeId={type.id}
                fields={shape.fields}
                floor={type.classification}
                record={record}
                canLowerSensitivity={canProduct(context.role, 'object_type.manage')}
              />
            )}
            <Card asChild>
              <section className="card" aria-labelledby="related-records">
                <h2 id="related-records">{t('Related records', undefined, 'record')}</h2>
                {relations.items.length ? (
                  <ul className="list">
                    {relations.items.map((r) => (
                      <li key={r.id}>
                        <div>
                          <Link href={`${base}/records/${r.toRecordId}`}>{r.toDisplayName}</Link>
                          <br />
                          <small>
                            {type.relations.find((d) => d.key === r.relationKey)?.label ??
                              t('Related record')}
                          </small>
                        </div>
                        {record.canChange && (
                          <form action={unlinkObjectRecordsAction}>
                            <input type="hidden" name="organizationId" value={organizationId} />
                            <input type="hidden" name="recordId" value={record.id} />
                            <input type="hidden" name="relationId" value={r.id} />
                            <SubmitButton
                              label={t('Unlink {name}', { name: r.toDisplayName })}
                              className="ghost"
                            >
                              {t('Unlink')}
                            </SubmitButton>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>
                    {type.relations.length
                      ? t('Records connected to this one that you can read appear here.')
                      : t('This type does not connect to other records.')}
                  </Empty>
                )}
                {relations.truncated && (
                  <p className="link-line gap-above">
                    <Link
                      href={`${base}/records/${record.id}?${new URLSearchParams({ relation_after: relations.next ?? '' })}#related-records`}
                    >
                      {t('Next readable relations')}
                    </Link>
                  </p>
                )}
                {record.canChange &&
                  choices.map(({ definition, targets, next }) => (
                    <details
                      key={definition.key}
                      open={query.relation === definition.key}
                      className="gap-above"
                    >
                      <summary>{t('Add {label}', { label: definition.label })}</summary>
                      {targets.length ? (
                        <form
                          action={linkObjectRecordsAction}
                          className="inline-form gap-above-small"
                        >
                          <input type="hidden" name="organizationId" value={organizationId} />
                          <input type="hidden" name="recordId" value={record.id} />
                          <input type="hidden" name="relationKey" value={definition.key} />
                          <Label htmlFor={`related-${definition.key}`}>
                            {definition.label}
                            <NativeSelect
                              required
                              id={`related-${definition.key}`}
                              name="toRecordId"
                            >
                              <option value="">{t('Choose a readable record')}</option>
                              {targets.map((each) => (
                                <option value={each.id} key={each.id}>
                                  {each.displayName}
                                </option>
                              ))}
                            </NativeSelect>
                          </Label>
                          <SubmitButton className="secondary">{t('Link record')}</SubmitButton>
                          {next && (
                            <p className="link-line">
                              <Link
                                href={`${base}/records/${record.id}?${new URLSearchParams({ relation: definition.key, target_after: next })}#related-records`}
                              >
                                {t('Next readable choices')}
                              </Link>
                            </p>
                          )}
                        </form>
                      ) : (
                        <p className="muted gap-above-small">
                          {t('There are no records you can read to connect yet.')}
                        </p>
                      )}
                    </details>
                  ))}
              </section>
            </Card>
          </div>
          <aside className="card">
            <dl className="details">
              <div>
                <dt>{t('Who can see this')}</dt>
                <dd>
                  <ClassificationBadge value={record.classification} t={t} />
                </dd>
              </div>
              <div>
                <dt>{t('Type', undefined, 'record')}</dt>
                <dd>
                  <Link href={`${base}/types/${type.id}`}>{type.displayName}</Link>
                </dd>
              </div>
              <div>
                <dt>{t('Field layout')}</dt>
                <dd>{t('Version {version}', { version: record.typeVersionNumber })}</dd>
              </div>
            </dl>
            {record.canChange && (
              <details className="gap-above-large">
                <summary>{t('Remove this record')}</summary>
                <p className="muted gap-above-small">
                  {t(
                    'It stops appearing in custom records and in anything made from it. A marker that it was removed is kept, with its earlier field layout.',
                  )}
                </p>
                <form action={deleteObjectRecordAction}>
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="recordId" value={record.id} />
                  <input type="hidden" name="typeId" value={type.id} />
                  <input type="hidden" name="version" value={record.version} />
                  <SubmitButton className="danger">{t('Remove record')}</SubmitButton>
                </form>
              </details>
            )}
          </aside>
        </div>
      </OneActionAtATime>
    </ClientWords>
  );
}
