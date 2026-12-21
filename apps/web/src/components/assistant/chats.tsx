import type { Conversation } from '@ensemus/application/personal-assistant';
import { SquarePenIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ConversationRows } from '@/components/assistant/conversation-rows';
import type { Text } from '@/lib/text';

/**
 * A conversation, in one column as wide as an answer reads well in (ADR-083). The latest conversations are in the
 * menu; all of them are here, under this one, which is also where they are on a phone.
 */
export function Chats({
  t,
  base,
  conversations,
  current,
  below,
  children,
}: {
  t: Text;
  base: string;
  conversations: readonly Conversation[];
  current?: string | undefined;
  /** What stands above the list. */
  below?: ReactNode;
  children: ReactNode;
}) {
  const others = conversations.filter((each) => each.workUnitId !== current);
  return (
    <div className="mx-auto grid w-full max-w-[45rem] min-w-0 grid-cols-[minmax(0,1fr)] gap-y-10">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]">{children}</div>
      <div
        id="conversations"
        className="grid min-w-0 scroll-mt-20 grid-cols-[minmax(0,1fr)] content-start gap-6 pb-10"
      >
        {below}
        {(current !== undefined || others.length > 0) && (
          <section
            className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3"
            aria-labelledby="conversations-heading"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="conversations-heading" className="m-0">
                {current === undefined ? t('Conversations') : t('Other conversations')}
              </h2>
              {current !== undefined && (
                <Link className="button secondary" href={`${base}/assistant`}>
                  <SquarePenIcon className="size-4 shrink-0" aria-hidden="true" />
                  {t('New conversation')}
                </Link>
              )}
            </div>
            {others.length > 0 && (
              <ConversationRows
                t={t}
                href={(workUnitId) => `${base}/assistant/${workUnitId}`}
                conversations={others}
              />
            )}
          </section>
        )}
      </div>
    </div>
  );
}
