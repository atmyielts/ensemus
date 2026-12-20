import { KnowledgeForm } from '@/components/knowledge-form';
import { PageHead } from '@/components/ui';
import { searchKnowledgeAction } from '@/server/knowledge-actions';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Find a passage');
export default async function KnowledgeSearchPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  await requireTenant(organizationId);
  return (
    <>
      <PageHead
        title={t('Find a source passage')}
        description={t(
          'Look up words in the documents you can read and see the exact passages that use them. Nothing you type here is sent to an AI model.',
        )}
      />
      <ClientWords t={t} areas={['knowledge']}>
        <KnowledgeForm
          action={searchKnowledgeAction}
          hidden={{ organizationId }}
          submit={t('Find passages')}
          className="card inline-form knowledge-search-form"
          fields={[
            {
              name: 'query',
              kind: 'text',
              label: t('Words to look for'),
              required: true,
              maxLength: 4000,
              placeholder: t('For example: notice period'),
            },
          ]}
        />
      </ClientWords>
    </>
  );
}
