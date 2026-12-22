// The pages and conversations whose names hold what somebody typed (ADR-083). It looks only at what the menu already
// shows this person, so it can offer nothing they could not open. Everything else is found by the search page.
import type { NavGroup } from '@/components/navigation-model';

export type Place = { href: string; label: string; within?: string };

/** Letters people type for the ones in the words: no accents, and the apostrophes of the older Uzbek spelling. */
const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[ʻʼ’‘'`]/g, '')
    .replace(/ş/g, 'sh')
    .replace(/ç/g, 'ch')
    .normalize('NFD')
    .replace(/\p{M}/gu, '');

export function jumpTo(
  typed: string,
  groups: readonly NavGroup[],
  chats: readonly { id: string; title: string }[],
  base: string,
  limit = 7,
): Place[] {
  const words = plain(typed).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const places: Place[] = groups.flatMap((group) =>
    group.items.flatMap((item) => [
      { href: item.href, label: item.label, within: group.label },
      ...[...(item.children ?? []), ...(item.tabs ?? [])].map(({ href, label }) => ({
        href,
        label,
        within: item.label,
      })),
    ]),
  );
  for (const { id, title } of chats) places.push({ href: `${base}/assistant/${id}`, label: title });
  const seen = new Set<string>();
  return places
    .map((place) => ({ place, name: plain(place.label) }))
    .filter(({ place, name }) => {
      if (seen.has(place.href) || !words.every((word) => name.includes(word))) return false;
      seen.add(place.href);
      return true;
    })
    .sort((a, b) => Number(b.name.startsWith(words[0]!)) - Number(a.name.startsWith(words[0]!)))
    .slice(0, limit)
    .map(({ place }) => place);
}
