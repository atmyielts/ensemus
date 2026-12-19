import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { listActionConnections, listProjects } from '@ensemus/application';
import { NewWorkForm } from '@/components/new-work-form';
import { ErrorNotice, PageHead } from '@/components/ui';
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
  const [projects, actionConnections] = await Promise.all([
    listProjects(database, context),
    listActionConnections(database, context),
  ]);

  return (
    <>
      <PageHead
        title={t('New work')}
        description={t(
          'Describe the outcome you want. Saving it starts nothing: it records the work, with you as its owner, and you can hand it to someone else later.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <ClientWords t={t} areas={['new-work']}>
        <NewWorkForm
          organizationId={organizationId}
          projects={projects}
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
