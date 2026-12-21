import type { Conversation } from '@ensemus/application/personal-assistant';
import { SquarePenIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { formatDateTime } from '@/components/ui';
import type { Text } from '@/lib/text';
import { cn } from '@/lib/utils';

const ROW =
  'grid min-h-11 content-center gap-0.5 rounded-lg px-3 py-2 text-foreground no-underline hover:bg-secondary';

/**
 * A conversation with the ones before it (ADR-082). There is one list. It stands beside the conversation where there
 * is room, and under it on a phone, where the way to it is at the top.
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
  /** What stands under the list. */
  below?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-x-8 gap-y-10 min-[1100px]:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="mx-auto grid w-full max-w-3xl min-w-0">{children}</div>
      <div
        id="conversations"
        className="grid min-w-0 scroll-mt-20 content-start gap-4 min-[1100px]:border-s min-[1100px]:border-border min-[1100px]:ps-4"
      >
        <nav aria-label={t('Conversations')} className="grid gap-1">
          <Link
            href={`${base}/assistant`}
            aria-current={current ? undefined : 'page'}
            className={cn(ROW, 'flex items-center gap-2 font-medium', !current && 'bg-secondary')}
          >
            <SquarePenIcon className="size-4 shrink-0" aria-hidden="true" />
            {t('New conversation')}
          </Link>
          {conversations.length > 0 && (
            <ul className="m-0 grid list-none gap-0.5 p-0 min-[1100px]:max-h-[60dvh] min-[1100px]:overflow-y-auto">
              {conversations.map((each) => (
                <li key={each.workUnitId} className="min-w-0">
                  <Link
                    href={`${base}/assistant/${each.workUnitId}`}
                    aria-current={each.workUnitId === current ? 'page' : undefined}
                    title={each.title}
                    className={cn(ROW, each.workUnitId === current && 'bg-secondary font-medium')}
                  >
                    <span className="truncate">{each.title}</span>
                    <small className="text-muted-foreground">
                      {each.waiting === 'me'
                        ? t('Waiting for you')
                        : each.waiting === 'someone'
                          ? t('Waiting for approval')
                          : each.working
                            ? t('Working on it')
                            : formatDateTime(each.lastMessageAt, t.language)}
                    </small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </nav>
        {below}
      </div>
    </div>
  );
}
