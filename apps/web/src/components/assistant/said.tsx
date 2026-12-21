import { SparklesIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// How a conversation looks, for the server's pages and for a message still on its way (ADR-082). A person's words
// are on their side in a bubble; the assistant's are beside its mark, as wide as an answer needs.

export const AssistantMark = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={cn(
      'grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary',
      className,
    )}
  >
    <SparklesIcon className="size-4" />
  </span>
);

export function PersonSaid({ who, children }: { who: ReactNode; children: ReactNode }) {
  return (
    <div className="grid justify-items-end gap-1">
      <small className="text-muted-foreground">{who}</small>
      <p className="m-0 max-w-[85%] rounded-2xl rounded-se-md bg-secondary px-4 py-2.5 whitespace-pre-wrap text-secondary-foreground wrap-anywhere">
        {children}
      </p>
    </div>
  );
}

export function AssistantSaid({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <AssistantMark />
      <div className="grid min-w-0 flex-1 gap-3 pt-1">{children}</div>
    </div>
  );
}

/** It is at work: the words for whoever cannot see the dots, and no movement for whoever asked for none. */
export function AtWork({ words }: { words: string }) {
  return (
    <p className="m-0 flex items-center gap-2 text-muted-foreground">
      <span className="flex gap-1" aria-hidden="true">
        {['', '[animation-delay:200ms]', '[animation-delay:400ms]'].map((delay) => (
          <span
            key={delay}
            className={cn('size-1.5 rounded-full bg-current motion-safe:animate-pulse', delay)}
          />
        ))}
      </span>
      {words}
    </p>
  );
}
