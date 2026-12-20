import { randomUUID } from 'node:crypto';
import { ClientWords } from '@/components/client-words';
import { BackLink, PageHead } from '@/components/ui';
import { WorkflowDetailsForm } from '@/components/studio/workflow-forms';
import { getText, titled } from '@/server/language';
import { requireStudio } from '@/server/studio-pages';
export const generateMetadata = titled('Create workflow');
export default async function NewWorkflowPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  await requireStudio(organizationId);
  return (
    <>
      <BackLink href={`/o/${organizationId}/studio/workflows`}>{t('Workflow drafts')}</BackLink>
      <PageHead
        title={t('Create a workflow')}
        description={t(
          'Start with a name and who can see it. Next you add the steps: work for people, approvals and checks.',
        )}
      />
      <ClientWords t={t} areas={['workflow']}>
        <WorkflowDetailsForm organizationId={organizationId} requestKey={randomUUID()} />
      </ClientWords>
    </>
  );
}
