'use client';
import { SearchTrigger } from '@/components/workspace-search';

import Link, { useLinkStatus } from 'next/link';
import {
  SidebarTrigger,
  useSidebar,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { EllipsisIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  currentTrail,
  pendingDestination,
  pendingDestinationText,
  type NavGroup,
  type NavItem,
  type NavTrail,
} from './navigation-model';
import { useLiveCount } from './live-workspace';
import { NavigationIcon } from './navigation-icon';
import { BrandMark } from './brand-identity';
import { useText } from '@/components/words';

type Announce = (label: string, pending: boolean) => void;
const NavigationPending = createContext<Announce | null>(null);

/**
 * The navigation's one polite live region, shared by the desktop and mobile menus. It stays in the page
 * while empty, outside either menu, so a screen reader is listening before anything is announced and
 * still hears it after the mobile menu closes. A status region in every link would make each page hold a
 * dozen empty ones, and a person hear nothing that says which page is coming.
 */
export function NavigationPendingRegion({ children }: { children: ReactNode }) {
  const t = useText('shell');
  const [loading, setLoading] = useState<string | null>(null);
  const announce = useCallback<Announce>((label, pending) => {
    setLoading((current) => pendingDestination(current, label, pending));
  }, []);
  return (
    <NavigationPending.Provider value={announce}>
      {children}
      <span className="visually-hidden" role="status" data-navigation-status="">
        {pendingDestinationText(loading, t)}
      </span>
    </NavigationPending.Provider>
  );
}

/** Shows the page is on its way, for the routes that cannot have a loading page. See error notes. */
function Pending({ label, showLabel = true }: { label: string; showLabel?: boolean }) {
  const t = useText('shell');
  const { pending } = useLinkStatus();
  const announce = useContext(NavigationPending);
  useEffect(() => {
    if (!announce) return;
    announce(label, pending);
    return () => announce(label, false);
  }, [announce, label, pending]);
  // Seen beside the link only. The region above says it, so the link's own name never changes.
  return (
    <span className={showLabel ? 'pending' : 'visually-hidden'} aria-hidden="true">
      {pending ? t('Loading') : ''}
    </span>
  );
}

function NavigationLink({
  item,
  current,
}: {
  item: NavItem;
  current: 'page' | 'location' | undefined;
}) {
  const t = useText('shell');
  const { hydrated, open, isMobile } = useSidebar();
  const count = useLiveCount(item.icon, item.count);
  return (
    <SidebarMenuButton
      asChild
      isActive={Boolean(current)}
      className="h-auto min-h-8 w-full min-w-0 flex-1 font-normal"
    >
      <Link
        href={item.href}
        className="nav-link"
        title={item.named || (hydrated && !open && !isMobile) ? item.label : undefined}
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          // Native details already works without scripts. Closing it on an ordinary client navigation
          // keeps the destination in view, rather than leaving a tall mobile menu above the new page.
          const menu = event.currentTarget.closest('details.mobile-navigation');
          if (menu) {
            menu.removeAttribute('open');
            menu.querySelector('summary')?.focus();
          }
        }}
        aria-current={current}
      >
        <NavigationIcon name={item.icon} />
        <span className={item.named ? 'nav-label truncate' : 'nav-label'}>{item.label}</span>
        {count ? (
          <span className="count" aria-label={t('{count} waiting', { count })}>
            {count}
          </span>
        ) : null}
        <Pending label={item.label} />
      </Link>
    </SidebarMenuButton>
  );
}

/** The rows of one group. */
function NavigationItems({ items, trail, pathname }: NavigationItemsProps) {
  return (
    <SidebarMenu className="nav-items">
      {items
        .filter(({ quiet }) => !quiet)
        .map((item) => (
          <SidebarMenuItem key={item.href}>
            <NavigationLink
              item={item}
              current={
                trail?.item !== item ? undefined : pathname === item.href ? 'page' : 'location'
              }
            />
          </SidebarMenuItem>
        ))}
    </SidebarMenu>
  );
}
type NavigationItemsProps = {
  items: readonly NavItem[];
  trail: NavTrail | null;
  pathname: string;
};

const HEADING = 'nav-group-label h-6 px-3';

/**
 * One short list (ADR-084): what somebody does every day, the company's tables, the company, and the rest folded
 * under More. The pages of an area are tabs under its title. More is open by itself on a page that is in it, and it
 * is the browser's own disclosure, so it works without scripts.
 */
