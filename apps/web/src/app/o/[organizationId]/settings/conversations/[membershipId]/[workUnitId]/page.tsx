import { reviewConversation } from '@ensemus/application/assistant-conversations';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { Conversation } from '@/components/assistant/conversation';
import { ActionLink, BackLink, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Conversation');

export default async function ReviewedConversationPage({
  params,
}: {
  params: Promise<{ organizationId: string; membershipId: string; workUnitId: string }>;
}) {
  const t = await getText();
  const { organizationId, membershipId, workUnitId } = await params;
  const { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'agent.stop')) notFound();
  const base = `/o/${organizationId}`;
  const view = await orNotFound(
    reviewConversation(database, context, { membershipId, workUnitId }),
  );
  return (
    <>
      <BackLink href={`${base}/settings/conversations/${view.person.membershipId}`}>
        {view.person.name}
      </BackLink>
      <PageHead
        title={view.work.title}
        description={t('Opening this was recorded in the audit log.')}
        actions={
          <ActionLink href={`${base}/work/${view.work.id}`} variant="quiet">
            {t('Open the work')}
          </ActionLink>
        }
      />
      <Conversation
        t={t}
        organizationId={organizationId}
        database={database}
        context={context}
        view={view}
        assistantName={view.turns.at(-1)?.assistantName ?? t('Assistant')}
      />
    </>
  );
}
