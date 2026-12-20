// One navigation model for the sidebar, mobile menu, page context and Administration index. Only
// working destinations belong here. Visibility helps discovery; every destination authorizes again.
import { can, isRole } from '@ensemus/domain/policy';
import { canProduct } from '@ensemus/domain/product-policy';
import type { HiddenArea } from '../lib/feature-off';
import { ENGLISH, type Text } from '../lib/text';
import { SETTINGS_DESTINATIONS } from './settings-destinations';

export type NavigationIcon =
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
  excludes?: string[];
  children?: NavItem[];
};
export type NavGroup = { label: string; items: NavItem[] };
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
export function isNavigationCurrent(item: NavItem, pathname: string) {
  if (item.excludes?.some((path) => matchesPath(pathname, path))) return false;
  if (item.exact && pathname === item.href) return true;
  return (
    (!item.exact && matchesPath(pathname, item.href)) ||
    (item.matches?.some((path) => matchesPath(pathname, path)) ?? false)
  );
}

export function navigationCurrentState(item: NavItem, pathname: string) {
  if (!isNavigationCurrent(item, pathname)) return undefined;
  return pathname === item.href ? 'page' : 'location';
}

export function workspaceNavigation(input: {
  base: string;
  role: string;
  unread: number;
  pending: number;
  /** Areas that are off on this server. Their pages still answer, and say why. */
  hidden?: ReadonlySet<HiddenArea>;
}): NavGroup[] {
  const { base, role, hidden = NOTHING_HIDDEN } = input;
  const groups: NavGroup[] = [
    {
      label: 'Workspace',
      items: [
        {
          href: base,
          label: 'Home',
          exact: true,
          icon: 'home',
          ...(isRole(role)
            ? {
                matches: [`${base}/pulse`],
                children: [
                  { href: base, label: 'Overview', icon: 'home' as const, exact: true },
                  { href: `${base}/pulse`, label: 'Company Pulse', icon: 'usage' as const },
                ],
              }
            : {}),
        },
        {
          href: `${base}/work`,
          label: 'Work',
          icon: 'work',
          matches: [`${base}/compose`, `${base}/studio/runs`],
          children: [
            { href: `${base}/work`, label: 'All work', icon: 'work' },
            { href: `${base}/compose`, label: 'Outcome drafts', icon: 'arrow' },
            { href: `${base}/studio/runs`, label: 'Workflow runs', icon: 'arrow' },
          ],
        },
        {
          href: `${base}/approvals`,
          label: 'Approvals',
          icon: 'approvals',
          count: input.pending,
          matches: [`${base}/external-actions`],
          children: [
            { href: `${base}/approvals`, label: 'Review requests', icon: 'approvals' },
            { href: `${base}/external-actions`, label: 'External actions', icon: 'arrow' },
          ],
        },
        { href: `${base}/meetings`, label: 'Meetings', icon: 'people' },
        { href: `${base}/people`, label: 'People and teams', icon: 'people' },
        {
          href: `${base}/clients`,
          label: 'Clients and projects',
          icon: 'clients',
          matches: [`${base}/projects`],
          ...(can(role, 'client_onboarding.start')
            ? {
                matches: [`${base}/projects`, `${base}/onboarding`],
                children: [
                  {
                    href: `${base}/clients`,
                    label: 'Clients and projects',
                    icon: 'clients',
                    matches: [`${base}/projects`],
                  },
                  { href: `${base}/onboarding`, label: 'Client onboarding', icon: 'arrow' },
                ],
              }
            : {}),
        },
        { href: `${base}/inbox`, label: 'Inbox', icon: 'inbox', count: input.unread },
      ],
    },
  ];
  if (isRole(role))
    groups[0]!.items.splice(
      3,
      0,
      // Apart from Assistants, which is everyone's runs: this is the one that is yours (ADR-079).
      { href: `${base}/assistant`, label: 'My assistant', icon: 'assistants' },
      {
        href: `${base}/knowledge`,
        label: 'Knowledge',
        icon: 'knowledge',
        matches: [`${base}/search`],
      },
      { href: `${base}/pages`, label: 'Pages', icon: 'knowledge' },
      { href: `${base}/objects`, label: 'Custom records', icon: 'records' },
      { href: `${base}/records`, label: 'Source records', icon: 'records' },
      { href: `${base}/assistants`, label: 'Assistants', icon: 'assistants' },
      ...(hidden.has('skills')
        ? []
        : [{ href: `${base}/skills`, label: 'Skill catalog', icon: 'models' as const }]),
    );
  if (can(role, 'agent.publish') || can(role, 'agent.run'))
    groups.push({
      label: 'Build',
      items: [
        {
          href: `${base}/studio`,
          label: 'Automation Studio',
          icon: 'studio',
          excludes: [`${base}/studio/runs`],
          matches: [
            `${base}/settings/agents`,
            ...(canProduct(role, 'pack.manage') ? [`${base}/packs`] : []),
          ],
          ...(canProduct(role, 'pack.manage')
            ? {
                children: [
                  {
                    href: `${base}/studio`,
                    label: 'Overview',
                    icon: 'studio' as const,
                    exact: true,
                  },
                  {
                    href: `${base}/studio/agents`,
                    label: 'Assistant drafts',
                    icon: 'arrow' as const,
                  },
                  {
                    href: `${base}/studio/workflows`,
                    label: 'Workflow drafts',
                    icon: 'arrow' as const,
                  },
                  {
                    href: `${base}/studio/reviews`,
                    label: 'Publication reviews',
                    icon: 'approvals' as const,
                  },
                  {
                    href: `${base}/settings/agents`,
                    label: 'Assistant versions',
                    icon: 'arrow' as const,
                  },
                  { href: `${base}/packs`, label: 'Packs', icon: 'arrow' as const },
                ],
              }
            : {}),
        },
      ],
    });
  if (visibleSettings(role, hidden).length > 0)
    groups.push({
      label: 'Organization',
      items: [
        {
          href: `${base}/settings`,
          label: 'Administration',
          icon: 'settings',
          matches: [
            `${base}/connections`,
            `${base}/security`,
            `${base}/license`,
            `${base}/data`,
            `${base}/get-started`,
            `${base}/deployment`,
          ],
          excludes: [`${base}/settings/agents`, `${base}/settings/connections`],
        },
      ],
    });
  // Every member may connect their own mail and calendar (ADR-038 D5), so every member sees where.
  const account: NavItem[] =
    isRole(role) && !hidden.has('connections')
      ? [{ href: `${base}/settings/connections`, label: 'My connections', icon: 'connections' }]
      : [];
  if (can(role, 'support.use'))
    account.push({ href: `${base}/account`, label: 'Account and support', icon: 'usage' });
  if (isRole(role)) account.push({ href: '/help', label: 'Help', icon: 'arrow' });
  if (account.length > 0) groups.push({ label: 'Account', items: account });
  return groups;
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

export function currentNavigation(groups: readonly NavGroup[], pathname: string) {
  for (const group of groups)
    for (const item of group.items) {
      if (isNavigationCurrent(item, pathname)) return item;
    }
  return null;
}
