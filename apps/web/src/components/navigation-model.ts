// One navigation model for the sidebar, mobile menu, page context and Administration index. Only
// working destinations belong here. Visibility helps discovery; every destination authorizes again.
import { can, isRole } from '@ensemus/domain/policy';
import { canProduct } from '@ensemus/domain/product-policy';
import type { HiddenArea } from '../lib/feature-off';
import { ENGLISH, type Text } from '../lib/text';
import { accountDestinations } from '../lib/account-destinations';
import { automationAreas, type AutomationHome } from '../lib/automation-areas';
import { SETTINGS_DESTINATIONS, SETTINGS_GROUPS } from './settings-destinations';

export type NavigationIcon =
  | 'all'
  | 'home'
  | 'work'
  | 'approvals'
  | 'knowledge'
  | 'records'
  | 'people'
  | 'clients'
  | 'inbox'
  | 'studio'
  | 'assistants'
  | 'search'
  | 'settings'
  | 'connections'
  | 'models'
  | 'usage'
  | 'safety'
  | 'arrow';
export type NavItem = {
  href: string;
  label: string;
  icon: NavigationIcon;
  count?: number;
  exact?: boolean;
  matches?: string[];
  children?: NavItem[];
  /** What stands under the title of the area's own pages, where that is not simply the pages inside it. */
  tabs?: NavItem[];
  /** Reached another way, so the menu does not list it. Search, the header and the tabs still know it. */
  quiet?: boolean;
  /** Somebody's own name for something, which is never translated. */
  named?: boolean;
};
/** `tables` has a page of all of them behind its heading, and `more` is folded until it is needed. */
export type NavGroup = {
  key: 'daily' | 'tables' | 'company' | 'more';
  label: string;
  items: NavItem[];
};
const NOTHING_HIDDEN: ReadonlySet<HiddenArea> = new Set();

export const visibleSettings = (role: string, hidden = NOTHING_HIDDEN) =>
  SETTINGS_DESTINATIONS.filter(
    (item) =>
      !(item.area && hidden.has(item.area)) &&
      (item.any.some((capability) => can(role, capability)) ||
        item.productAny?.some((capability) => canProduct(role, capability))),
  );

const matchesPath = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
export function isNavigationCurrent(
  item: Pick<NavItem, 'href' | 'exact' | 'matches'>,
  pathname: string,
) {
  return (
    (item.exact ? pathname === item.href : matchesPath(pathname, item.href)) ||
    (item.matches?.some((path) => matchesPath(pathname, path)) ?? false)
  );
}

/** Where a page sits: its area, and the page of that area it belongs to. */
export type NavTrail = { item: NavItem; child?: NavItem };

/** How closely an entry names this address. The longest address wins, so every page has exactly one place. */
const closeness = (item: NavItem, pathname: string) =>
  [...(item.exact ? [] : [item.href]), ...(item.matches ?? [])]
    .filter((path) => matchesPath(pathname, path))
    .reduce((most, path) => Math.max(most, path.length), pathname === item.href ? Infinity : 0);

export function currentTrail(groups: readonly NavGroup[], pathname: string): NavTrail | null {
  let best: { trail: NavTrail; near: number } | null = null;
  for (const item of groups.flatMap((group) => group.items)) {
    // The area first, so a page of it that is just as close is the one named.
    for (const trail of [{ item }, ...(item.children ?? []).map((child) => ({ item, child }))]) {
      const near = closeness('child' in trail ? trail.child : trail.item, pathname);
      const isCloser =
        !best || near > best.near || (near === best.near && best.trail.item === item);
      if (near > 0 && isCloser) best = { trail, near };
    }
  }
  return best?.trail ?? null;
}

export const currentNavigation = (groups: readonly NavGroup[], pathname: string) =>
  currentTrail(groups, pathname)?.item ?? null;

