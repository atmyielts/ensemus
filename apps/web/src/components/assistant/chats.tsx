import type { Conversation } from '@ensemus/application/personal-assistant';
import type { ReactNode } from 'react';
import { ConversationRows } from '@/components/assistant/conversation-rows';
import type { Text } from '@/lib/text';

/**
 * Where a conversation starts, in one column as wide as an answer reads well in (ADR-083, ADR-084). The latest
 * conversations are in the menu, and all of them are here, under the box.
 */
export function Chats({
  t,
  base,
  conversations,
  below,
  children,
}: {
  t: Text;
  base: string;
  conversations: readonly Conversation[];
  /** What stands above the list. */
  below?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[45rem] min-w-0 grid-cols-[minmax(0,1fr)] gap-y-10">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]">{children}</div>
      <div
        id="conversations"
        className="grid min-w-0 scroll-mt-20 grid-cols-[minmax(0,1fr)] content-start gap-6 pb-10"
      >
        {below}
        {conversations.length > 0 && (
          <section
            className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3"
            aria-labelledby="conversations-heading"
          >
            <h2 id="conversations-heading" className="m-0">
              {t('Conversations')}
            </h2>
            <ConversationRows
              t={t}
              href={(workUnitId) => `${base}/assistant/${workUnitId}`}
              conversations={conversations}
            />
          </section>
        )}
      </div>
    </div>
  );
}
