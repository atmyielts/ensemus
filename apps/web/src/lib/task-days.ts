// Tasks under when they are due, the most pressing first (ADR-083). Due dates are whole UTC days, as everywhere.
import { startOfUtcDay } from '@ensemus/domain/work-unit';

export type TaskDay = 'overdue' | 'today' | 'later' | 'none';

export function taskDays<Each extends { dueAt: Date | null }>(
  tasks: readonly Each[],
  now: Date,
): { day: TaskDay; tasks: Each[] }[] {
  const today = startOfUtcDay(now).getTime();
  const tomorrow = today + 86_400_000;
  const dayOf = ({ dueAt }: Each): TaskDay => {
    if (!dueAt) return 'none';
    const due = dueAt.getTime();
    return due < today ? 'overdue' : due < tomorrow ? 'today' : 'later';
  };
  return (['overdue', 'today', 'later', 'none'] as const)
    .map((day) => ({ day, tasks: tasks.filter((task) => dayOf(task) === day) }))
    .filter((group) => group.tasks.length > 0);
}
