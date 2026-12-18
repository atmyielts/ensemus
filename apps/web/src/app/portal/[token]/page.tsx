import { readPortal } from '@ensemus/application/client-portal';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { formatDate, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { clientCommentAction } from '@/server/portal-actions';
import { getRuntime } from '@/server/runtime';

export const metadata = { title: 'Your work with us | Ensemus', robots: { index: false } };
export const dynamic = 'force-dynamic';

const STATUS: Readonly<Record<string, string>> = {
  queued: 'Not started',
  ready: 'Ready to start',
  running: 'In progress',
  blocked: 'Waiting on something',
  awaiting_approval: 'Waiting for a decision',
  verifying: 'Being checked',
  completed: 'Done',
  failed: 'Did not finish',
  cancelled: 'Stopped',
};

// A client's view (ADR-065). No session: the link is the only authority, and shows only work shared with
// that link's client, with the conversation about it.
export default async function PortalPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ sent?: string; refused?: string }>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const view = await readPortal(getRuntime().app, token);
  if (!view) notFound();
  return (
    <main id="main" className="content">
      <PageHead
        title={`Hello, ${view.contactName}`}
        description="This is the work we have shared with you. You can comment on it here; the person responsible will see it."
      />
      {query.sent && (
        <p className="notice good" role="status">
          Sent.
        </p>
      )}
      {query.refused && (
        <p className="notice" role="status">
          That could not be sent. Check the message and try again.
        </p>
      )}
      <div className="stack">
        {view.work.length === 0 && (
          <section className="card fields">
            <p className="muted">Nothing is shared with you yet.</p>
          </section>
        )}
        {view.work.map((work) => (
          <section key={work.id} className="card fields" aria-labelledby={`work-${work.id}`}>
            <h2 id={`work-${work.id}`}>{work.title}</h2>
            <p className="muted">
              {STATUS[work.status] ?? 'In progress'}
              {work.dueAt && `, due ${formatDate(work.dueAt)}`}.
            </p>
            {work.comments.length > 0 && (
              <ul>
                {work.comments.map((comment, i) => (
                  <li key={i}>
                    <strong>{comment.fromClient ? 'You' : 'Us'}</strong> (
                    {formatDateTime(comment.createdAt)}): {comment.body}
                  </li>
                ))}
              </ul>
            )}
            <form action={clientCommentAction.bind(null, token)} className="fields">
              <input type="hidden" name="workUnitId" value={work.id} />
              <Label htmlFor={`comment-${work.id}`}>Your comment</Label>
              <textarea id={`comment-${work.id}`} name="body" maxLength={2000} required rows={3} />
              <div>
                <SubmitButton working="Sending">Send</SubmitButton>
              </div>
            </form>
          </section>
        ))}
      </div>
    </main>
  );
}
