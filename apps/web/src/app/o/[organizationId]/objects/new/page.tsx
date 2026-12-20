import { randomUUID } from 'node:crypto';
import { listObjectTypes } from '@ensemus/application/custom-objects';
import { canProduct } from '@ensemus/domain/product-policy';
import { PageHead, Empty, BackLink } from '@/components/ui';
import { ObjectTypeForm } from '@/components/objects/type-form';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Create custom type');
export default async function NewObjectType({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireTenant(organizationId);
  return (
    <ClientWords t={t} areas={['records']}>
      <BackLink href={`/o/${organizationId}/objects`}>{t('Back to custom records')}</BackLink>
      <PageHead
        title={t('Create record type')}
        description={t(
          'Name the kind of record, such as Suppliers or Equipment, and choose the fields your team fills in. You can add more fields later.',
        )}
      />
      {canProduct(context.role, 'object_type.manage') ? (
        <ObjectTypeForm
          organizationId={organizationId}
          types={(await listObjectTypes(database, context)).filter(
            (type) => type.state === 'active',
          )}
          requestKey={randomUUID()}
        />
      ) : (
        <Empty title={t('Creating record types is not part of your role')}>
          {t('Ask an administrator in your organization to set up the record type.')}
        </Empty>
      )}
    </ClientWords>
  );
}
