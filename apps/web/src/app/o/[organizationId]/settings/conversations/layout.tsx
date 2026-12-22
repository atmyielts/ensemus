import { listPeopleWithConversations } from '@ensemus/application/assistant-conversations';
import { can } from '@ensemus/domain/policy';
import type { ReactNode } from 'react';
import { ActivityPeople } from '@/components/activity-people';
import { formatDate } from '@/components/ui';
import { getText } from '@/server/language';
import { requireTenant } from '@/server/tenant';

/** Who talks to an assistant, on the left of whatever is open. With nobody there yet, the page says so alone. */
export default async function ActivityLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const people = can(context.role, 'agent.stop')
    ? await listPeopleWithConversations(database, context)
    : [];
  if (people.length === 0) return children;
  return (
    <ActivityPeople
      base={`/o/${organizationId}/settings/conversations`}
      words={{
        title: t('Activity'),
        about: t(
          'What people ask their assistants, and what comes of it. Each time you open one, it is recorded in the audit log.',
        ),
        find: t('Find a person'),
        nothing: t('Nobody here has that name.'),
        back: t('Back to everyone'),
      }}
      people={people.map((person) => ({
        id: person.membershipId,
        name: person.name,
        note: `${t.count(person.conversations, '1 conversation', '{count} conversations')} · ${formatDate(person.lastMessageAt, t.language)}`,
      }))}
    >
      {children}
    </ActivityPeople>
  );
}
