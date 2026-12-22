// ADR-077: a person's own Home and pages. The pure parts: what a block may be, what one change does to the
// list, what the standard Home holds, how a note is read, and which blocks an address shows.
import { pageBlocksSchema, storedBlocks } from '@ensemus/application/page-blocks';
import {
  bytesOfBlocks,
  changeBlocks,
  noteText,
  PAGE_LIMITS,
  readNote,
  STANDARD_HOME,
  tickTodo,
  type PageBlock,
} from '@ensemus/domain/pages';
import { describe, expect, it } from 'vitest';
import { placesFor } from '../../apps/web/src/lib/page-places';
import { blocksOnScreen, queueView } from '../../apps/web/src/lib/page-view';
import { ENGLISH } from '../../apps/web/src/lib/text';

const typeId = '10000000-0000-4000-8000-000000000001';
const note = (id: string, text = ''): PageBlock => ({ id, kind: 'note', text });
const ids = (blocks: readonly PageBlock[] | null) => blocks?.map((block) => block.id);

describe('what a page may hold', () => {
  it('takes every kind of block, and an ordinary note with the line ends a form sends', () => {
    const blocks = [
      ...STANDARD_HOME,
      { id: 'decisions', kind: 'decisions', hidden: true },
      { id: 'clients', kind: 'clients' },
      { id: 'start', kind: 'start' },
      { id: 'a', kind: 'shortcuts', places: ['work', 'studio/runs'] },
      { id: 'b', kind: 'records', typeId },
      { id: 'c', kind: 'note', text: 'One\r\nTwo\r\n' },
    ];
    const parsed = pageBlocksSchema.parse(blocks);
    expect(parsed).toHaveLength(blocks.length);
    expect(parsed.at(-1)).toEqual(note('c', 'One\nTwo'));
  });

  it.each([
    ['an unknown kind', [{ id: 'a', kind: 'html', text: '<b>' }]],
    ['a field nobody asked for', [{ id: 'a', kind: 'note', text: '', html: '<b>' }]],
    [
      'two of a kind that is one',
      [
        { id: 'work', kind: 'work' },
        { id: 'again', kind: 'work' },
      ],
    ],
    ['one ID twice', [note('a'), note('a')]],
    ['an address for a shortcut', [{ id: 'a', kind: 'shortcuts', places: ['//evil.example'] }]],
    ['a way out of the organization', [{ id: 'a', kind: 'shortcuts', places: ['../../account'] }]],
    ['the same shortcut twice', [{ id: 'a', kind: 'shortcuts', places: ['work', 'work'] }]],
    ['a record type that is not an ID', [{ id: 'a', kind: 'records', typeId: 'suppliers' }]],
    ['text PostgreSQL cannot hold', [note('a', 'x\u0000y')]],
    ['a note too long', [note('a', 'x'.repeat(PAGE_LIMITS.noteLength + 1))]],
    ['too many blocks', Array.from({ length: 41 }, (_, index) => note(`n${index}`))],
    ['something that is not a list', { id: 'a' }],
  ])('refuses %s', (_, blocks) => {
    expect(pageBlocksSchema.safeParse(blocks).success).toBe(false);
  });

  it('refuses more than 64 KB in all, counting bytes and not letters', () => {
    const full = Array.from({ length: 5 }, (_, index) => note(`n${index}`, 'ш'.repeat(8_000)));
    expect(bytesOfBlocks(full)).toBeGreaterThan(PAGE_LIMITS.bytes);
    expect(pageBlocksSchema.safeParse(full).success).toBe(false);
    expect(pageBlocksSchema.safeParse(full.slice(0, 4)).success).toBe(true);
  });

  it('shows the rest of a stored page when one block is not one it knows', () => {
    expect(storedBlocks([note('a'), { id: 'b', kind: 'later' }, 7])).toEqual([note('a')]);
    expect(storedBlocks(null)).toEqual([]);
  });
});

describe('one change to the list', () => {
  const three = [note('a'), note('b'), note('c')];
  it('moves, removes, hides and shows by ID, and leaves the list it was given alone', () => {
    expect(ids(changeBlocks(three, { do: 'up', id: 'c' }))).toEqual(['a', 'c', 'b']);
    expect(ids(changeBlocks(three, { do: 'down', id: 'a' }))).toEqual(['b', 'a', 'c']);
    expect(ids(changeBlocks(three, { do: 'remove', id: 'b' }))).toEqual(['a', 'c']);
    const hidden = changeBlocks(three, { do: 'hide', id: 'b' })!;
    expect(hidden[1]).toEqual({ ...note('b'), hidden: true });
    expect(changeBlocks(hidden, { do: 'show', id: 'b' })).toEqual(three);
    expect(ids(three)).toEqual(['a', 'b', 'c']);
  });
  it('refuses what cannot be: past either end, not there, twice, or one too many', () => {
    expect(changeBlocks(three, { do: 'up', id: 'a' })).toBeNull();
    expect(changeBlocks(three, { do: 'down', id: 'c' })).toBeNull();
    expect(changeBlocks(three, { do: 'hide', id: 'z' })).toBeNull();
    expect(changeBlocks(three, { do: 'add', block: note('a') })).toBeNull();
    expect(changeBlocks(three, { do: 'places', id: 'a', places: ['work'] })).toBeNull();
    const full = Array.from({ length: PAGE_LIMITS.blocks }, (_, index) => note(`n${index}`));
    expect(changeBlocks(full, { do: 'add', block: note('more') })).toBeNull();
  });
});

