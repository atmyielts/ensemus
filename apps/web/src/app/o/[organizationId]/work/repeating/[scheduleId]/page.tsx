import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppError, getWorkSchedule } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { upcomingOccurrences } from '@ensemus/domain/recurrence';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  ErrorNotice,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';
import { describeRule, scheduleRunStopText, scheduleStopText } from '@/lib/schedule-words';
import { changeScheduleAction } from '@/server/work-schedule-actions';
import { requireTenant } from '@/server/tenant';

export const metadata = { title: 'Repeating work | Ensemus' };

export default async function RepeatingWorkItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; scheduleId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { organizationId, scheduleId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const { schedule, occurrences } = await getWorkSchedule(database, context, scheduleId).catch(
    (failure: unknown) => {
      if (failure instanceof AppError && failure.code === 'NOT_FOUND') notFound();
      throw failure;
    },
  );
  const base = `/o/${organizationId}/work`;
  const canCreate = can(context.role, 'work.create');
  const fields = (to: string) => (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="id" value={schedule.id} />
      <input type="hidden" name="version" value={schedule.version} />
      <input type="hidden" name="to" value={to} />
    </>
  );
  const next =
    schedule.status === 'active'
      ? [schedule.nextDueAt, ...upcomingOccurrences(schedule.rule, schedule.nextDueAt, 2)]
      : [];
  return (
    <>
      <BackLink href={`${base}/repeating`}>Repeating work</BackLink>
      <PageHead title={schedule.title} description={describeRule(schedule.rule)} />
      <ErrorNotice code={error} />
      <div className="stack">
        <section className="card fields">
          <div className="row">
            <StatusBadge status={schedule.status} />
            <ClassificationBadge value={schedule.classification} />
          </div>
          <p>
            {schedule.isMine
              ? 'It creates work for you, as you.'
              : `It creates work for ${schedule.personName}, as them.`}
          </p>
          {schedule.objective && (
            <p className="whitespace-pre-wrap wrap-anywhere">{schedule.objective}</p>
          )}
          {schedule.agentVersionId && (
            <p>An assistant starts on each piece it creates, as its person.</p>
          )}
          {schedule.stopCode && (
            <p className="notice">
              {occurrences[0]?.runStopCode === schedule.stopCode
                ? `The work was created, but its assistant could not start. ${scheduleRunStopText(schedule.stopCode)}`
                : scheduleStopText(schedule.stopCode)}
            </p>
          )}
          {next.length > 0 && (
            <>
              <h2>Next dates</h2>
              <ul>
                {next.map((at) => (
                  <li key={at.toISOString()}>{formatDateTime(at)}</li>
                ))}
              </ul>
            </>
          )}
        </section>
        <section className="card fields">
          <h2>What it has created</h2>
          {occurrences.length === 0 ? (
            <p className="muted">Nothing yet.</p>
          ) : (
            <ul>
              {occurrences.map((item) => (
                <li key={item.dueAt.toISOString()}>
                  {formatDateTime(item.dueAt)}:{' '}
                  {item.workUnitId ? (
                    <>
                      <Link href={`${base}/${item.workUnitId}`}>Open the work</Link>
                      {item.agentRunId && (
                        <>
                          {' · '}
                          <Link href={`${base}/${item.workUnitId}/run`}>Its assistant</Link>
                        </>
                      )}
                      {item.runStopCode && (
                        <small>
                          {' '}
                          Its assistant did not start. {scheduleRunStopText(item.runStopCode)}
                        </small>
                      )}
                    </>
                  ) : (
                    <>Nothing was created. {scheduleStopText(item.stopCode ?? '')}</>
                  )}
                  {item.missed > 0 && (
                    <small>
                      {item.missed === 1
                        ? ' One earlier date passed while nothing could be created, and was not made up.'
                        : ` ${item.missed} earlier dates passed while nothing could be created, and were not made up.`}
                    </small>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
        {schedule.status !== 'ended' && canCreate && (
          <section className="card fields">
            <h2>Change it</h2>
            <p className="muted">
              What was saved stays as it is. Copy it, change the copy, and the copy takes its place.
            </p>
            <div>
              <ActionLink href={`${base}/repeating/${schedule.id}/change`} variant="secondary">
                Copy and change
              </ActionLink>
            </div>
          </section>
        )}
        {schedule.status !== 'ended' && (
          <section className="card fields">
            <h2>Pause or end</h2>
            {schedule.status === 'active' && (
              <form action={changeScheduleAction}>
                {fields('paused')}
                <SubmitButton className="secondary">Pause</SubmitButton>
              </form>
            )}
            {schedule.status === 'paused' && schedule.isMine && (
              <form className="fields" action={changeScheduleAction}>
                {fields('active')}
                <p className="muted">
                  It carries on from its next date. Dates that passed while it was paused are not
                  made up.
                </p>
                <div>
                  <SubmitButton>Start again</SubmitButton>
                </div>
              </form>
            )}
            {schedule.status === 'paused' && !schedule.isMine && (
              <p className="muted">Only {schedule.personName} can start it again.</p>
            )}
            <ConfirmForm
              action={changeScheduleAction}
              fields={fields('ended')}
              summary="End it for good"
              consequence="It creates nothing more and cannot be started again. Work it already created stays."
              confirmLabel="End it"
            />
          </section>
        )}
      </div>
    </>
  );
}
