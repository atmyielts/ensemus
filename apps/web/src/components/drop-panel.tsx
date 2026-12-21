'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * A button with a panel under it. It is an ordinary `details`, so it opens without scripts; with them, a press
 * somewhere else or Escape closes it. On a small screen the panel is as wide as whatever holds the buttons.
 */
export function DropPanel({
  label,
  name,
  hideName = false,
  icon,
  chosen = false,
  open = false,
  className,
  children,
}: {
  label: string;
  /** Only one panel of a name is open at a time. */
  name: string;
  /** The icon alone is shown, and the name is for a screen reader and the tooltip. */
  hideName?: boolean;
  icon: ReactNode;
  /** Something is chosen in it, so it stands out. */
  chosen?: boolean;
  open?: boolean;
  /** For the panel: how wide it is, and which side it hangs from. */
  className?: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const away = (event: PointerEvent) => {
      if (panel.current?.open && !panel.current.contains(event.target as Node))
        panel.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !panel.current?.open) return;
      const inside = panel.current.contains(document.activeElement);
      panel.current.open = false;
      if (inside) panel.current.querySelector('summary')?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  return (
    <details ref={panel} name={name} open={open} className="min-w-0 lg:relative">
      <summary
        aria-label={hideName ? label : undefined}
        title={hideName ? label : undefined}
        className={cn(
          'min-h-9 max-w-full rounded-md border border-border bg-card px-3 text-sm font-normal no-underline hover:bg-muted hover:no-underline max-[767px]:min-h-11',
          chosen && 'border-primary/40 bg-primary/10',
          hideName && 'px-2.5 after:hidden',
        )}
      >
        {icon}
        {!hideName && <span className="min-w-0 truncate">{label}</span>}
      </summary>
      <div
        className={cn(
          'absolute start-0 top-full z-20 mt-1 w-full rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-md',
          className,
        )}
      >
        {children}
      </div>
    </details>
  );
}
