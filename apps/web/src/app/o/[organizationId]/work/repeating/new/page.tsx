import { randomUUID } from 'node:crypto';
import { listProjects } from '@ensemus/application';
import { listRunnableAgents } from '@ensemus/application/ai-run-control';
import { can } from '@ensemus/domain/policy';
import { ClientWords } from '@/components/client-words';
import { BackLink, PageHead } from '@/components/ui';
import { WEEKDAY_NAMES } from '@/lib/schedule-words';
import { ScheduleForm } from '@/components/work/schedule-form';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('New repeating work');

export default async function NewRepeatingWorkPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const [projects, assistants] = await Promise.all([
    listProjects(database, context),
    can(context.role, 'agent.run') ? listRunnableAgents(database, context) : [],
  ]);
  return (
    <>
      <BackLink href={`/o/${organizationId}/work/repeating`}>{t('Repeating work')}</BackLink>
      <PageHead
        title={t('New repeating work')}
        description={t(
          'Ensemus creates this work for you each time, with you as its owner. What you save here cannot be edited later. To change it later, copy it: the new one takes the old one’s place.',
        )}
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
        />
      </ClientWords>
    </>
  );
}
