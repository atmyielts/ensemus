'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ListSearch } from '@/components/list-search';

/**
 * Everybody who has asked an assistant something, beside what is open (ADR-084). On a phone the two take turns: the
 * list, and then the person who was picked from it.
 */
export function ActivityPeople({
  base,
  words,
  people,
  children,
}: {
  base: string;
  words: { title: string; about: string; find: string; nothing: string; back: string };
  people: readonly { id: string; name: string; note: string }[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const listed = pathname === base;
  const Title = listed ? 'h1' : 'p';
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
      <aside
        className={`min-w-0 content-start gap-4 lg:grid lg:border-e lg:border-border lg:pe-6 ${listed ? 'grid' : 'hidden'}`}
      >
        <div>
          <Title className="m-0 text-2xl font-medium">{words.title}</Title>
          <p className="muted mt-1 mb-0 text-sm">{words.about}</p>
        </div>
        <ListSearch
          className="m-0 grid list-none gap-1 p-0"
          label={words.find}
          nothing={words.nothing}
          rows={people.map((person) => {
            const href = `${base}/${person.id}`;
            const open = pathname === href || pathname.startsWith(`${href}/`);
            return {
              key: person.id,
              words: person.name,
              row: (
                <li key={person.id}>
                  <Link
                    href={href}
                    aria-current={open ? 'page' : undefined}
                    className="flex min-w-0 items-center gap-3 rounded-lg px-2.5 py-2 text-foreground no-underline hover:bg-muted aria-[current]:bg-secondary"
                  >
                    <span className="person-avatar" aria-hidden="true">
                      {Array.from(person.name.trim())[0]?.toUpperCase() ?? '?'}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium wrap-anywhere">{person.name}</span>
                      <small className="block">{person.note}</small>
                    </span>
                  </Link>
                </li>
              ),
            };
          })}
        />
      </aside>
      <div className={`min-w-0 lg:block ${listed ? 'hidden' : 'block'}`}>
        {!listed && (
          <p className="m-0 mb-2 lg:hidden">
            <Link href={base}>{words.back}</Link>
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
