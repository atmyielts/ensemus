import { getAssistantMemory } from '@ensemus/application/assistant-memory';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { forgetFactAction } from '@/server/assistant-memory-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Assistant memory | Ensemus' };

const OUTCOME: Readonly<Record<string, string>> = {
  FORGOTTEN: 'Forgotten.',
  ALREADY_GONE: 'It had already gone.',
  HELD: 'Not forgotten: a legal hold keeps it.',
  STILL_REFERENCED: 'Not forgotten: a newer fact replaced it, and still points to it.',
  FAILED: 'Not forgotten. Ask again later.',
};

const claimText = (claim: unknown) => {
  const text = typeof claim === 'string' ? claim : JSON.stringify(claim);
  return text.length > 200 ? `${text.slice(0, 200)}…` : text;
};

export default async function AssistantMemoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string; after?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const memory = await orNotFound(getAssistantMemory(database, context, query.after));
  const base = `/o/${organizationId}`;
  const pending = new Set(
    memory.requests.filter((r) => r.status === 'pending').map((r) => r.factId),
  );
  return (
    <>
      <BackLink href={`${base}/automation`}>Automation</BackLink>
      <PageHead
        title="Assistant memory"
        description="Assistants are given your company's verified facts, and nothing else they remember. People propose and review facts in Knowledge. Here you can have a fact forgotten."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'requested' && (
        <p className="notice good" role="status">
          Asked. It is forgotten within a minute or so, unless something keeps it.
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="facts-heading">
          <h2 id="facts-heading">What assistants are given</h2>
          <p className="muted">
            To check a proposed fact, use{' '}
            <Link href={`${base}/knowledge/facts`}>Knowledge facts</Link>.
          </p>
          {memory.facts.length === 0 && <p className="muted">No verified facts yet.</p>}
          {memory.facts.map((fact) => (
            <div key={fact.id} className="form-section fields">
              <p>
                <strong>{fact.predicate}</strong>: {claimText(fact.claim)}
              </p>
              {pending.has(fact.id) ? (
                <p className="muted">Being forgotten.</p>
              ) : (
                <ConfirmForm
                  action={forgetFactAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="factId" value={fact.id} />}
                  summary="Forget"
                  summaryLabel={`Forget ${fact.predicate}`}
                  consequence="It is deleted, with its evidence links, and assistants are no longer given it. This cannot be undone."
                  confirmLabel="Forget it"
                  reasonLabel="Why"
                />
              )}
            </div>
          ))}
          {memory.next && (
            <p>
              <Link href={`${base}/automation/memory?after=${encodeURIComponent(memory.next)}`}>
                More facts
              </Link>
            </p>
          )}
        </section>
        <section className="card fields" aria-labelledby="forget-heading">
          <h2 id="forget-heading">Asked to forget</h2>
          {memory.requests.length === 0 && <p className="muted">Nothing yet.</p>}
          <ul>
            {memory.requests.map((request) => (
              <li key={request.id}>
                {formatDateTime(request.requestedAt)}: {request.reason}.{' '}
                {request.status === 'pending'
                  ? 'Waiting.'
                  : (OUTCOME[request.resultCode ?? ''] ?? 'Settled.')}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
