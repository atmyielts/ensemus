'use client';
// The language choice: English, Oʻzbekcha or Русский, each named in itself. A small form, so it works without
// JavaScript; the choice is remembered for the whole site and the product, and the visitor stays on this page.
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { closeOnEscape } from '@/lib/close-on-escape';
import { LANGUAGES, SITE_LANGUAGE_NAMES, type Language } from '@/lib/marketing/i18n';
import { setSiteLanguageAction } from '@/server/site-language-actions';

export function LanguageMenu({ current, label }: { current: Language; label: string }) {
  const pathname = usePathname() ?? '/';
  const menu = useRef<HTMLDetailsElement>(null);
  const returnTo = useRef<HTMLInputElement>(null);
  // Someone may have opened it before React took over, so it closes only once the page or the language changes.
  const shown = useRef(`${current} ${pathname}`);
  useEffect(() => {
    if (shown.current === `${current} ${pathname}`) return;
    shown.current = `${current} ${pathname}`;
    if (menu.current) menu.current.open = false;
  }, [pathname, current]);
  return (
    <details className="mk-lang" ref={menu} onKeyDown={closeOnEscape}>
      {/* Its name holds the letters it shows, so someone can ask for it by what they see. */}
      <summary
        aria-label={`${label}: ${current.toUpperCase()}, ${SITE_LANGUAGE_NAMES[current]}`}
        title={label}
      >
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M2.9 10h14.2M10 2.75c2 2.1 3 4.5 3 7.25s-1 5.15-3 7.25c-2-2.1-3-4.5-3-7.25s1-5.15 3-7.25Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span>{current.toUpperCase()}</span>
      </summary>
      <form
        className="mk-lang-panel"
        action={setSiteLanguageAction}
        onSubmit={() => {
          // Someone signing in to open an invitation is still on the way to it in another language.
          const going = new URLSearchParams(window.location.search).get('next');
          if (going && returnTo.current)
            returnTo.current.value = `${pathname}?next=${encodeURIComponent(going)}`;
        }}
      >
        <input type="hidden" name="next" defaultValue={pathname} key={pathname} ref={returnTo} />
        {LANGUAGES.map((language) => (
          <button
            key={language}
            type="submit"
            name="language"
            value={language}
            lang={language}
            aria-current={language === current ? 'true' : undefined}
          >
            {SITE_LANGUAGE_NAMES[language]}
          </button>
        ))}
      </form>
    </details>
  );
}
