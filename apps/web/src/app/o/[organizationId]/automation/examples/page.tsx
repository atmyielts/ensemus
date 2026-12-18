import { listAgentDrafts } from '@ensemus/application/agent-drafts';
import Link from 'next/link';
import { BackLink, PageHead } from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Example tasks | Ensemus' };

export default async function ExampleTasksPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const drafts = await orNotFound(listAgentDrafts(database, context, { archived: false }));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/automation`}>Automation</BackLink>
      <PageHead
        title="Example tasks"
        description="Pick an assistant draft to save example tasks for it and check them before publishing."
      />
      <section className="card fields">
        {drafts.length === 0 ? (
          <p className="muted">No assistant drafts yet. Make one in the Studio first.</p>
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
