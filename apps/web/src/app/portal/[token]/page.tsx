import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { LanguageSwitch } from '@/components/language-switch';
import { formatDate, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { clientCommentAction } from '@/server/portal-actions';
import { openPortal } from '@/server/portal-door';

export const generateMetadata = async () => ({
  ...(await titled('Your work with us')()),
  robots: { index: false },
});
export const dynamic = 'force-dynamic';

const STATUS: Readonly<Record<string, string>> = phrases({
  queued: 'Not started',
  ready: 'Ready to start',
  running: 'In progress',
  blocked: 'Waiting on something',
  awaiting_approval: 'Waiting for a decision',
  verifying: 'Being checked',
  completed: 'Done',
  failed: 'Did not finish',
  cancelled: 'Stopped',
});

// A client's view (ADR-065). No session: the link is the only authority, and shows only work shared with
// that link's client, with the conversation about it.
export default async function PortalPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ sent?: string; refused?: string }>;
}) {
  const t = await getText();
  const { token } = await params;
  const query = await searchParams;
  const view = await openPortal(token);
  if (!view) notFound();
  return (
    <main id="main" className="content">
      <PageHead
        title={t('Hello, {name}', { name: view.contactName })}
        description={t(
          'This is the work we have shared with you. You can comment on it here; the person responsible will see it.',
        )}
        actions={<LanguageSwitch current={t.language} label={t('Language')} />}
      />
      {query.sent && (
        <p className="notice good" role="status">
          {t('Sent.')}
        </p>
      )}
      {query.refused && (
        <p className="notice" role="status">
          {t('That could not be sent. Check the message and try again.')}
        </p>
      )}
      <div className="stack">
        {view.work.length === 0 && (
          <section className="card fields">
            <p className="muted">{t('Nothing is shared with you yet.')}</p>
          </section>
        )}
        {view.work.map((work) => (
          <section key={work.id} className="card fields" aria-labelledby={`work-${work.id}`}>
            <h2 id={`work-${work.id}`}>{work.title}</h2>
            <p className="muted">
              {work.dueAt
                ? t('{status}, due {date}.', {
                    status: t(STATUS[work.status] ?? 'In progress'),
                    date: formatDate(work.dueAt, t.language),
                  })
                : t('{status}.', { status: t(STATUS[work.status] ?? 'In progress') })}
            </p>
            {work.comments.length > 0 && (
              <ul>
                {work.comments.map((comment, i) => (
                  <li key={i}>
                    <strong>{t(comment.fromClient ? 'You' : 'Us')}</strong> (
                    {formatDateTime(comment.createdAt, t.language)}): {comment.body}
                  </li>
                ))}
              </ul>
            )}
            <form action={clientCommentAction.bind(null, token)} className="fields">
              <input type="hidden" name="workUnitId" value={work.id} />
              <Label htmlFor={`comment-${work.id}`}>{t('Your comment')}</Label>
              <textarea id={`comment-${work.id}`} name="body" maxLength={2000} required rows={3} />
              <div>
                <SubmitButton working={t('Sending')}>{t('Send')}</SubmitButton>
              </div>
            </form>
          </section>
        ))}
      </div>
    </main>
  );
}