describe('Home before anyone changes it', () => {
  it('holds what Home has always shown, in that order, and passes its own rules', () => {
    expect(STANDARD_HOME.map((block) => block.kind)).toEqual([
      'assistant',
      'work',
      'news',
      'pulse',
    ]);
    expect(pageBlocksSchema.safeParse(STANDARD_HOME).success).toBe(true);
    expect(blocksOnScreen(STANDARD_HOME, {}, true)).toEqual(STANDARD_HOME);
  });
  it('keeps what is new to the first view, and gives a preview the page to itself', () => {
    expect(ids(blocksOnScreen(STANDARD_HOME, { view: 'attention' }, true))).toEqual([
      'work',
      'assistant',
    ]);
    // A page somebody made keeps its own order.
    expect(ids(blocksOnScreen(STANDARD_HOME, { view: 'attention' }, false))).toEqual([
      'assistant',
      'work',
    ]);
    expect(ids(blocksOnScreen(STANDARD_HOME, { selected: typeId }, true))).toEqual(['work']);
    expect(queueView({ view: 'anything' })).toBe('assigned');
  });
  it('gives the queue to an address that asks for it, on Home only', () => {
    const own = [note('a'), { id: 'work', kind: 'work', hidden: true } as const];
    expect(ids(blocksOnScreen(own, {}, true))).toEqual(['a']);
    expect(ids(blocksOnScreen(own, { view: 'reviews' }, true))).toEqual(['work', 'a']);
    expect(ids(blocksOnScreen(own, { view: 'reviews' }, false))).toEqual(['a']);
  });
});

describe('a note', () => {
  it('reads headings, lists and to-dos, and shows everything else as typed', () => {
    expect(
      readNote(
        '# Plan\n## Today\nCall <b>Ana</b>\nthen Bo\n\n- one\n* two\n1. first\n[ ] send\n- [x] done',
      ),
    ).toEqual([
      { is: 'heading', level: 1, text: 'Plan' },
      { is: 'heading', level: 2, text: 'Today' },
      { is: 'paragraph', lines: ['Call <b>Ana</b>', 'then Bo'] },
      { is: 'list', ordered: false, items: ['one', 'two'] },
      { is: 'list', ordered: true, items: ['first'] },
      {
        is: 'todos',
        items: [
          { line: 8, done: false, text: 'send' },
          { line: 9, done: true, text: 'done' },
        ],
      },
    ]);
    expect(readNote('')).toEqual([]);
    expect(readNote('#tag and -5')).toEqual([{ is: 'paragraph', lines: ['#tag and -5'] }]);
  });
  it('ticks one line and only while it says what was pressed', () => {
    const text = 'List\n- [ ] send\n[x] call';
    expect(tickTodo(text, 1, 'send', true)).toBe('List\n- [x] send\n[x] call');
    expect(tickTodo(text, 2, 'call', false)).toBe('List\n- [ ] send\n[ ] call');
    expect(tickTodo(text, 2, 'call', true)).toBe(text);
    expect(tickTodo(text, 1, 'something else', true)).toBeNull();
    expect(tickTodo(text, 0, 'List', true)).toBeNull();
    expect(tickTodo(text, 99, 'send', true)).toBeNull();
  });
  it('is the same note whichever line ends a browser sends', () => {
    expect(noteText('a\r\nb\r\n\r\n')).toBe('a\nb');
  });
});

describe('where a shortcut may lead', () => {
  const places = (role: string) =>
    placesFor(ENGLISH, { base: '/o/x', role, hidden: new Set() }).map(({ place }) => place);
  it('offers only places of this organization that the reader’s own menu has', () => {
    expect(places('member')).toEqual(expect.arrayContaining(['work', 'work/new', 'pages']));
    expect(places('member')).not.toContain('settings');
    expect(places('owner')).toContain('settings');
    for (const place of places('owner'))
      expect(
        pageBlocksSchema.safeParse([{ id: 'a', kind: 'shortcuts', places: [place] }]).success,
        place,
      ).toBe(true);
    expect(new Set(places('owner')).size).toBe(places('owner').length);
  });
});
