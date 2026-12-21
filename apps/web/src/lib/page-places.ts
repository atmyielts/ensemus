// Where a shortcut on a person's page may lead (ADR-077): the places in this reader's own menu and nowhere else.
// A page keeps only a place's path, so a shared page shows each reader the ones they can open.
import { workspaceNavigation, type NavigationIcon } from '../components/navigation-model';
import type { HiddenArea } from './feature-off';
import type { Text } from './text';

export type Place = { place: string; label: string; icon: NavigationIcon };

export function placesFor(
  t: Text,
  input: { base: string; role: string; hidden: ReadonlySet<HiddenArea> },
): Place[] {
  const start = `${input.base}/`;
  const found = new Map<string, Place>([
    ['work/new', { place: 'work/new', label: t('New work'), icon: 'work' }],
  ]);
  const menu = workspaceNavigation({ ...input, unread: 0, pending: 0 });
  for (const item of menu.flatMap((group) =>
    group.items.flatMap((each) => [each, ...(each.children ?? [])]),
  )) {
    // A part of a page is a place in the menu, and not one to keep a shortcut to.
    if (!item.href.startsWith(start) || item.href.includes('#')) continue;
    const place = item.href.slice(start.length);
    if (!found.has(place)) found.set(place, { place, label: t(item.label), icon: item.icon });
  }
  return [...found.values()];
}
