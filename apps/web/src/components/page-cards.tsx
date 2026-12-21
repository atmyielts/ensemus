import Link from 'next/link';
import type { MapPage } from '@/lib/workspace-map';
import { NavigationIcon } from './navigation-icon';

/** What an area holds, as cards: what each is and what it is for, and the whole card opens it (ADR-084). */
export function PageCards({ id, title, pages }: { id: string; title: string; pages: MapPage[] }) {
  if (pages.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul className="m-0 grid min-w-0 list-none grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3 p-0">
        {pages.map((page) => (
          <li key={page.href} className="min-w-0">
            <Link
              href={page.href}
              className="grid h-full min-w-0 content-start gap-3 rounded-xl border border-border bg-card p-5 text-foreground no-underline hover:border-primary/40 hover:shadow-md"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                >
                  <NavigationIcon name={page.icon} />
                </span>
                <strong className="min-w-0 font-medium wrap-anywhere">{page.label}</strong>
              </span>
              <span className="text-sm wrap-anywhere text-muted-foreground">
                {page.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
