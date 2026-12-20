import type { Conversation } from '@ensemus/application/personal-assistant';
import { Row } from '@/components/home/news';
import { formatDateTime } from '@/components/ui';
import type { Text } from '@/lib/text';

/** Conversations, one line each, with the one thing worth knowing about it. */
export function ConversationRows({
  t,
  href,
  conversations,
}: {
  t: Text;
  href: (workUnitId: string) => string;
  conversations: readonly Conversation[];
}) {
  return (
    <ul className="queue-list">
      {conversations.map((each) => (
        <Row
          key={each.workUnitId}
          href={href(each.workUnitId)}
          title={each.title}
          meta={
            <>
              {each.waiting === 'me' ? (
                <span className="badge attention">{t('Waiting for you')}</span>
              ) : each.waiting === 'someone' ? (
                <span className="badge">{t('Waiting for approval')}</span>
              ) : each.working ? (
                <span className="badge active">{t('Working on it')}</span>
              ) : null}
              <small>{formatDateTime(each.lastMessageAt, t.language)}</small>
            </>
          }
        />
      ))}
    </ul>
  );
}
