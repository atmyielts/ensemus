'use client';
// The header links, marked with the page being shown. On a phone they fold into a menu that works without
// JavaScript (a details element), and closes itself after a choice. The words arrive already translated.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { isCurrent, type NavLink } from '@/lib/marketing/site';

export function HeaderNav({ links, label }: { links: readonly NavLink[]; label: string }) {
  const pathname = usePathname() ?? '/';
  return (
    <nav className="mk-pill-nav" aria-label={label}>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isCurrent(link.href, pathname) ? 'page' : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export type MenuWords = { menu: string; home: string; signIn: string; getStarted: string };

export function MenuNav({
  links,
  words,
  signUpHref,
}: {
  links: readonly NavLink[];
  words: MenuWords;
  signUpHref: string;
}) {
  const pathname = usePathname() ?? '/';
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);
  return (
    <details className="mk-menu" ref={menu}>
      <summary aria-label={words.menu}>
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M3 6h14M3 10h14M3 14h14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </summary>
      <nav className="mk-menu-panel" aria-label={words.menu}>
        <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>
          {words.home}
        </Link>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isCurrent(link.href, pathname) ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
        <Link href="/sign-in">{words.signIn}</Link>
        <Link href={signUpHref}>{words.getStarted}</Link>
      </nav>
    </details>
  );
}
