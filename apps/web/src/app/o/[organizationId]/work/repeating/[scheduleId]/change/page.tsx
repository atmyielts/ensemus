import { randomUUID } from 'node:crypto';
import { getWorkSchedule, listProjects } from '@ensemus/application';
import { listRunnableAgents } from '@ensemus/application/ai-run-control';
import { can } from '@ensemus/domain/policy';
import { notFound, redirect } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { BackLink, PageHead } from '@/components/ui';
import { ScheduleForm } from '@/components/work/schedule-form';
import { scheduleDraftOf, WEEKDAY_NAMES } from '@/lib/schedule-words';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Change repeating work');

export default async function ChangeRepeatingWorkPage({
  params,
}: {
  params: Promise<{ organizationId: string; scheduleId: string }>;
}) {
  const t = await getText();
  const { organizationId, scheduleId } = await params;
  const { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'work.create')) notFound();
  const { schedule } = await orNotFound(getWorkSchedule(database, context, scheduleId));
  const back = `/o/${organizationId}/work/repeating/${schedule.id}`;
  // One that ended has nothing left to take the place of.
  if (schedule.status === 'ended') redirect(back);
  const [projects, assistants] = await Promise.all([
    listProjects(database, context),
    can(context.role, 'agent.run') ? listRunnableAgents(database, context) : [],
  ]);
  return (
    <>
      <BackLink href={back}>{schedule.title}</BackLink>
      <PageHead
        title={t('Copy and change')}
        description={
          schedule.isMine
            ? t(
                'Change what you need and save. The new one starts and the old one ends in the same step. Work already created stays as it is.',
              )
            : t(
                'Change what you need and save. The new one starts and {name}’s ends in the same step. From then on it creates work for you, as you.',
                { name: schedule.personName },
              )
        }
      />
      <ClientWords t={t} areas={['repeating-work', 'new-work']}>
        <ScheduleForm
          organizationId={organizationId}
          projects={projects}
          assistants={assistants}
          zones={Intl.supportedValuesOf('timeZone')}
          weekdays={WEEKDAY_NAMES.map((day) => t(day))}
          today={new Date().toISOString().slice(0, 10)}
          requestKey={randomUUID()}
          copied={{ id: schedule.id, draft: scheduleDraftOf(schedule) }}
        />
      </ClientWords>
    </>
  );
}
