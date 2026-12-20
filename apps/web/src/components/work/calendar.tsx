import type { listWorkDueBetween } from '@ensemus/application';
import type { WorkState } from '@ensemus/domain/work-unit';
import Link from 'next/link';
import { Empty } from '@/components/ui';
import { workListHref, type CalendarMonth, type WorkListAddress } from '@/lib/work-list-address';
import { WORK_STATUS_LABEL } from '@/lib/work-view';
import { longDayText, monthText, weekColumns } from '@/lib/moment-words';
import type { Text } from '@/lib/text';

type Due = Awaited<ReturnType<typeof listWorkDueBetween>>;

/** Work by the day it is due. A grid where there is room, and a plain list of days where there is not. */
export function WorkCalendar({
  t,
  organizationId,
  month,
  due,
  address,
  now,
}: {
  t: Text;
  organizationId: string;
  month: CalendarMonth;
  due: Due;
  address: WorkListAddress;
  now: Date;
}) {
  const base = `/o/${organizationId}`;
  const today = now.toISOString().slice(0, 10);
  const byDay = new Map<string, Due['items']>();
  for (const work of due.items) {
    const key = work.dueAt.toISOString().slice(0, 10);
    byDay.set(key, [...(byDay.get(key) ?? []), work]);
  }
  const title = monthText(new Date(`${month.key}-01T00:00:00.000Z`), t.language);
  return (
    <section className="py-4" aria-labelledby="calendar-heading">
      <div className="spread">
        <h2 id="calendar-heading">{title}</h2>
        <nav className="row" aria-label={t('Change month')}>
          <Link href={workListHref(base, address, { month: month.previous })}>
            {t('Previous month')}
          </Link>
          <Link href={workListHref(base, address, { month: undefined })}>{t('This month')}</Link>
          <Link href={workListHref(base, address, { month: month.next })}>{t('Next month')}</Link>
        </nav>
      </div>
      <p className="muted">{t('Work with no due date is not shown here. It is in the list.')}</p>
      {due.isCut && (
        <p className="notice" role="status">
          {t(
            'This month holds more than can be shown at once. Narrow it with a filter to see everything.',
          )}
        </p>
      )}
      {due.items.length === 0 ? (
        <Empty title={t('Nothing due in these weeks')}>
          {t('Give a piece of work a due date and it appears on that day.')}
        </Empty>
      ) : (
        <>
          <div
            className="mt-3 hidden grid-cols-7 text-sm text-muted-foreground md:grid"
            aria-hidden="true"
          >
            {weekColumns(t.language).map((day) => (
              <span key={day} className="px-2 py-1">
                {day}
              </span>
            ))}
          </div>
          <ol className="grid list-none grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border p-0 md:grid-cols-7">
            {month.weeks.flat().map((day) => {
              const items = byDay.get(day.key) ?? [];
              return (
                <li
                  key={day.key}
                  // An empty day holds its place in the grid, and is left out of the narrow list.
                  className={`min-w-0 bg-card p-2 md:min-h-28 ${items.length === 0 ? 'hidden md:block' : ''} ${day.inMonth ? '' : 'text-muted-foreground'}`}
                >
                  <p className="m-0 text-sm">
                    <time
                      dateTime={day.key}
                      aria-current={day.key === today ? 'date' : undefined}
                      className={day.key === today ? 'font-semibold underline' : undefined}
                    >
                      <span className="md:hidden">{longDayText(day.date, t.language)}</span>
                      <span className="hidden md:inline" aria-hidden="true">
                        {day.date.getUTCDate()}
                      </span>
                      <span className="visually-hidden max-md:hidden">
                        {longDayText(day.date, t.language)}
                      </span>
                    </time>
                  </p>
                  {items.length > 0 && (
                    <ul className="mt-1 flex flex-col gap-1" role="list">
                      {items.map((work) => (
                        <li key={work.id} className="text-sm wrap-anywhere">
                          <Link href={`${base}/work/${work.id}`}>{work.title}</Link>{' '}
                          <small>{t(WORK_STATUS_LABEL[work.status as WorkState])}</small>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}
