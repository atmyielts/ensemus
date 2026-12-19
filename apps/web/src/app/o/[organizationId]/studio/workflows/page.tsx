import { Card } from '@/components/ui/card';
import { listProcessDrafts } from '@ensemus/application/process-specs';
import Link from 'next/link';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  Empty,
  PageHead,
  StatusBadge,
  formatDateTime,
} from '@/components/ui';
import { requireStudio, studioRead } from '@/server/studio-pages';
export const metadata = { title: 'Workflow drafts | Ensemus' };
export default async function WorkflowsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ archived?: string | string[] }>;
}) {
  const showsArchived = (await searchParams).archived === 'yes';
  const { organizationId } = await params,
    { database, context } = await requireStudio(organizationId),
    drafts = await studioRead(listProcessDrafts(database, context, { archived: showsArchived })),
    base = `/o/${organizationId}/studio/workflows`;
  return (
    <>
      <BackLink href={`/o/${organizationId}/studio`}>Automation Studio</BackLink>
      <PageHead
        title="Workflow drafts"
        description="A workflow is the steps a process goes through: work for people, help from assistants, approvals and the checks that say it is done."
        actions={<ActionLink href={`${base}/new`}>Create workflow</ActionLink>}
      />
      <p className="link-line">
        <Link href={showsArchived ? `${base}` : `${base}?archived=yes`}>
          {showsArchived ? 'Back to current drafts' : 'Show archived'}
        </Link>
      </p>
      {showsArchived && !drafts.length ? (
        <Empty
          title="Nothing archived"
          action={
            <ActionLink href={`${base}`} variant="secondary">
              See current drafts
            </ActionLink>
          }
        >
          A draft you archive is kept here, and you can bring it back at any time.
        </Empty>
      ) : drafts.length ? (
        <Card asChild>
          <div className="card">
            <ul className="list" aria-label="Readable workflow drafts">
              {drafts.map((draft) => (
                <li key={draft.id}>
                  <span>
                    <Link href={`${base}/${draft.id}`}>{draft.name}</Link>
                    <br />
                    <small>
                      Version {draft.version} · Updated {formatDateTime(draft.updatedAt)}
                    </small>
                  </span>
                  <span className="row">
                    <ClassificationBadge value={draft.classification} />
                    <StatusBadge status={draft.status} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="studio-next-step">
              The 200 most recent drafts you can read are shown. Open one to see whether it is ready
              to rehearse.
            </p>
          </div>
        </Card>
      ) : (
        <Empty
          title="No workflow drafts yet"
          action={
            <ActionLink href={`${base}/new`} variant="secondary">
              Create your first workflow
            </ActionLink>
          }
        >
          Name the process and choose who can see it. Then add its steps one at a time. Nothing runs
          while you prepare it.
        </Empty>
      )}
      {!showsArchived && (
        <p className="gap-above">
          <Link href={`${base}/describe`}>Describe a workflow in your own words</Link>
        </p>
      )}
    </>
  );
}
