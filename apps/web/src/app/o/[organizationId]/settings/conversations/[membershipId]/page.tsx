import { reviewConversationsOf } from '@ensemus/application/assistant-conversations';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { ConversationRows } from '@/components/assistant/conversation-rows';
import { Empty, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Activity');

export default async function PersonConversationsPage({
  params,
}: {
  params: Promise<{ organizationId: string; membershipId: string }>;
}) {
  const t = await getText();
  const { organizationId, membershipId } = await params;
  const { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'agent.stop')) notFound();
  const base = `/o/${organizationId}/settings/conversations`;
  const { name, conversations } = await orNotFound(
    reviewConversationsOf(database, context, membershipId),
  );
  return (
    <>
      <PageHead title={name} />
      {conversations.length === 0 ? (
        <Empty>{t('There is nothing here that you can read.')}</Empty>
      ) : (
        <ConversationRows
          t={t}
          href={(workUnitId) => `${base}/${membershipId}/${workUnitId}`}
          conversations={conversations}
        />
      )}
    </>
  );
}
