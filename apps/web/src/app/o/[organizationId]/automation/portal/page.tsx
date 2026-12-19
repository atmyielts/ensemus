import { getStaffPortal } from '@ensemus/application/client-portal';
import Link from 'next/link';
import { PortalLinkForm } from '@/components/automation/portal-link-form';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import {
  replyToClientAction,
  revokePortalLinkAction,
  sharePortalWorkAction,
  unsharePortalWorkAction,
} from '@/server/portal-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Client portal | Ensemus' };

export default async function ClientPortalPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const view = await orNotFound(getStaffPortal(database, context));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/automation`}>Automation</BackLink>
      <PageHead
        title="Client portal"
        description="A client's contact sees, through their link, only the work you share with that client: its title, status and due date, and your conversation with them. Never internal comments, files or confidential work."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          Saved.
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="shared-heading">
          <h2 id="shared-heading">Shared work</h2>
          {view.shares.length === 0 && <p className="muted">Nothing shared yet.</p>}
          {view.shares.map((share) => (
            <div key={share.workUnitId} className="form-section fields">
              <h3>
                <Link href={`${base}/work/${share.workUnitId}`}>{share.title}</Link>{' '}
                <small className="muted">{share.clientName}</small>
              </h3>
              {share.comments.length > 0 && (
                <ul>
                  {share.comments.map((comment) => (
                    <li key={comment.id}>
                      <strong>{comment.fromClient ? 'Client' : 'Us'}</strong> (
                      {formatDateTime(comment.createdAt)}): {comment.body}
                    </li>
                  ))}
                </ul>
              )}
              <form action={replyToClientAction.bind(null, organizationId)} className="fields">
                <input type="hidden" name="workUnitId" value={share.workUnitId} />
                <Label htmlFor={`reply-${share.workUnitId}`}>Reply to the client</Label>
                <textarea
                  id={`reply-${share.workUnitId}`}
                  name="body"
                  maxLength={2000}
                  required
                  rows={2}
                />
                <div>
                  <SubmitButton className="secondary" working="Sending">
                    Send reply
                  </SubmitButton>
                </div>
              </form>
              <form action={unsharePortalWorkAction.bind(null, organizationId)}>
                <input type="hidden" name="workUnitId" value={share.workUnitId} />
                <SubmitButton className="secondary" working="Saving">
                  Stop sharing
                </SubmitButton>
              </form>
            </div>
          ))}
          <form action={sharePortalWorkAction.bind(null, organizationId)} className="fields">
            <Label htmlFor="share-work">Share a piece of work (its ID, from its page)</Label>
            <input id="share-work" name="workUnitId" required />
            <p className="muted">
              The work must belong to a client’s project, and be public or internal.
            </p>
            <div>
              <SubmitButton working="Sharing">Share with its client</SubmitButton>
            </div>
          </form>
        </section>
        <section className="card fields" aria-labelledby="links-heading">
          <h2 id="links-heading">Links</h2>
          {view.links.length === 0 && <p className="muted">No links yet.</p>}
          <ul>
            {view.links.map((link) => (
              <li key={link.id}>
                {link.contactName}, {link.clientName}.{' '}
                {link.revokedAt ? 'Revoked.' : <>Works until {formatDateTime(link.expiresAt)}.</>}
                {!link.revokedAt && (
                  <ConfirmForm
                    action={revokePortalLinkAction.bind(null, organizationId)}
                    fields={<input type="hidden" name="id" value={link.id} />}
                    summary="Revoke"
                    summaryLabel={`Revoke the link for ${link.contactName}`}
                    consequence="The link stops working at once."
                    confirmLabel="Revoke it"
                  />
                )}
              </li>
            ))}
          </ul>
          {view.clients.length > 0 && (
            <>
              <h3>New link</h3>
              <PortalLinkForm organizationId={organizationId} clients={view.clients} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
