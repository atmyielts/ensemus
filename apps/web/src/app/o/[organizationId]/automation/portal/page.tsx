import { getStaffPortal } from '@ensemus/application/client-portal';
import Link from 'next/link';
import { PortalLinkForm } from '@/components/automation/portal-link-form';
import { ClientWords } from '@/components/client-words';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { WorkPicker } from '@/components/work-picker';
import {
  replyToClientAction,
  revokePortalLinkAction,
  sharePortalWorkAction,
  unsharePortalWorkAction,
} from '@/server/portal-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Client portal');

export default async function ClientPortalPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const view = await orNotFound(getStaffPortal(database, context));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/clients`}>{t('Clients and projects')}</BackLink>
      <PageHead
        title={t('Client portal')}
        description={t(
          "A client's contact sees, through their link, only the work you share with that client: its title, status and due date, and your conversation with them. Never internal comments, files or confidential work.",
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="shared-heading">
          <h2 id="shared-heading">{t('Shared work')}</h2>
          {view.shares.length === 0 && <p className="muted">{t('Nothing shared yet.')}</p>}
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
                      <strong>{comment.fromClient ? t('Client') : t('Us')}</strong> (
                      {formatDateTime(comment.createdAt, t.language)}): {comment.body}
                    </li>
                  ))}
                </ul>
              )}
              <form action={replyToClientAction.bind(null, organizationId)} className="fields">
                <input type="hidden" name="workUnitId" value={share.workUnitId} />
                <Label htmlFor={`reply-${share.workUnitId}`}>{t('Reply to the client')}</Label>
                <textarea
                  id={`reply-${share.workUnitId}`}
                  name="body"
                  maxLength={2000}
                  required
                  rows={2}
                />
                <div>
                  <SubmitButton className="secondary" working={t('Sending')}>
                    {t('Send reply')}
                  </SubmitButton>
                </div>
              </form>
              <form action={unsharePortalWorkAction.bind(null, organizationId)}>
                <input type="hidden" name="workUnitId" value={share.workUnitId} />
                <SubmitButton className="secondary" working={t('Saving')}>
                  {t('Stop sharing')}
                </SubmitButton>
              </form>
            </div>
          ))}
          <form action={sharePortalWorkAction.bind(null, organizationId)} className="fields">
            <WorkPicker
              t={t}
              id="share-work"
              label={t('Share a piece of work')}
              database={database}
              context={context}
            />
            <p className="muted">
              {t('The work must belong to a client’s project, and be public or internal.')}
            </p>
            <div>
              <SubmitButton working={t('Sharing')}>{t('Share with its client')}</SubmitButton>
            </div>
          </form>
        </section>
        <section className="card fields" aria-labelledby="links-heading">
          <h2 id="links-heading">{t('Links')}</h2>
          {view.links.length === 0 && <p className="muted">{t('No links yet.')}</p>}
          <ul>
            {view.links.map((link) => (
              <li key={link.id}>
                {link.contactName}, {link.clientName}.{' '}
                {link.revokedAt
                  ? t('Revoked.')
                  : t.parts('Works until {time}.', {
                      time: formatDateTime(link.expiresAt, t.language),
                    })}
                {!link.revokedAt && (
                  <ConfirmForm
                    action={revokePortalLinkAction.bind(null, organizationId)}
                    fields={<input type="hidden" name="id" value={link.id} />}
                    summary={t('Revoke', undefined, 'access')}
                    summaryLabel={t('Revoke the link for {name}', { name: link.contactName })}
                    consequence={t('The link stops working at once.')}
                    confirmLabel={t('Revoke it')}
                  />
                )}
              </li>
            ))}
          </ul>
          {view.clients.length > 0 && (
            <>
              <h3>{t('New link')}</h3>
              <ClientWords t={t} areas={['portal-link']}>
                <PortalLinkForm organizationId={organizationId} clients={view.clients} />
              </ClientWords>
            </>
          )}
        </section>
      </div>
    </>
  );
}
