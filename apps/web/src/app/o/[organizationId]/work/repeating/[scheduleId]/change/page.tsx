import { randomUUID } from 'node:crypto';
import { getWorkSchedule, listProjects } from '@ensemus/application';
import { listRunnableAgents } from '@ensemus/application/ai-run-control';
import { can } from '@ensemus/domain/policy';
import { notFound, redirect } from 'next/navigation';
import { BackLink, PageHead } from '@/components/ui';
import { ScheduleForm } from '@/components/work/schedule-form';
import { scheduleDraftOf } from '@/lib/schedule-words';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Change repeating work | Ensemus' };

export default async function ChangeRepeatingWorkPage({
  params,
}: {
  params: Promise<{ organizationId: string; scheduleId: string }>;
}) {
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
        title="Copy and change"
        description={
          schedule.isMine
            ? 'Change what you need and save. The new one starts and the old one ends in the same step. Work already created stays as it is.'
            : `Change what you need and save. The new one starts and ${schedule.personName}’s ends in the same step. From then on it creates work for you, as you.`
        }
      />
      <ScheduleForm
        organizationId={organizationId}
        projects={projects}
        assistants={assistants}
        zones={Intl.supportedValuesOf('timeZone')}
        today={new Date().toISOString().slice(0, 10)}
        requestKey={randomUUID()}
        copied={{ id: schedule.id, draft: scheduleDraftOf(schedule) }}
      />
    </>
  );
}
