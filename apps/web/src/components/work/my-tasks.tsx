import type { listWorkOverview } from '@ensemus/application';
import { CircleAlertIcon } from 'lucide-react';
import Link from 'next/link';
import { PersonLink } from '@/components/relationship-parts';
import { ActionLink, Empty, formatDate, StatusBadge } from '@/components/ui';
import { taskDays, type TaskDay } from '@/lib/task-days';
import { phrases, type Text } from '@/lib/text';

type Tasks = Awaited<ReturnType<typeof listWorkOverview>>;
const DAYS: Record<TaskDay | 'done', string> = phrases({
  overdue: 'Overdue',
  today: 'Due today',
  later: 'Later',
  none: 'No date',
  done: 'Finished',
});
/** The latest few that are finished. The rest are one press away. */
const DONE = 5;

/**
 * One side of somebody's tasks, the most pressing first (ADR-084): what is on them, or what they asked of others. The
 * same work as in the list. Finishing one happens on its own page, where it says what has to be true first.
 */
export function MyTasks({
  t,
  base,
  now,
  tasks,
  done,
  given,
}: {
  t: Text;
  base: string;
  now: Date;
  tasks: Tasks;
  done: Tasks['items'];
  /** These are the ones they gave, so each says who has it. */
  given: boolean;
}) {
  const groups = [
    ...taskDays(tasks.items, now).map((group) => ({ ...group, count: group.tasks.length })),
    ...(done.length > 0 ? [{ day: 'done' as const, tasks: done.slice(0, DONE), count: 0 }] : []),
  ];
  if (groups.length === 0)
    return (
      <Empty
        title={given ? t('You have not asked anyone for anything.') : t('Nothing is waiting')}
        action={<ActionLink href={`${base}/work/new`}>{t('New work')}</ActionLink>}
      >
        {t('Tasks for you, and tasks you give to others, are listed here until they are done.')}
      </Empty>
    );
  return (
    <div className="grid min-w-0 gap-6">
      {tasks.items.length === 0 && (
        <p className="muted m-0">
          {given ? t('You have not asked anyone for anything.') : t('Nothing is waiting for you.')}
        </p>
      )}
      {groups.map(({ day, tasks: ofDay, count }) => (
        <section key={day} className="grid min-w-0 gap-2" aria-labelledby={`tasks-${day}`}>
          <h2
            id={`tasks-${day}`}
            className={`m-0 flex items-center gap-2 px-1 text-sm font-medium ${day === 'overdue' ? 'text-destructive' : 'text-muted-foreground'}`}
          >
            {day === 'overdue' && (
              <CircleAlertIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {t(DAYS[day])}
            {count > 0 && <span className="count">{count}</span>}
          </h2>
          <ul className="m-0 min-w-0 list-none divide-y divide-border overflow-hidden rounded-lg border border-border bg-card p-0">
            {ofDay.map((task) => (
              <li
                key={task.id}
                className="relative flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-muted/50"
              >
                <div className="min-w-0 grow basis-56">
                  {/* The whole row opens it. */}
                  <Link
                    className="font-medium wrap-anywhere text-foreground no-underline after:absolute after:inset-0"
                    href={`${base}/work/${task.id}`}
                  >
                    {task.title}
                  </Link>
                  <div className="mt-0.5 flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                    {given && (
                      <small className="relative z-1 min-w-0 wrap-anywhere">
                        <span className="visually-hidden">{t('Owner:')} </span>
                        <PersonLink
                          base={base}
                          membershipId={task.ownerMembershipId}
                          name={task.ownerName}
                          fallback={t('Owner unknown')}
                        />
                      </small>
                    )}
                    {day !== 'done' && task.dueAt && (
                      <small className={day === 'overdue' ? 'text-destructive' : undefined}>
                        {t('Due')} {formatDate(task.dueAt, t.language)}
                      </small>
                    )}
                  </div>
                </div>
                <StatusBadge status={task.status} t={t} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!given && (
        <p className="link-line m-0">
          {done.length > DONE && (
            <Link href={`${base}/work?owner=me&status=completed`}>{t('What I have finished')}</Link>
          )}{' '}
          {tasks.nextCursor && <Link href={`${base}/work?owner=me`}>{t('All my tasks')}</Link>}
        </p>
      )}
    </div>
  );
}
