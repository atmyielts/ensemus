import { listPeopleWithConversations } from '@ensemus/application/assistant-conversations';
import { can } from '@ensemus/domain/policy';
import { Empty, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Activity');

/** Nobody is picked yet. The list of people is the layout's, beside this. */
export default async function ActivityPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const allowed = can(context.role, 'agent.stop');
  if (allowed && (await listPeopleWithConversations(database, context)).length > 0)
    return (
      <p className="muted m-0 grid min-h-60 place-items-center text-center">
        {t('Choose a person to see what they asked.')}
      </p>
    );
  return (
    <>
      <PageHead title={t('Activity')} />
      <Empty>
        {allowed
          ? t('Nobody has asked an assistant anything yet.')
          : t('Only owners and admins can see this.')}
      </Empty>
    </>
  );
}
