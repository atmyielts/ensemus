// Which blocks of a page are on screen for an address, and what a block is called. Pure, so it can be tested.
import type { BlockKind, PageBlock } from '@ensemus/domain/pages';
import { phrases } from './text';

export const BLOCK_NAME: Readonly<Record<Exclude<BlockKind, 'note'>, string>> = phrases({
  assistant: 'Ask your assistant',
  work: 'My work',
  news: 'Since you were last here',
  pulse: 'Across the company',
  decisions: 'Your decisions',
  shortcuts: 'Shortcuts',
  records: 'Custom records',
  clients: 'Recent clients',
  start: 'First steps',
});

export type QueueView = 'assigned' | 'attention' | 'reviews';
export type PageQuery = {
  view?: string | undefined;
  selected?: string | undefined;
};

export const queueView = (query: PageQuery): QueueView =>
  query.view === 'attention' || query.view === 'reviews' ? query.view : 'assigned';

/**
 * What is new belongs to the first view only, so the other two stay a plain list of what needs doing, and an
 * open preview has the page to itself. An address that asks for the queue gets it on Home, even from someone
 * who took it off.
 */
export function blocksOnScreen(
  blocks: readonly PageBlock[],
  query: PageQuery,
  isHome: boolean,
): readonly PageBlock[] {
  const shown = blocks.filter((block) => !block.hidden);
  const selected = query.selected !== undefined;
  if (!selected && queueView(query) === 'assigned') return shown;
  const queue = shown.find((block) => block.kind === 'work');
  if (!queue && !isHome) return shown;
  const work: PageBlock = queue ?? { id: 'work', kind: 'work' };
  if (selected) return [work];
  const rest = shown.filter((block) => block.kind !== 'news' && block.kind !== 'pulse');
  // On Home, whoever asked for the queue sees it first. A page somebody made keeps the order they gave it.
  return isHome ? [work, ...rest.filter((block) => block !== work)] : rest;
}
