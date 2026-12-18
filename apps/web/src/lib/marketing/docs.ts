// How the docs hub presents the guides: a few to start with, and a line about each section. The guides
// themselves, and which of them this deployment offers, come from lib/guides. Relative imports, so a unit
// test can load this.
import type { GuideBlock, GuideInline } from '../../generated/guides';
import { headingsOf, hrefOf } from '../guides';

export type DocsSectionCopy = { blurb: string };

export const DOCS_SECTION_COPY: Readonly<Record<string, DocsSectionCopy>> = {
  start: { blurb: 'Set up your organization, invite people and find your way around.' },
  work: { blurb: 'Plan work, give it owners, and decide what goes ahead.' },
  connections: { blurb: 'Bring in the tools your company already uses.' },
  knowledge: { blurb: 'Find anything you are allowed to see.' },
  agents: { blurb: 'Build, run and review the assistants that help your team.' },
  admin: { blurb: 'Sign-in, language, support and accessibility.' },
};

/** The guides offered first, in this order, with a line of our own about each. */
export const DOCS_FEATURED: readonly { slug: string; line: string }[] = [
  { slug: 'getting-started', line: 'Create your organization and take your first steps.' },
  { slug: 'assistant-chat', line: 'Tell an assistant what you need, in your own words.' },
  { slug: 'approvals', line: 'Decide what goes ahead, with everything in front of you.' },
];

/** The featured guides that this deployment offers, each with its title, in the featured order. */
export function featuredGuides<T extends { slug: string; title: string }>(
  offered: readonly T[],
): { page: T; line: string }[] {
  return DOCS_FEATURED.flatMap(({ slug, line }) => {
    const page = offered.find((candidate) => candidate.slug === slug);
    return page ? [{ page, line }] : [];
  });
}

const STATUS_NOTE = /^not yet tested end to end/i;

/** Text of a run of inline parts, as a reader sees it. */
export function textOf(parts: readonly GuideInline[]) {
  return parts.map((part) => part.v).join('');
}

/**
 * A guide's blocks for the website: everything but the note that says how far the guide has been tested. The
 * note is recognized in the English, which a translation matches block for block, so it is left out in every
 * language.
 */
export function readerBlocks(
  blocks: readonly GuideBlock[],
  english: readonly GuideBlock[] = blocks,
): readonly GuideBlock[] {
  return blocks.filter((_, index) => {
    const source = english[index];
    return !(source?.b === 'quote' && STATUS_NOTE.test(textOf(source.inline).trim()));
  });
}

/** Where a guide's link goes on the website: another guide opens in this reader, a heading stays put. */
export function docsHrefOf(link: string) {
  const href = hrefOf(link);
  return href === '/help' || href.startsWith('/help/')
    ? `/docs${href.slice('/help'.length)}`
    : href;
}

/** The second-level headings, for "On this page". */
export function outlineOf(blocks: readonly GuideBlock[]): { id: string; text: string }[] {
  const headings = headingsOf(blocks);
  return blocks.flatMap((block, index) => {
    const heading = headings[index];
    return block.b === 'h' && heading?.level === 2 && heading.id
      ? [{ id: heading.id, text: textOf(block.inline) }]
      : [];
  });
}

/** The guides either side of this one, in reading order. */
export function neighboursOf<T extends { slug: string }>(ordered: readonly T[], slug: string) {
  const at = ordered.findIndex((page) => page.slug === slug);
  return {
    previous: at > 0 ? ordered[at - 1] : undefined,
    next: at >= 0 && at < ordered.length - 1 ? ordered[at + 1] : undefined,
  };
}
