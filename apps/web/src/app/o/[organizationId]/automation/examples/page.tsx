import { listAgentDrafts } from '@ensemus/application/agent-drafts';
import Link from 'next/link';
import { BackLink, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Example tasks');

export default async function ExampleTasksPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const drafts = await orNotFound(listAgentDrafts(database, context, { archived: false }));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/assistants`}>{t('Assistant work')}</BackLink>
      <PageHead
        title={t('Example tasks')}
        description={t(
          'Pick an assistant draft to save example tasks for it and check them before publishing.',
        )}
      />
      <section className="card fields">
        {drafts.length === 0 ? (
          <p className="muted">
            {t('No assistant drafts yet.')}{' '}
            <Link href={`${base}/automation/assistants`}>{t('Add a ready-made one')}</Link>
          </p>
        ) : (
          <ul>
            {drafts.map((draft) => (
              <li key={draft.id}>
                <Link href={`${base}/automation/examples/${draft.id}`}>{draft.name}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
