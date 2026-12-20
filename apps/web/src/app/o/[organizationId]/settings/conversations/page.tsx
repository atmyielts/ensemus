import { listPeopleWithConversations } from '@ensemus/application/assistant-conversations';
import { can } from '@ensemus/domain/policy';
import { Row } from '@/components/home/news';
import { BackLink, Empty, formatDateTime, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Assistant conversations');

export default async function ConversationsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const allowed = can(context.role, 'agent.stop');
  const people = allowed ? await listPeopleWithConversations(database, context) : [];
  return (
    <>
      <BackLink href={`${base}/settings`}>{t('Administration')}</BackLink>
      <PageHead
        title={t('Assistant conversations')}
        description={t(
          'What people ask their assistants, and what comes of it. Each time you open one, it is recorded in the audit log.',
        )}
      />
      {!allowed ? (
        <Empty>{t('Only owners and admins can see this.')}</Empty>
      ) : people.length === 0 ? (
        <Empty>{t('Nobody has asked an assistant anything yet.')}</Empty>
      ) : (
        <ul className="queue-list">
          {people.map((person) => (
            <Row
              key={person.membershipId}
              href={`${base}/settings/conversations/${person.membershipId}`}
              title={person.name}
              meta={
                <>
                  <small>
                    {t.count(person.conversations, '1 conversation', '{count} conversations')}
                  </small>
                  <small>{formatDateTime(person.lastMessageAt, t.language)}</small>
                </>
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}
