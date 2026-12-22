// Finding a feature by the word somebody has for it (ADR-080): every place in this reader's own menu, searched by name
// and by what it is for. Each page checks again.
import { ENGLISH, type Text } from './text';
import { firstSteps, workspaceMap, type MapInput, type MapPage } from './workspace-map';

export type FoundPlace = MapPage;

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

const everyPlace = (t: Text, input: MapInput): FoundPlace[] => [
  ...workspaceMap(t, input)
    .flatMap(({ areas }) => areas.flatMap(({ pages, ...area }) => [area, ...pages]))
    // A part of the Administration page is found by the pages in it.
    .filter(({ href }) => !href.includes('#')),
  { href: `${input.base}/work/new`, label: t('New work'), description: '', icon: 'work' },
  // Said as doing it, for whoever types "invite" or "add".
  ...firstSteps(t, input).map(({ href, label, icon }) => ({ href, label, icon, description: '' })),
];

export function findPlaces(t: Text, input: MapInput, query: string): FoundPlace[] {
  const words = plain(query)
    .split(/\s+/)
    .filter((word) => word.length > 1);
  if (words.length === 0) return [];
  const english = new Map(
    everyPlace(ENGLISH, input)
      .reverse()
      .map(({ href, label }) => [href, label] as const),
  );
  const all = everyPlace(t, input).map((place) => ({
    ...place,
    english: english.get(place.href) ?? '',
  }));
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
