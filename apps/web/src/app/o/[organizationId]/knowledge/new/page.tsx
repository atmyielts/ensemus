import { randomUUID } from 'node:crypto';
import { listDirectory, listTeams } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { ClientWords } from '@/components/client-words';
import { KnowledgeUploadForm } from '@/components/knowledge-upload-form';
import { PageHead, Empty, BackLink } from '@/components/ui';
import { sourceLevelChoices } from '@/components/knowledge-view';
import { knowledgeFileHelp } from '@/lib/knowledge-files';
import { sourceSharingChoices } from '@/lib/knowledge-source-view';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Add a source');
export default async function NewSourcePage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId),
    t = await getText();
  if (!can(context.role, 'knowledge.add'))
    return (
      <>
        <PageHead title={t('Add a source')} />
        <Empty title={t('Adding documents is not part of your role')}>
          {t('Ask an administrator in your organization to add the document for you.')}
        </Empty>
      </>
    );
  const [people, teams] = await Promise.all([
    listDirectory(database, context),
    listTeams(database, context),
  ]);
  return (
    <div>
      <BackLink href={`/o/${organizationId}/knowledge`}>{t('Back to sources')}</BackLink>
      <PageHead
        title={t('Add a source')}
        description={t(
          'Upload a document your team relies on. Ensemus reads it in the background, and then you can search it and ask questions about it.',
        )}
      />
      <ClientWords t={t} areas={['knowledge-upload']}>
        <KnowledgeUploadForm
          organizationId={organizationId}
          requestKey={randomUUID()}
          levels={sourceLevelChoices(undefined, t)}
          fileHelp={knowledgeFileHelp(t)}
          sharingChoices={sourceSharingChoices(
            'public',
            people
              .filter(
                (person) =>
                  person.status === 'active' && person.membershipId !== context.membershipId,
              )
              .map((person) => ({ membershipId: person.membershipId, name: person.name })),
            teams.map((team) => ({ id: team.id, name: team.name })),
            t,
          )}
        />
      </ClientWords>
    </div>
  );
}
