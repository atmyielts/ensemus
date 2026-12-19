import { Card } from '@/components/ui/card';
import { listStarters } from '@ensemus/application/starters';
import { STARTER_KINDS, STARTER_SETS } from '@ensemus/domain/starters';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { addStarterAction, removeStarterAction } from '@/server/starter-actions';
import { requireTenant } from '@/server/tenant';

export const metadata: Metadata = { title: 'Example companies | Ensemus' };

export default async function ExampleCompaniesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; added?: string; removed?: string; left?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (context.role !== 'owner' && context.role !== 'admin') notFound();
  const live = await listStarters(database, context);
  const base = `/o/${organizationId}`;
  const left = query.left !== undefined ? Number.parseInt(query.left, 10) : NaN;

  return (
    <>
      <BackLink href={`${base}/get-started`}>Back to getting started</BackLink>
      <PageHead
        title="Example companies"
        description="Add a made-up company's clients, project and work to see how Ensemus looks with something in it. Every name starts with “Example”. Nothing is sent to anyone, and no assistant runs."
      />
      <ErrorNotice code={query.error} />
      {query.added === '1' && (
        <p className="notice good" role="status">
          Added. Its work is on your work list.
        </p>
      )}
      {query.removed === '1' && (
        <p className="notice good" role="status">
          Removed. Its open work was cancelled and its project and clients were archived.
        </p>
      )}
      {Number.isInteger(left) && left > 0 && (
        <p className="notice warn" role="status">
          {left === 1 ? 'One item was' : `${left} items were`} left as they were, because the usual
          rules refused the change. Open the example project to see what is still open, then try
          again.
        </p>
      )}
      <div className="stack">
        {STARTER_KINDS.map((kind) => {
          const set = STARTER_SETS[kind];
          const added = live.find((row) => row.kind === kind);
          return (
            <Card asChild key={kind}>
              <section className="card" aria-labelledby={`starter-${kind}`}>
                <h2 id={`starter-${kind}`}>{set.label}</h2>
                <p>{set.description}</p>
                <p className="muted">
                  {set.clients.length === 1 ? 'One client' : `${set.clients.length} clients`}, one
                  project and {set.work.length} pieces of work, due over the next two weeks.
                </p>
                {added ? (
                  <>
                    <p>
                      Added {formatDateTime(added.installedAt)}.{' '}
                      <Link href={`${base}/projects/${added.projectId}`}>Open its project</Link>
                    </p>
                    <ConfirmForm
                      action={removeStarterAction.bind(null, organizationId)}
                      fields={<input type="hidden" name="id" value={added.id} />}
                      summary="Remove"
                      summaryLabel={`Remove the example ${set.label.toLowerCase()}`}
                      consequence="Its open work is cancelled and its project and clients are archived. Nothing is deleted, and work someone completed stays completed."
                      confirmLabel="Remove it"
                    />
                  </>
                ) : (
                  <form action={addStarterAction.bind(null, organizationId)}>
                    <input type="hidden" name="kind" value={kind} />
                    <SubmitButton working="Adding">Add this example</SubmitButton>
                  </form>
                )}
              </section>
            </Card>
          );
        })}
      </div>
    </>
  );
}
