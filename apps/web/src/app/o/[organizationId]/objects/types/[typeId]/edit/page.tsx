import { getObjectType, listObjectTypes } from '@ensemus/application/custom-objects';
import { canProduct } from '@ensemus/domain/product-policy';
import { ObjectTypeForm } from '@/components/objects/type-form';
import { PageHead, Empty, BackLink } from '@/components/ui';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import { requireTenant, orNotFound } from '@/server/tenant';
export const generateMetadata = titled('Edit custom type');
export default async function EditObjectType({
  params,
}: {
  params: Promise<{ organizationId: string; typeId: string }>;
}) {
  const t = await getText();
  const { organizationId, typeId } = await params,
    { database, context } = await requireTenant(organizationId),
    type = await orNotFound(getObjectType(database, context, typeId));
  return (
    <ClientWords t={t} areas={['records']}>
      <BackLink href={`/o/${organizationId}/objects/types/${type.id}`}>
        {t('Back to {name}', { name: type.displayName }, 'type')}
      </BackLink>
      <PageHead
        title={t('Edit {name}', { name: type.displayName })}
        description={t(
          'Saving creates a new version of the fields. Existing records keep what they hold while they are updated in the background.',
        )}
      />
      {type.state !== 'active' ? (
        <Empty title={t('This type is archived')}>
          {t('Restore it before you change its fields.')}
        </Empty>
      ) : canProduct(context.role, 'object_type.manage') ? (
        <ObjectTypeForm
          organizationId={organizationId}
          type={type}
          types={(await listObjectTypes(database, context)).filter(
            (each) =>
              each.state === 'active' ||
              type.relations.some((relation) => relation.toTypeSlug === each.slug),
          )}
        />
      ) : (
        <Empty title={t('Changing record types is not part of your role')}>
          {t('Ask an administrator in your organization to change these fields.')}
        </Empty>
      )}
    </ClientWords>
  );
}
