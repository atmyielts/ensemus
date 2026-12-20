// The landing's fan of colourful cards. Each one shows a small animated scene of something Ensemus does today;
// the scenes are illustrations of the product, not records of any real company.

export type ShowcaseId = 'ask' | 'own' | 'approve' | 'record' | 'meet';

export type Showcase = {
  id: ShowcaseId;
  title: string;
  line: string;
  /** The card's gradient, from top left to bottom right. */
  card: [string, string];
  /** A scene card's colours: deep, mid, bright, and a second hue that sets it off. */
  palette: [string, string, string, string];
};

export const SHOWCASE: readonly Showcase[] = [
  {
    id: 'ask',
    title: 'Ask',
    line: 'Tell an assistant what you need, in your own words',
    card: ['#1d1640', '#4b3aa8'],
    palette: ['#120b3a', '#4b3aa8', '#9d8cff', '#ff9ec7'],
  },
  {
    id: 'own',
    title: 'Own',
    line: 'Every piece of work has a named owner',
    card: ['#2e0d16', '#8c2f3f'],
    palette: ['#2a0614', '#a3214a', '#ff7d9c', '#ffb36b'],
  },
  {
    id: 'approve',
    title: 'Approve',
    line: 'Consequential actions wait for a person',
    card: ['#3a1f14', '#b47552'],
    palette: ['#2a1208', '#a8542c', '#ffb27d', '#ffd86b'],
  },
  {
    id: 'record',
    title: 'Record',
    line: 'Every run shows its steps and what it cost',
    card: ['#08281f', '#23735a'],
    palette: ['#03241a', '#0f7a55', '#4ef0b0', '#7cc7ff'],
  },
  {
    id: 'meet',
    title: 'Meet',
    line: 'Meeting notes become suggested work',
    card: ['#0c1433', '#2f4ea6'],
    palette: ['#071338', '#2342a8', '#7fb0ff', '#b58cff'],
  },
];

export function showcaseOf(id: ShowcaseId): Showcase {
  const found = SHOWCASE.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown showcase ${id}`);
  return found;
}
