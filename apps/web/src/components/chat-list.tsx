'use client';

import { SquarePenIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { useText } from '@/components/words';
import { chatDays } from '@/lib/chat-days';
import { phrases } from '@/lib/text';

export type ChatLink = { id: string; title: string; at: string };

const DAYS = phrases({ Today: 'Today', Yesterday: 'Yesterday', Earlier: 'Earlier' });
/** One line, however long its title: the whole of it is in the tooltip and on its page. */
const CHAT = 'block! truncate text-muted-foreground max-[767px]:py-3!';
const never = () => () => {};

/** Starting a conversation is the first thing in the menu, wherever somebody is (ADR-083). */
export function NewChat({ base }: { base: string }) {
  const t = useText('shell');
  return (
    <Button
      asChild
      variant="outline"
      className="h-9 w-full shrink-0 justify-start gap-2 px-3 max-[767px]:h-11 min-[768px]:in-data-[sidebar-state=collapsed]:justify-center min-[768px]:in-data-[sidebar-state=collapsed]:px-0"
    >
      <Link href={`${base}/assistant`} title={t('New conversation')}>
        <SquarePenIcon aria-hidden="true" />
        <span className="min-w-0 truncate min-[768px]:in-data-[sidebar-state=collapsed]:sr-only">
          {t('New conversation')}
        </span>
      </Link>
    </Button>
  );
}

/** The latest conversations, by day. The rest are one press away, on the page of all of them. */
export function ChatList({
  base,
  chats,
  now,
  more,
}: {
  base: string;
  chats: readonly ChatLink[];
  now: string;
  more: boolean;
}) {
  const t = useText('shell');
  const id = useId();
  const pathname = usePathname();
  // The server cannot know the reader's day, so it starts from UTC and the browser puts it right.
  const offset = useSyncExternalStore(
    never,
    () => -new Date().getTimezoneOffset(),
    () => 0,
  );
  if (chats.length === 0) return null;
  return (
    <section
      className="grid min-w-0 gap-1 min-[768px]:in-data-[sidebar-state=collapsed]:hidden"
      aria-label={t('Conversations')}
    >
      {chatDays(chats, now, offset).map(({ day, chats: ofDay }) => (
        <div key={day}>
          <span className="nav-group-label" id={`${id}${day}`}>
            {t(DAYS[day])}
          </span>
          <ul className="nav-items" aria-labelledby={`${id}${day}`}>
            {ofDay.map((chat) => {
              const href = `${base}/assistant/${chat.id}`;
              return (
                <li key={chat.id} className="min-w-0">
                  <Link
                    className={CHAT}
                    href={href}
                    title={chat.title}
                    aria-current={pathname === href ? 'page' : undefined}
                  >
                    {chat.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {more && (
        <Link className={CHAT} href={`${base}/assistant#conversations`}>
          {t('All conversations')}
        </Link>
      )}
    </section>
  );
}
