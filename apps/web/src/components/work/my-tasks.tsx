import type { listWorkOverview } from '@ensemus/application';
import Link from 'next/link';
import { ActionLink, Empty, formatDate, StatusBadge } from '@/components/ui';
import { taskDays, type TaskDay } from '@/lib/task-days';
import { phrases, type Text } from '@/lib/text';

type Tasks = Awaited<ReturnType<typeof listWorkOverview>>;
const DAYS: Record<TaskDay, string> = phrases({
  overdue: 'Overdue',
  today: 'Due today',
  later: 'Later',
  none: 'No date',
});

/** What is on me, and what I asked of others (ADR-083). The same work as in the list, for one person. */
export function MyTasks({
  t,
  base,
  now,
  mine,
  given,
}: {
  t: Text;
  base: string;
  now: Date;
  mine: Tasks;
  given: Tasks;
}) {
  const column = (id: string, title: string, tasks: Tasks, empty: string, withOwner: boolean) => (
    <section className="grid min-w-0 content-start gap-3" aria-labelledby={id}>
      <h2 id={id} className="m-0 flex items-center gap-2">
        {title}
        <span className="count">
          {tasks.nextCursor ? `${tasks.items.length}+` : tasks.items.length}
        </span>
      </h2>
      {tasks.items.length === 0 && <p className="muted m-0">{empty}</p>}
      {taskDays(tasks.items, now).map(({ day, tasks: ofDay }) => (
        <div key={day} className="grid gap-1">
          <h3
            className={`m-0 text-sm ${day === 'overdue' ? 'text-destructive' : 'text-muted-foreground'}`}
          >
            {t(DAYS[day])}
          </h3>
          <ul className="card m-0 grid list-none gap-0 divide-y divide-border">
            {ofDay.map((task) => (
              <li
                key={task.id}
                className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 first:pt-0 last:pb-0"
              >
                <Link
                  className="min-w-0 grow basis-48 wrap-anywhere"
                  href={`${base}/work/${task.id}`}
                >
                  {task.title}
                </Link>
                {withOwner && (
                  <small className="min-w-0 wrap-anywhere">
                    <span className="visually-hidden">{t('Owner:')} </span>
                    {task.ownerName ?? t('Owner unknown')}
                  </small>
                )}
                {task.dueAt && <small>{formatDate(task.dueAt, t.language)}</small>}
                <StatusBadge status={task.status} t={t} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
  if (mine.items.length + given.items.length === 0)
    return (
      <Empty
        title={t('Nothing is waiting')}
        action={<ActionLink href={`${base}/work/new`}>{t('New work')}</ActionLink>}
      >
        {t('Tasks for you, and tasks you give to others, are listed here until they are done.')}
      </Empty>
    );
  return (
    <div className="grid gap-4 pt-4">
      <div className="grid gap-8 min-[1024px]:grid-cols-2">
        {column('for-me', t('For me'), mine, t('Nothing is waiting for you.'), false)}
        {column('from-me', t('From me'), given, t('You have not asked anyone for anything.'), true)}
      </div>
      <p className="link-line">
        <Link href={`${base}/work?owner=me&status=completed`}>{t('What I have finished')}</Link>{' '}
        {mine.nextCursor && <Link href={`${base}/work?owner=me`}>{t('All my tasks')}</Link>}
      </p>
    </div>
  );
}
