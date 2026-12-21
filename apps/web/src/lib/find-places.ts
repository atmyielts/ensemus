// Finding a feature by the word somebody has for it (ADR-080): the menu, Administration and Automation, searched by
// name and by what each is for. Only places in this reader's own menu are here, and each page checks again.
import { visibleSettings, type NavigationIcon } from '../components/navigation-model';
import { automationAreas } from './automation-areas';
import type { HiddenArea } from './feature-off';
import { placesFor } from './page-places';
import type { Text } from './text';

export type FoundPlace = {
  href: string;
  label: string;
  description: string;
  icon: NavigationIcon;
};

const MOST = 6;
/** Uzbek is typed with several apostrophes and two alphabets, and nobody should have to know which one is ours. */
const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[ʻʼ‘’`´']/g, '')
    .replace(/ó/g, 'o')
    .replace(/ǵ/g, 'g')
    .replace(/ş/g, 'sh')
    .replace(/ç/g, 'ch')
    .replace(/ё/g, 'е');

export function findPlaces(
  t: Text,
  input: { base: string; role: string; hidden: ReadonlySet<HiddenArea> },
  query: string,
): FoundPlace[] {
  const words = plain(query)
    .split(/\s+/)
    .filter((word) => word.length > 1);
  if (words.length === 0) return [];
  const all = [
    ...placesFor(t, input).map(({ place, label, icon }) => ({
      href: `${input.base}/${place}`,
      english: '',
      label,
      description: '',
      icon,
    })),
    ...automationAreas(input.role).map((area) => ({
      href: `${input.base}/automation/${area.path}`,
      english: area.title,
      label: t(area.title),
      description: t(area.text),
      icon: area.icon,
    })),
    ...visibleSettings(input.role, input.hidden).map((item) => ({
      href: `${input.base}/${item.path}`,
      english: item.label,
      label: t(item.label),
      description: t(item.description),
      icon: item.icon,
    })),
  ];
  const seen = new Set<string>();
  return all
    .map((place) => {
      const name = plain(`${place.label} ${place.english}`);
      const about = plain(place.description);
      // Every word has to be there. One in the name counts for more than one in what it is for.
      const points = words.map((word) => (name.includes(word) ? 2 : about.includes(word) ? 1 : 0));
      return {
        place,
        score: points.some((n) => n === 0) ? 0 : points.reduce<number>((a, b) => a + b, 0),
      };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ place: { english: _, ...place } }) => place)
    .filter((place) => !seen.has(place.href) && seen.add(place.href))
    .slice(0, MOST);
}
