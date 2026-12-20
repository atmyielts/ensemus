import { randomUUID } from 'node:crypto';
import type { listWorkComments } from '@ensemus/application';
import Link from 'next/link';
import { deleteCommentAction } from '@/server/comment-actions';
import { Card } from './ui/card';
import { CommentForm } from './comment-form';
import { ConfirmForm } from './confirm-form';
import { Empty, formatDateTime } from './ui';
import { type Text } from '@/lib/text';
import { ClientWords } from '@/components/client-words';

type Thread = Awaited<ReturnType<typeof listWorkComments>>;

/** The conversation about one piece of work. Anyone who can see the work can read and write here. */
export function WorkComments({
  t,
  organizationId,
  workId,
  thread,
  people,
  showingEarlier,
}: {
  t: Text;
  organizationId: string;
  workId: string;
  thread: Thread;
  people: readonly { id: string; label: string }[];
  showingEarlier: boolean;
}) {
  const here = `/o/${organizationId}/work/${workId}`;
  return (
    <Card asChild>
      <section className="card" id="comments" aria-labelledby="comments-heading">
        <h2 id="comments-heading">
          {t('Comments')} {thread.total > 0 && <span className="count">{thread.total}</span>}
        </h2>
        <p className="muted">
          {t('Everyone who can see this work can read these. Assistants are never shown them.')}
        </p>
        {thread.earlier && (
          <p className="link-line">
            <Link href={`${here}?comments=${encodeURIComponent(thread.earlier)}#comments`}>
              {t('Show earlier comments')}
            </Link>
          </p>
        )}
        {thread.items.length === 0 ? (
          <Empty>
            {t('No comments yet. Ask a question or say what changed, and it stays with the work.')}
          </Empty>
        ) : (
          <ul className="list" aria-label={t('Comments, oldest first')}>
            {thread.items.map((comment) => (
              <li key={comment.id} className="block">
                <span className="row">
                  <strong>{comment.authorName}</strong>
                  <small>
                    {formatDateTime(comment.createdAt, t.language)}
                    {comment.editedAt && (
                      <>
                        {' '}
                        ·{' '}
                        {t.parts('edited {when}', {
                          when: formatDateTime(comment.editedAt, t.language),
                        })}
                      </>
                    )}
                  </small>
                </span>
                <p className="pre-wrap wrap-anywhere gap-above-small">{comment.body}</p>
                {comment.mentioned.length > 0 && (
                  <small>
                    {t.parts('Mentioned: {names}', {
                      names: comment.mentioned.map((person) => person.name).join(', '),
                    })}
                  </small>
                )}
                {comment.isMine && thread.canChangeOwn && (
                  <div className="row gap-above-small">
                    {/* Named by version, so a saved change closes its own panel. */}
                    <details key={`edit-${comment.version}`}>
                      <summary>{t('Edit')}</summary>
                      <ClientWords t={t} areas={['comment']}>
                        <CommentForm
                          organizationId={organizationId}
                          workId={workId}
                          people={people}
                          editing={{
                            id: comment.id,
                            version: comment.version,
                            body: comment.body,
                            mentioned: comment.mentioned.map((person) => person.membershipId),
                          }}
                        />
                      </ClientWords>
                    </details>
                    <ConfirmForm
                      action={deleteCommentAction}
                      fields={
                        <>
                          <input type="hidden" name="organizationId" value={organizationId} />
                          <input type="hidden" name="workUnitId" value={workId} />
                          <input type="hidden" name="commentId" value={comment.id} />
                          <input type="hidden" name="version" value={comment.version} />
                        </>
                      }
                      summary={t('Delete')}
                      summaryLabel={t('Delete your comment')}
                      consequence={t('Delete this comment for good. It cannot be recovered.')}
                      confirmLabel={t('Delete comment')}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {showingEarlier && (
          <p className="link-line">
            <Link href={`${here}#comments`}>{t('Back to the newest comments')}</Link>
          </p>
        )}
        {!thread.canChangeOwn && thread.items.some((comment) => comment.isMine) && (
          <p className="muted gap-above">
            {t(
              'Comments on finished or paused work are part of its record, so they cannot be changed now. You can still add one.',
            )}
          </p>
        )}
        <ClientWords t={t} areas={['comment']}>
          <CommentForm
            organizationId={organizationId}
            workId={workId}
            requestKey={randomUUID()}
            people={people}
          />
        </ClientWords>
      </section>
    </Card>
  );
}
