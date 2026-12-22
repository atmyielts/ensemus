'use client';

import { EllipsisIcon, SquarePenIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SearchTrigger } from '@/components/workspace-search';
import { useText } from '@/components/words';
import { chatDays } from '@/lib/chat-days';
import { phrases } from '@/lib/text';

export type ChatLink = { id: string; title: string; at: string };

const DAYS = phrases({ Today: 'Today', Yesterday: 'Yesterday', Earlier: 'Earlier' });
/** One line, however long its title: the whole of it is in the tooltip and on its page. */
const CHAT =
  'block! min-w-0 flex-1 truncate text-muted-foreground aria-[current]:text-foreground max-[767px]:py-3!';
const never = () => () => {};

/** Starting a conversation and finding something: the first two things in the menu, wherever somebody is (ADR-084). */
export function MenuStart({ base }: { base: string }) {
  const t = useText('shell');
  return (
    <div className="flex shrink-0 items-center gap-1.5 min-[768px]:in-data-[sidebar-state=collapsed]:flex-col">
      <NewChat base={base} />
      <SearchTrigger
        base={base}
        className="size-9 shrink-0 border-border bg-card p-0 max-[767px]:hidden"
      >
        <span className="sr-only">{t('Search')}</span>
      </SearchTrigger>
    </div>
  );
}

function NewChat({ base }: { base: string }) {
  const t = useText('shell');
  const pathname = usePathname();
  const href = `${base}/assistant`;
  return (
    <Button
      asChild
      variant="outline"
      className="h-9 min-w-0 flex-1 justify-start gap-2 px-3 max-[767px]:h-11 min-[768px]:in-data-[sidebar-state=collapsed]:justify-center min-[768px]:in-data-[sidebar-state=collapsed]:px-0"
    >
      <Link href={href} title={t('New chat')} aria-current={pathname === href ? 'page' : undefined}>
        <SquarePenIcon aria-hidden="true" />
        <span className="min-w-0 truncate min-[768px]:in-data-[sidebar-state=collapsed]:sr-only">
          {t('New chat')}
        </span>
      </Link>
    </Button>
  );
}

/** What can be done with a conversation, beside it. It needs scripts, and all of it is on the conversation's own page. */
function ChatMenu({ base, chat }: { base: string; chat: ChatLink }) {
  const t = useText('shell');
  const [enhanced, setEnhanced] = useState(false);
  useEffect(() => setEnhanced(true), []);
  if (!enhanced) return null;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground max-[767px]:size-11 pointer-fine:opacity-0 pointer-fine:group-hover/chat:opacity-100 pointer-fine:focus-visible:opacity-100 pointer-fine:aria-expanded:opacity-100"
          aria-label={t('Options for {title}', { title: chat.title })}
        >
          <EllipsisIcon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-44">
        <DropdownMenuItem asChild>
          <Link href={`${base}/assistant/${chat.id}?rename=1#rename`}>{t('Rename')}</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`${base}/work/${chat.id}`}>{t('Open the work')}</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
      className="nav grid min-w-0 content-start gap-1! min-[768px]:in-data-[sidebar-state=collapsed]:hidden"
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
                <li key={chat.id} className="group/chat flex min-w-0 items-center">
                  <Link
                    className={CHAT}
                    href={href}
                    title={chat.title}
                    aria-current={pathname === href ? 'page' : undefined}
                  >
                    {chat.title}
                  </Link>
                  <ChatMenu base={base} chat={chat} />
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
