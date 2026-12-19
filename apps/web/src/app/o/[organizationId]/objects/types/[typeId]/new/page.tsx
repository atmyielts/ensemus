import { randomUUID } from 'node:crypto';
import { getObjectType } from '@ensemus/application/custom-objects';
import { PageHead, Empty, BackLink } from '@/components/ui';
import { ObjectRecordForm } from '@/components/objects/record-form';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import { requireTenant, orNotFound } from '@/server/tenant';
export const generateMetadata = titled('Create record');
export default async function NewObjectRecord({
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
        title={t('New {name} record', { name: type.displayName })}
        description={t(
          'The record will be yours. You choose who else can see it, within the limits of this type.',
        )}
      />
      {type.state === 'active' ? (
        <ObjectRecordForm
          organizationId={organizationId}
          typeId={type.id}
          floor={type.classification}
          fields={type.fields}
          requestKey={randomUUID()}
        />
      ) : (
        <Empty title={t('This type is archived')}>
          {t('It no longer takes new records. Its existing records are still there to read.')}
        </Empty>
      )}
    </ClientWords>
  );
}
