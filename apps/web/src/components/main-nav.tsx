'use client';
import { WorkspaceSearch } from '@/components/workspace-search';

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
import type { ChatLink } from '@/components/chat-list';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { ChevronRightIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from 'react';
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
  child = false,
}: {
  item: NavItem;
  current: 'page' | 'location' | undefined;
  child?: boolean;
}) {
  const t = useText('shell');
  const { hydrated, open, isMobile } = useSidebar();
  const live = useLiveCount(item.icon, item.count);
  // A child link repeats its parent's place, and has never carried the number twice.
  const count = child ? item.count : live;
  return (
    <SidebarMenuButton
      asChild
      isActive={Boolean(current)}
      className="h-auto min-h-8 w-full min-w-0 flex-1 whitespace-normal font-normal"
    >
      <Link
        href={item.href}
        className={child ? 'nav-child-link' : 'nav-link'}
        title={hydrated && !open && !isMobile && !child ? item.label : undefined}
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
        {!child && <NavigationIcon name={item.icon} />}
        <span className="nav-label">{item.label}</span>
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

/**
 * One area and, when it is open, its pages (ADR-081). The area somebody is in is open by itself, so this works
 * without scripts; with them, any other can be opened to see what is inside without leaving the page.
 */
function NavigationArea({ item, trail, pathname }: NavigationAreaProps) {
  const t = useText('shell');
  const { hydrated, open, isMobile } = useSidebar();
  const id = useId();
  const isHere = trail?.item === item;
  const [chosen, setChosen] = useState<boolean | null>(null);
  const isOpen = chosen ?? isHere;
  const children = item.children ?? [];
  // The narrow sidebar has icons only, so there the area itself stands for its first page.
  const listsItself =
    isOpen && (open || isMobile) && children.some(({ href }) => href === item.href);
  const at = (href: string) => (pathname === href ? 'page' : 'location');
  return (
    <SidebarMenuItem>
      <div className="flex items-center">
        <NavigationLink
          item={item}
          current={!isHere ? undefined : listsItself ? 'location' : at(item.href)}
        />
        {children.length > 0 && hydrated && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 text-muted-foreground max-[767px]:size-11 min-[768px]:in-data-[sidebar-state=collapsed]:hidden"
            aria-expanded={isOpen}
            aria-controls={id}
            aria-label={t('Pages in {label}', { label: item.label })}
            onClick={() => setChosen(!isOpen)}
          >
            <ChevronRightIcon
              aria-hidden="true"
              className={`transition-transform duration-150 ease-out motion-reduce:transition-none ${isOpen ? 'rotate-90' : ''}`}
            />
          </Button>
        )}
      </div>
      {children.length > 0 && (
        <ul className="nav-children" id={id} hidden={!isOpen}>
          {children.map((child) => (
            <li key={child.href}>
              <NavigationLink
                item={child}
                current={trail?.child === child ? at(child.href) : undefined}
                child
              />
            </li>
          ))}
        </ul>
      )}
    </SidebarMenuItem>
  );
}
type NavigationAreaProps = { item: NavItem; trail: NavTrail | null; pathname: string };

export function MainNav({
  groups,
  label = 'Main',
  children,
}: {
  groups: NavGroup[];
  label?: string;
  /** What stands after what somebody uses every day. */
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const trail = currentTrail(groups, pathname);
  return (
    <nav className="nav" aria-label={label}>
      {groups.map((group, index) => (
        <Fragment key={group.label}>
          <SidebarGroup className="nav-group p-0">
            <SidebarGroupLabel className="nav-group-label h-6 px-3">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className="nav-items">
              {group.items.map((item) => (
                <NavigationArea key={item.href} item={item} trail={trail} pathname={pathname} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
          {index === 0 && children}
        </Fragment>
      ))}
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
  const shortcuts = ['home', 'work', 'approvals', 'inbox'] as const;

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

/** Position and workspace tools share the same header across desktop and mobile. */
export function WorkspaceContext({
  groups,
  organizationName,
  base,
  chats,
}: {
  groups: NavGroup[];
  organizationName: string;
  base: string;
  /** The latest conversations, which search can open directly. */
  chats: readonly ChatLink[];
}) {
  const t = useText('shell');
  const pathname = usePathname();
  const trail = currentTrail(groups, pathname);
  const current = trail?.item;
  // The page of the area, unless that is the area's own first page.
  const inside = trail?.child?.href === current?.href ? undefined : trail?.child;
  const { open, hydrated } = useSidebar();
  return (
    <header className="workspace-context" aria-label={t('Workspace header')}>
      {hydrated && (
        <SidebarTrigger
          className="-ms-1.5 hidden shrink-0 text-muted-foreground min-[768px]:inline-flex"
          aria-controls="workspace-sidebar"
          aria-expanded={open}
          aria-label={open ? t('Collapse sidebar') : t('Expand sidebar')}
          title={open ? t('Collapse sidebar') : t('Expand sidebar')}
        />
      )}
      <Link className="mobile-workspace-home" href={base}>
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
        <WorkspaceSearch base={base} groups={groups} chats={chats} />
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
