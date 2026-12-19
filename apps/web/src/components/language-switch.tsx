'use client';
// The language choice beside the theme button, on every page of the product. It is a small form inside a native
// panel, so it works without JavaScript, and it leaves the person on the page they are on.
import { CheckIcon, GlobeIcon } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { LANGUAGE_NAMES, LANGUAGES, type Language } from '@/lib/languages';
import { cn } from '@/lib/utils';
import { setSiteLanguageAction } from '@/server/site-language-actions';
import { buttonVariants } from './ui/button';

export function LanguageSwitch({
  current,
  label,
  className,
}: {
  current: Language;
  label: string;
  className?: string;
}) {
  const pathname = usePathname() ?? '/';
  const query = useSearchParams()?.toString();
  const here = query ? `${pathname}?${query}` : pathname;
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [here, current]);

  // Escape or a press anywhere else closes it, as any menu does. Without JavaScript its own button does.
  useEffect(() => {
    const away = (event: PointerEvent) => {
      const panel = menu.current;
      if (panel?.open && !panel.contains(event.target as Node)) panel.open = false;
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);

  return (
    <details
      ref={menu}
      className={cn('relative', className)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !menu.current?.open) return;
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      }}
      onBlur={(event) => {
        // Leaving it by keyboard closes it. A press on something that takes no focus is handled above.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
          event.currentTarget.open = false;
      }}
    >
      {/* Its name holds the letters it shows, so someone can ask for it by what they see. */}
      <summary
        aria-label={`${label}: ${current.toUpperCase()}, ${LANGUAGE_NAMES[current]}`}
        title={label}
        className={cn(
          buttonVariants({ variant: 'ghost' }),
          'theme-control h-8 gap-1 px-1.5 text-xs tracking-normal after:hidden hover:no-underline',
        )}
      >
        <GlobeIcon className="size-4!" aria-hidden="true" />
        <span className="[.workspace-tools_&]:max-[767px]:hidden">{current.toUpperCase()}</span>
      </summary>
      <form
        action={setSiteLanguageAction}
        className="absolute end-0 top-full z-50 mt-1 grid min-w-36 gap-0.5 rounded-lg bg-popover p-1 font-sans text-sm tracking-normal text-popover-foreground shadow-md ring-1 ring-foreground/10"
      >
        <input type="hidden" name="here" value={here} />
        {LANGUAGES.map((language) => (
          <button
            key={language}
            type="submit"
            name="language"
            value={language}
            lang={language}
            aria-current={language === current ? 'true' : undefined}
            className={cn(
              buttonVariants({ variant: 'ghost' }),
              'h-9 w-full justify-between px-2 font-normal max-[767px]:h-11',
              language === current && 'font-medium',
            )}
          >
            {LANGUAGE_NAMES[language]}
            {language === current && <CheckIcon className="size-4!" aria-hidden="true" />}
          </button>
        ))}
      </form>
    </details>
  );
}
