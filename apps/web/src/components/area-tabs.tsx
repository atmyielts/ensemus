'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useId, type ReactNode } from 'react';
import { areaTabs, currentTrail, type NavGroup } from './navigation-model';

const Areas = createContext<readonly NavGroup[]>([]);
/** The menu, for whatever on a page is drawn from it. */
export const NavigationAreas = ({
  groups,
  children,
}: {
  groups: readonly NavGroup[];
  children: ReactNode;
}) => <Areas.Provider value={groups}>{children}</Areas.Provider>;

/**
 * The pages of an area, under its title (ADR-084). They come from the menu, so the two cannot disagree. `here` names
 * the tab where one page has several. Its words are the menu's, already in the person's language.
 */
export function AreaTabs({ here }: { here?: string | undefined }) {
  const pathname = usePathname();
  const groups = useContext(Areas);
  const id = useId();
  const tabs = areaTabs(groups, pathname);
  if (tabs.length === 0) return null;
  return (
    <nav className="workbench-tabs mb-5 flex-wrap gap-y-0" aria-labelledby={id}>
      <span id={id} hidden>
        {currentTrail(groups, pathname)?.item.label}
      </span>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          className="workbench-tab"
          href={tab.href}
          aria-current={tab.href === (here ?? pathname) ? 'page' : undefined}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
