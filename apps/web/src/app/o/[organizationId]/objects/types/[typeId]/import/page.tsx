import { getObjectType } from '@ensemus/application/custom-objects';
import { ClientWords } from '@/components/client-words';
import { RecordImportForm } from '@/components/objects/import-form';
import { BackLink, Empty, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Import records');

export default async function ImportObjectRecords({
  params,
}: {
  params: Promise<{ organizationId: string; typeId: string }>;
}) {
  const t = await getText();
  const { organizationId, typeId } = await params;
  const { database, context } = await requireTenant(organizationId);
  const type = await orNotFound(getObjectType(database, context, typeId));
  return (
    <ClientWords t={t} areas={['records']}>
      <BackLink href={`/o/${organizationId}/objects/types/${type.id}`}>
        {t('Back to {name}', { name: type.displayName }, 'type')}
      </BackLink>
      <PageHead
        title={t('Import records: {name}', { name: type.displayName })}
        description={t('Add many records at once from a CSV file.')}
      />
      {type.state === 'active' ? (
        <RecordImportForm
          organizationId={organizationId}
          typeId={type.id}
          fields={type.fields}
          floor={type.classification}
        />
      ) : (
        <Empty title={t('This type is archived')}>
          {t('It no longer takes new records. Its existing records are still there to read.')}
        </Empty>
      )}
    </ClientWords>
  );
}
