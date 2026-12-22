import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { listActionConnections, listDirectory, listProjects } from '@ensemus/application';
import { NewWorkForm } from '@/components/new-work-form';
import { ErrorNotice, PageHead, personLabel } from '@/components/ui';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';

export const generateMetadata = titled('New work');

export default async function NewWorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; project?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, project } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const [projects, actionConnections, members] = await Promise.all([
    listProjects(database, context),
    listActionConnections(database, context),
    listDirectory(database, context),
  ]);

  return (
    <>
      <PageHead
        title={t('New work')}
        description={t(
          'Write down what needs doing, and choose who does it. You can change everything except who can see it later.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <ClientWords t={t} areas={['new-work']}>
        <NewWorkForm
          organizationId={organizationId}
          projects={projects}
          people={members
            .filter((m) => m.status === 'active' && m.membershipId !== context.membershipId)
            .map((m) => ({ id: m.membershipId, label: personLabel(m) }))}
          // From a project's page, that project is already chosen. One nobody can pick is ignored.
          chosenProjectId={projects.find((row) => row.id === project)?.id ?? ''}
          requestKey={randomUUID()}
          canAskForReceipt={actionConnections.length > 0}
        />
      </ClientWords>
      <p className="muted">
        {t.parts('Does this come round again? {link}', {
          link: (
            <Link href={`/o/${organizationId}/work/repeating/new`}>
              {t('Set up repeating work')}
            </Link>
          ),
        })}
      </p>
    </>
  );
}
