import { randomUUID } from 'node:crypto';
import { listProjects } from '@ensemus/application';
import { listRunnableAgents } from '@ensemus/application/ai-run-control';
import { can } from '@ensemus/domain/policy';
import { BackLink, PageHead } from '@/components/ui';
import { ScheduleForm } from '@/components/work/schedule-form';
import { requireTenant } from '@/server/tenant';

export const metadata = { title: 'New repeating work | Ensemus' };

export default async function NewRepeatingWorkPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const [projects, assistants] = await Promise.all([
    listProjects(database, context),
    can(context.role, 'agent.run') ? listRunnableAgents(database, context) : [],
  ]);
  return (
    <>
      <BackLink href={`/o/${organizationId}/work/repeating`}>Repeating work</BackLink>
      <PageHead
        title="New repeating work"
        description="Ensemus creates this work for you each time, with you as its owner. What you save here cannot be edited later. To change it later, copy it: the new one takes the old one’s place."
      />
      <ScheduleForm
        organizationId={organizationId}
        projects={projects}
        assistants={assistants}
        zones={Intl.supportedValuesOf('timeZone')}
        today={new Date().toISOString().slice(0, 10)}
        requestKey={randomUUID()}
      />
    </>
  );
}
