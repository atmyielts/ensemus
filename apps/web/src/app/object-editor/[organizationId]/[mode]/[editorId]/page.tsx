// Native action permalink: deliberately outside /o's admitted workspace layout. No SSO exception
// serves that layout or private source. Denied rendering contains only the current POST's own values.
import type { ReactNode } from 'react';
import { AppError, idSchema } from '@ensemus/application';
import {
  getObjectRecord,
  getObjectRecordShape,
  getObjectType,
  listObjectTypes,
} from '@ensemus/application/custom-objects';
import { canProduct } from '@ensemus/domain/product-policy';
import { notFound } from 'next/navigation';
import { ObjectRecordForm } from '@/components/objects/record-form';
import { ObjectTypeForm } from '@/components/objects/type-form';
import { BackLink, Empty, PageHead, Wordmark } from '@/components/ui';
import { objectEditorDestination, type ObjectEditorScope } from '@/lib/object-editor';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import type { Text } from '@/lib/text';
import { orNotFound, requireTenantForAction } from '@/server/tenant';
export const generateMetadata = titled('Resume record editor');
const uuid = (value: unknown) => {
  const parsed = idSchema.safeParse(value);
  if (!parsed.success) notFound();
  return parsed.data;
};
type Tenant = Awaited<ReturnType<typeof requireTenantForAction>>;
async function editor(
  t: Text,
  scope: ObjectEditorScope,
  { database, context }: Tenant,
): Promise<ReactNode> {
  if (scope.mode === 'record') {
    const record = await orNotFound(getObjectRecord(database, context, scope.id)),
      shape = await getObjectRecordShape(database, context, record.id),
      type = await getObjectType(database, context, record.typeId);
    if (!record.canChange || type.state !== 'active')
      return (
        <Empty title={t('You can no longer edit this record')}>
          {t('Open the original page to see what you can do with it now.')}
        </Empty>
      );
    return (
      <>
        <PageHead title={t('Edit {name}', { name: record.displayName })} />
        <ObjectRecordForm
          organizationId={scope.organizationId}
          typeId={type.id}
          record={record}
          fields={shape.fields}
          floor={type.classification}
          canLowerSensitivity={canProduct(context.role, 'object_type.manage')}
        />
      </>
    );
  }
  if (scope.mode === 'new-record') {
    const type = await orNotFound(getObjectType(database, context, scope.typeId));
    if (type.state !== 'active')
      return (
        <Empty title={t('This type is archived')}>{t('It no longer takes new records.')}</Empty>
      );
    return (
      <>
        <PageHead title={t('New {name} record', { name: type.displayName })} />
        <ObjectRecordForm
          organizationId={scope.organizationId}
          typeId={type.id}
          fields={type.fields}
          floor={type.classification}
          requestKey={scope.id}
        />
      </>
    );
  }
  if (!canProduct(context.role, 'object_type.manage'))
    return (
      <Empty title={t('Changing record types is not part of your role')}>
        {t('Ask an administrator in your organization to make this change.')}
      </Empty>
    );
  const types = await listObjectTypes(database, context);
  if (scope.mode === 'type') {
    const type = await orNotFound(getObjectType(database, context, scope.id));
    return (
      <>
        <PageHead title={t('Edit {name}', { name: type.displayName })} />
        <ObjectTypeForm organizationId={scope.organizationId} type={type} types={types} />
      </>
    );
  }
  return (
    <>
      <PageHead title={t('Create record type')} />
      <ObjectTypeForm
        organizationId={scope.organizationId}
        types={types.filter((type) => type.state === 'active')}
        requestKey={scope.id}
      />
    </>
  );
}
export default async function ObjectEditorRecovery({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; mode: string; editorId: string }>;
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const t = await getText();
  const input = await params,
    organizationId = uuid(input.organizationId),
    id = uuid(input.editorId),
    query = await searchParams;
  if (!['record', 'new-record', 'type', 'new-type'].includes(input.mode)) notFound();
  const scope: ObjectEditorScope =
    input.mode === 'new-record'
      ? { organizationId, id, mode: 'new-record', typeId: uuid(query.type) }
      : input.mode === 'record'
        ? { organizationId, id, mode: 'record' }
        : input.mode === 'type'
          ? { organizationId, id, mode: 'type' }
          : { organizationId, id, mode: 'new-type' };
  let content: ReactNode;
  try {
    const tenant = await requireTenantForAction(organizationId);
    content = await editor(t, scope, tenant);
  } catch (error) {
    if (!(error instanceof AppError) || error.code !== 'SSO_REQUIRED') throw error;
    content = (
      <>
        <PageHead title={t('Verify company sign-in')} />
        {scope.mode === 'record' || scope.mode === 'new-record' ? (
          <ObjectRecordForm
            organizationId={organizationId}
            admission="sso-required"
            scope={scope}
          />
        ) : (
          <ObjectTypeForm organizationId={organizationId} admission="sso-required" scope={scope} />
        )}
      </>
    );
  }
  return (
    <ClientWords t={t} areas={['records']}>
      <main id="main" className="centered object-editor">
        <div className="sheet fields">
          <Wordmark t={t} />
          <BackLink href={objectEditorDestination(scope)}>{t('Original editor')}</BackLink>
          {content}
        </div>
      </main>
    </ClientWords>
  );
}