/** The tabs of the area a page belongs to, when it is one of them. A page deeper inside has a way back instead. */
export function areaTabs(groups: readonly NavGroup[], pathname: string): NavItem[] {
  const area = currentTrail(groups, pathname)?.item;
  if (!area) return [];
  const { children = [] } = area;
  const tabs =
    area.tabs ?? (children.some(({ href }) => href === area.href) ? children : [area, ...children]);
  const isOne = tabs.some(({ href }) => href.split(/[?#]/)[0] === pathname);
  return isOne && tabs.length > 1 ? tabs : [];
}

/**
 * Everything in Ensemus (ADR-084): what people do every day, the company's tables, the company itself, and the rest
 * under More. An area's own pages are tabs under its title, so the menu stays one short list. A page has one place
 * here, whatever part of the product it was built in. Search, the header's path, the tabs, the shortcuts on a
 * person's page and "What you can do" all read this, so they cannot disagree.
 */
export function workspaceNavigation(input: {
  base: string;
  role: string;
  unread: number;
  pending: number;
  /** Areas that are off on this server. Their pages still answer, and say why. */
  hidden?: ReadonlySet<HiddenArea>;
  /** The company's own tables, which this person may open. */
  tables?: readonly { id: string; name: string }[];
}): NavGroup[] {
  const { base, role, hidden = NOTHING_HIDDEN } = input;
  const member = isRole(role);
  const page = (path: string, label: string, icon: NavigationIcon, matches: string[] = []) => ({
    href: `${base}/${path}`,
    label,
    icon,
    ...(matches.length > 0 ? { matches: matches.map((each) => `${base}/${each}`) } : {}),
  });
  /** The features of an area that work by themselves or save typing, which one list describes. */
  const features = (home: AutomationHome) =>
    member
      ? automationAreas(role)
          .filter((area) => area.home === home)
          .map((area) => page(`automation/${area.path}`, area.title, area.icon))
      : [];
  const only = (allowed: boolean, ...items: NavItem[]) => (allowed ? items : []);
  /** An area with nothing in it but itself is simply a page. */
  const area = (item: NavItem, children: NavItem[]): NavItem =>
    children.some((child) => child.href !== item.href) ? { ...item, children } : item;
  const builds = can(role, 'agent.publish') || can(role, 'agent.run');
  const packs = canProduct(role, 'pack.manage');

  const insideWork = [
    page('work/repeating', 'Repeating work', 'work'),
    page('compose', 'Work drafts', 'arrow'),
    page('studio/runs', 'Workflow runs', 'arrow'),
  ];
  const daily: NavItem[] = [
    // Everyone's own (ADR-079). "New chat" at the top of the menu opens it.
    ...only(member, { ...page('assistant', 'My assistant', 'assistants'), quiet: true }),
    {
      ...area(page('work', 'Work', 'work'), insideWork),
      tabs: [
        page('work', 'For me', 'work'),
        page('work?view=given', 'From me', 'work'),
        insideWork[0]!,
        page('work?view=list', 'All work', 'work'),
        ...insideWork.slice(1),
      ],
    },
    {
      ...area(page('approvals', 'Approvals', 'approvals'), [
        page('external-actions', 'External actions', 'arrow'),
        ...features('approvals'),
      ]),
      count: input.pending,
    },
    {
      ...area(page('inbox', 'Inbox', 'inbox'), [
        ...features('inbox'),
        ...only(
          member,
          page('notifications', 'Email notifications', 'inbox'),
          page('notifications/alerts', 'Telegram and phone alerts', 'inbox'),
        ),
      ]),
      count: input.unread,
    },
  ];
  const tables: NavItem[] = only(
    member,
    // The heading of the group is the way to it.
    {
      ...area(page('objects', 'Tables', 'records'), [
        page('records', 'Records from other tools', 'records'),
      ]),
      quiet: true,
    },
    ...(input.tables ?? []).map(({ id, name }) => ({
      ...page(`objects/types/${id}`, name, 'records'),
      named: true,
    })),
  );

  const insideKnowledge = [
    page('knowledge/facts', 'Company facts', 'knowledge'),
    page('knowledge/ask', 'Ask company knowledge', 'search'),
    page('knowledge/answers', 'My answers', 'knowledge'),
    page('knowledge/search', 'Find a passage', 'search'),
    page('knowledge/graph', 'Related records', 'records'),
    page('pages', 'Pages', 'knowledge'),
  ];
  const administration = visibleSettings(role, hidden);
  const company: NavItem[] = [
    {
      ...page('people', 'People and teams', 'people'),
      tabs: [
        page('people', 'People', 'people'),
        page('people?show=teams', 'Teams', 'people'),
        ...only(
          can(role, 'member.invite'),
          page('people?show=invitations', 'Invitations', 'people'),
        ),
      ],
    },
    ...only(
      member,
      area(page('assistants', 'Assistants', 'assistants'), [
        // Under its own name, because the page is about their work and the area is about all of them.
        page('assistants', 'Assistant work', 'assistants'),
        ...only(
          builds,
          ...only(packs, page('studio/agents', 'Assistant drafts', 'arrow')),
          page('settings/agents', 'Assistant versions', 'arrow'),
        ),
        ...features('assistants'),
        ...only(
          !hidden.has('skills'),
          page('skills', 'Skill catalog', 'models', ['marketplace', 'sandbox']),
        ),
      ]),
      {
        ...area(page('knowledge', 'Knowledge', 'knowledge', ['search']), insideKnowledge),
        tabs: [page('knowledge', 'Documents', 'knowledge'), ...insideKnowledge],
      },
    ),
    // Whoever may stop an assistant may read what was said to it, and every opening is recorded (ADR-079 D5).
    ...only(can(role, 'agent.stop'), page('settings/conversations', 'Activity', 'usage')),
    ...only(
      administration.length > 0,
      area(
        page('settings', 'Administration', 'settings'),
        // The parts of one page. Each also names the place of the pages listed in it.
        SETTINGS_GROUPS.flatMap(({ key, title }) => {
          const inside = administration.filter((item) => item.group === key);
          return inside.length > 0
            ? [
                {
                  ...page(`settings#settings-${key}`, title, inside[0]!.icon),
                  // These have their own place in the menu, and are linked from here too.
                  matches: [
                    ...inside
                      .map((item) => item.path)
                      .filter((path) => path !== 'people' && path !== 'settings/conversations'),
                    ...(key === 'tools' ? ['collaboration'] : []),
                  ].map((path) => `${base}/${path}`),
                },
              ]
            : [];
        }),
      ),
    ),
  ];
  const more: NavItem[] = [
    area(
      { href: base, label: 'Home', icon: 'home', exact: true },
      only(member, page('pulse', 'Company Pulse', 'usage')),
    ),
    ...only(member, page('what-you-can-do', 'What you can do', 'all')),
    area(page('clients', 'Clients and projects', 'clients', ['projects']), [
      ...only(
        can(role, 'client_onboarding.start'),
        page('onboarding', 'Client onboarding', 'arrow'),
      ),
      ...features('clients'),
    ]),
    page('meetings', 'Meetings', 'people'),
    ...only(
      member,
      area(page('automation', 'Automation', 'studio'), [
        ...features('automation'),
        ...only(builds, page('studio', 'Automation Studio', 'studio')),
        ...only(
          builds && packs,
          page('studio/workflows', 'Workflow drafts', 'arrow'),
          page('studio/reviews', 'Publication reviews', 'approvals'),
          page('packs', 'Packs', 'arrow'),
        ),
      ]),
    ),
    // Every member may connect their own mail and calendar (ADR-038 D5), so every member sees where.
    ...only(
      member && !hidden.has('connections'),
      page('settings/connections', 'My connections', 'connections'),
    ),
    ...only(
      can(role, 'support.use'),
      area(
        page('account', 'Account and support', 'usage'),
        accountDestinations(base.slice('/o/'.length), role).map(({ description: _, ...item }) => ({
          ...item,
          ...(item.href.endsWith('/billing')
            ? { matches: [`${base}/account/invoices`, `${base}/account/credits`] }
            : {}),
        })),
      ),
    ),
    ...only(member, { href: '/help', label: 'Help', icon: 'arrow' }),
  ];
  return [
    { key: 'daily' as const, label: 'Every day', items: daily },
    ...(tables.length > 0 ? [{ key: 'tables' as const, label: 'Tables', items: tables }] : []),
    { key: 'company', label: 'Your company', items: company },
    { key: 'more', label: 'More', items: more },
  ];
}

/**
 * The destination the navigation's one live region names: the latest one on its way, until that one
 * arrives. A link that settles never clears another link that is still on its way.
 */
export function pendingDestination(current: string | null, label: string, pending: boolean) {
  if (pending) return label;
  return current === label ? null : current;
}

export const pendingDestinationText = (label: string | null, t: Text = ENGLISH) =>
  label ? t('Loading {label}', { label }) : '';
