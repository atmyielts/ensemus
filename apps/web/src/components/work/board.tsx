import type { getWorkBoard } from '@ensemus/application';
import { isOverdue, type CompletionCriterion, type WorkState } from '@ensemus/domain/work-unit';
import Link from 'next/link';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { SubmitButton } from '@/components/submit-button';
import { ClassificationBadge, formatDate } from '@/components/ui';
import { workListHref, type WorkListAddress } from '@/lib/work-list-address';
import { moveLabel, offeredMoves, WORK_STATUS_LABEL } from '@/lib/work-view';
import { transitionWorkAction } from '@/server/work-actions';
import { type Text } from '@/lib/text';

type Columns = Awaited<ReturnType<typeof getWorkBoard>>;

/**
 * Work gathered by status. A card moves with the same buttons as the work's own page, so it needs neither
 * a mouse nor JavaScript. Going round again asks for a reason, which is asked on that page.
 */
export function WorkBoard({
  t,
  organizationId,
  columns,
  address,
  me,
  now,
}: {
  t: Text;
  organizationId: string;
  columns: Columns;
  address: WorkListAddress;
  me: string;
  now: Date;
}) {
  const base = `/o/${organizationId}`;
  const board = workListHref(base, address).split('?')[1] ?? '';
  // Finished columns appear once they hold something. The rest always do, so the way ahead is in view.
  const shown = columns.filter(
    (column) => column.total > 0 || !['completed', 'cancelled', 'failed'].includes(column.status),
  );
  return (
    <OneActionAtATime>
      <div
        className="flex gap-3 overflow-x-auto py-4"
        role="region"
        aria-label={t('Work by status')}
        tabIndex={0}
      >
        {shown.map((column) => (
          <section
            key={column.status}
            className="flex w-72 shrink-0 flex-col gap-2 rounded-lg bg-muted/40 p-2"
            aria-labelledby={`column-${column.status}`}
          >
            <h2 className="flex items-center gap-2 text-sm" id={`column-${column.status}`}>
              {t(WORK_STATUS_LABEL[column.status])} <span className="count">{column.total}</span>
            </h2>
            {column.items.length === 0 ? (
              <p className="muted">
                <small>{t('Nothing here.')}</small>
              </p>
            ) : (
              <ul className="flex flex-col gap-2" role="list">
                {column.items.map((work) => {
                  const status = work.status as WorkState;
                  const criteria = work.completionCriteria as CompletionCriterion[];
                  const needsReason = status === 'completed' || status === 'failed';
                  const moves =
                    work.canChange && !needsReason
                      ? offeredMoves(status, {
                          criteria,
                          evidence: work.evidence,
                          isOwner: work.ownerMembershipId === me,
                          isHeldUp: work.isHeldUp,
                        })
                      : [];
                  return (
                    <li
                      key={work.id}
                      className="flex flex-col gap-1.5 rounded-md border bg-card p-3 wrap-anywhere"
                    >
                      <Link className="work-title-link" href={`${base}/work/${work.id}`}>
                        {work.title}
                      </Link>
                      <small>
                        <span className="visually-hidden">{t('Owner:')} </span>
                        {work.ownerName ?? t('Owner unknown')}
                        {work.dueAt && (
                          <>
                            {' · '}
                            {isOverdue(work.dueAt, now) && !needsReason
                              ? t('Was due {date}', { date: formatDate(work.dueAt, t.language) })
                              : t('Due {date}', { date: formatDate(work.dueAt, t.language) })}
                          </>
                        )}
                      </small>
                      {work.classification !== 'internal' && (
                        <span>
                          <span className="visually-hidden">{t('Who can see this:')} </span>
                          <ClassificationBadge value={work.classification} t={t} />
                        </span>
                      )}
                      {work.isHeldUp && (status === 'queued' || status === 'blocked') && (
                        <small>{t('Waiting for other work to finish.')}</small>
                      )}
                      {moves.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {moves.map((to) => {
                            const words = t(moveLabel(status, to, criteria.length === 0) ?? '');
                            return (
                              <form key={to} action={transitionWorkAction}>
                                <input type="hidden" name="organizationId" value={organizationId} />
                                <input type="hidden" name="id" value={work.id} />
                                <input type="hidden" name="version" value={work.version} />
                                <input type="hidden" name="to" value={to} />
                                <input type="hidden" name="board" value={board} />
                                <SubmitButton
                                  className="secondary"
                                  label={`${words}: ${work.title}`}
                                >
                                  {words}
                                </SubmitButton>
                              </form>
                            );
                          })}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {column.total > column.items.length && (
              <Link
                href={workListHref(base, address, {
                  view: 'list',
                  sort: 'due',
                  status: column.status,
                })}
              >
                {t.parts('See all {total} in the list', { total: column.total })}
              </Link>
            )}
          </section>
        ))}
      </div>
    </OneActionAtATime>
  );
}