export function MainNav({ groups, label = 'Main' }: { groups: NavGroup[]; label?: string }) {
  const pathname = usePathname();
  const trail = currentTrail(groups, pathname);
  return (
    <nav className="nav" aria-label={label}>
      {groups.map((group) => {
        const rows = <NavigationItems items={group.items} trail={trail} pathname={pathname} />;
        if (group.key === 'more')
          return (
            <details
              key={group.key}
              className="nav-group border-0 p-0"
              open={trail ? group.items.includes(trail.item) : false}
            >
              <summary className="nav-group-label flex min-h-8 items-center gap-1 rounded-md px-3 hover:bg-secondary max-[767px]:min-h-11 min-[768px]:in-data-[sidebar-state=collapsed]:justify-center min-[768px]:in-data-[sidebar-state=collapsed]:px-0">
                <EllipsisIcon
                  aria-hidden="true"
                  className="hidden min-[768px]:in-data-[sidebar-state=collapsed]:block"
                />
                <span className="min-[768px]:in-data-[sidebar-state=collapsed]:sr-only">
                  {group.label}
                </span>
              </summary>
              {rows}
            </details>
          );
        const all = group.key === 'tables' ? group.items[0] : undefined;
        return (
          <SidebarGroup key={group.key} className="nav-group p-0">
            {all ? (
              <Link
                href={all.href}
                className={`${HEADING} flex items-center no-underline hover:text-foreground max-[767px]:min-h-11 min-[768px]:in-data-[sidebar-state=collapsed]:hidden`}
                aria-current={
                  trail?.item !== all ? undefined : pathname === all.href ? 'page' : 'location'
                }
              >
                {group.label}
                <Pending label={group.label} />
              </Link>
            ) : (
              <SidebarGroupLabel className={group.key === 'daily' ? 'sr-only' : HEADING}>
                {group.label}
              </SidebarGroupLabel>
            )}
            {rows}
          </SidebarGroup>
        );
      })}
    </nav>
  );
}

/** One shortcut, with the same live count as the full navigation. */
function MobileShortcut({
  item,
  current,
}: {
  item: NavItem;
  current: 'page' | 'location' | undefined;
}) {
  const t = useText('shell');
  const count = useLiveCount(item.icon, item.count);
  return (
    <Button
      asChild
      variant="ghost"
      className="mobile-destination text-[11px] text-muted-foreground"
    >
      <Link href={item.href} aria-current={current}>
        <span className="mobile-destination-icon">
          <NavigationIcon name={item.icon} />
          {count ? (
            <span className="mobile-destination-count" aria-hidden="true">
              {count > 99 ? '99+' : count}
            </span>
          ) : null}
        </span>
        <span>{item.label}</span>
        {count ? <span className="visually-hidden">{t('{count} waiting', { count })}</span> : null}
        <Pending label={item.label} showLabel={false} />
      </Link>
    </Button>
  );
}

/** Shortcuts use the same destinations and active state as the full navigation. */
export function MobileWorkspaceNavigation({
  groups,
  children,
}: {
  groups: NavGroup[];
  children: ReactNode;
}) {
  const t = useText('shell');
  const pathname = usePathname();
  const items = groups.flatMap((group) => group.items);
  const here = currentTrail(groups, pathname)?.item;
  const shortcuts = ['assistants', 'work', 'approvals', 'inbox'] as const;

  return (
    <div className="mobile-tabbar">
      <nav className="mobile-shortcuts" aria-label={t('Workspace shortcuts')}>
        {shortcuts.map((icon) => {
          const item = items.find((entry) => entry.icon === icon);
          if (!item) return null;
          const current = item !== here ? undefined : pathname === item.href ? 'page' : 'location';
          return <MobileShortcut key={item.href} item={item} current={current} />;
        })}
      </nav>
      {children}
    </div>
  );
}

/** Beside the company's name, as the menu it folds. Only with scripts, which is all it could work with. */
export function SidebarToggle() {
  const t = useText('shell');
  const { open, hydrated } = useSidebar();
  if (!hydrated) return null;
  const label = open ? t('Collapse sidebar') : t('Expand sidebar');
  return (
    <SidebarTrigger
      className="shrink-0 text-muted-foreground"
      aria-controls="workspace-sidebar"
      aria-expanded={open}
      aria-label={label}
      title={label}
    />
  );
}

/** Position and workspace tools share the same header across desktop and mobile. */
export function WorkspaceContext({
  groups,
  organizationName,
  base,
  start,
}: {
  groups: NavGroup[];
  organizationName: string;
  base: string;
  /** Where the company's name leads on a phone, which is where everybody starts. */
  start: string;
}) {
  const t = useText('shell');
  const pathname = usePathname();
  const trail = currentTrail(groups, pathname);
  const current = trail?.item;
  // The page of the area, unless that is the area's own first page.
  const inside = trail?.child?.href === current?.href ? undefined : trail?.child;
  return (
    <header className="workspace-context" aria-label={t('Workspace header')}>
      <Link className="mobile-workspace-home" href={start}>
        <BrandMark />
        <span className="workspace-name" title={organizationName}>
          {organizationName}
        </span>
      </Link>
      <div className="workspace-location">
        <Link className="workspace-name" href={base} title={organizationName}>
          {organizationName}
        </Link>
        <span aria-hidden="true">/</span>
        {current && pathname !== current.href ? (
          <Link href={current.href}>{current.label}</Link>
        ) : (
          <span>{current?.label ?? t('Workspace')}</span>
        )}
        {inside && (
          <>
            <span aria-hidden="true">/</span>
            {pathname === inside.href ? (
              <span>{inside.label}</span>
            ) : (
              <Link href={inside.href}>{inside.label}</Link>
            )}
          </>
        )}
      </div>
      <div className="workspace-tools">
        <SearchTrigger base={base} className="min-[768px]:hidden" />
        <LanguageSwitch current={t.language} label={t('Language')} />
        <ThemeToggle
          {...(t.language !== 'en' && {
            toLight: t('Switch to light theme'),
            toDark: t('Switch to dark theme'),
          })}
        />
      </div>
    </header>
  );
}
