// A person's own pages (ADR-077). Pure: a page is an ordered list of blocks, and this is what a block is, what
// Home holds before anyone changes it, what one change does to the list, and how a note is read. What a block
// shows is read elsewhere, by the services that decide what the reader may see.

export const BLOCK_KINDS = [
  'assistant',
  'work',
  'news',
  'pulse',
  'decisions',
  'shortcuts',
  'note',
  'records',
  'clients',
  'start',
] as const;
export type BlockKind = (typeof BLOCK_KINDS)[number];

/** These say one thing each, so a page holds at most one of each. Their kind is their ID. */
export const SINGLE_KINDS = [
  'assistant',
  'work',
  'news',
  'pulse',
  'decisions',
  'clients',
  'start',
] as const;
export type SingleKind = (typeof SINGLE_KINDS)[number];
export const isSingle = (kind: string): kind is SingleKind =>
  (SINGLE_KINDS as readonly string[]).includes(kind);

export const PAGE_LIMITS = {
  blocks: 40,
  bytes: 64 * 1024,
  noteLength: 8_000,
  places: 12,
  titleLength: 120,
  pagesPerPerson: 50,
} as const;

type Common = { id: string; hidden?: true | undefined };
export type SingleBlock = Common & { kind: SingleKind };
export type NoteBlock = Common & { kind: 'note'; text: string };
export type ShortcutsBlock = Common & { kind: 'shortcuts'; places: string[] };
export type RecordsBlock = Common & { kind: 'records'; typeId: string };
export type PageBlock = SingleBlock | NoteBlock | ShortcutsBlock | RecordsBlock;

/** Home before anyone changes it: exactly the sections, in exactly the order, it has always had. */
export const STANDARD_HOME: readonly PageBlock[] = (
  ['assistant', 'work', 'news', 'pulse'] as const
).map((kind) => ({ id: kind, kind }));

/**
 * At least as many bytes as PostgreSQL's own text of the same jsonb: both put a space after a colon, and this
 * puts a new line and a space where PostgreSQL puts one space.
 */
export const bytesOfBlocks = (blocks: readonly PageBlock[]) =>
  new TextEncoder().encode(JSON.stringify(blocks, null, 1)).length;

export type PageChange =
  | { do: 'add'; block: PageBlock }
  | { do: 'remove' | 'up' | 'down' | 'hide' | 'show'; id: string }
  | { do: 'places'; id: string; places: string[] };

/** The list after one change, or null when the change names something that is not there or cannot be. */
export function changeBlocks(
  blocks: readonly PageBlock[],
  change: PageChange,
): readonly PageBlock[] | null {
  if (change.do === 'add') {
    const taken = blocks.some((block) => block.id === change.block.id);
    return taken || blocks.length >= PAGE_LIMITS.blocks ? null : [...blocks, change.block];
  }
  const at = blocks.findIndex((block) => block.id === change.id);
  const block = blocks[at];
  if (!block) return null;
  const replaced = (next: PageBlock) => blocks.map((each) => (each === block ? next : each));
  switch (change.do) {
    case 'remove':
      return blocks.filter((each) => each !== block);
    case 'up':
    case 'down': {
      const to = change.do === 'up' ? at - 1 : at + 1;
      const other = blocks[to];
      if (!other) return null;
      return blocks.map((each, index) => (index === at ? other : index === to ? block : each));
    }
    case 'hide':
      return replaced({ ...block, hidden: true });
    case 'show': {
      const { hidden: _, ...shown } = block;
      return replaced(shown as PageBlock);
    }
    case 'places':
      return block.kind === 'shortcuts' ? replaced({ ...block, places: change.places }) : null;
  }
}

// --- Notes: plain text. A line's first characters say what it is, and everything else is shown as typed.

export type NotePart =
  | { is: 'heading'; level: 1 | 2; text: string }
  | { is: 'paragraph'; lines: string[] }
  | { is: 'list'; ordered: boolean; items: string[] }
  | { is: 'todos'; items: { line: number; done: boolean; text: string }[] };

const HEADING = /^(#{1,2})\s+(\S.*)$/;
const TODO = /^(\s*(?:[-*]\s+)?\[)([ xX])(\]\s+)(\S.*)$/;
const BULLET = /^\s*[-*]\s+(\S.*)$/;
const NUMBER = /^\s*\d{1,3}[.)]\s+(\S.*)$/;

/** A form sends its own line ends. Kept one way, so a note that was not changed is the same note. */
export const noteText = (text: string) => text.replace(/\r\n?/g, '\n').trimEnd();

export function readNote(text: string): NotePart[] {
  const parts: NotePart[] = [];
  let open = false;
  text.split('\n').forEach((line, index) => {
    if (!line.trim()) {
      open = false;
      return;
    }
    const last = open ? parts.at(-1) : undefined;
    open = true;
    const heading = HEADING.exec(line);
    if (heading) {
      parts.push({
        is: 'heading',
        level: heading[1]!.length === 1 ? 1 : 2,
        text: heading[2]!.trimEnd(),
      });
      return;
    }
    const todo = TODO.exec(line);
    if (todo) {
      const item = { line: index, done: todo[2] !== ' ', text: todo[4]!.trimEnd() };
      if (last?.is === 'todos') last.items.push(item);
      else parts.push({ is: 'todos', items: [item] });
      return;
    }
    const bullet = BULLET.exec(line);
    const listed = bullet ?? NUMBER.exec(line);
    if (listed) {
      const ordered = !bullet;
      const item = listed[1]!.trimEnd();
      if (last?.is === 'list' && last.ordered === ordered) last.items.push(item);
      else parts.push({ is: 'list', ordered, items: [item] });
      return;
    }
    if (last?.is === 'paragraph') last.lines.push(line.trimEnd());
    else parts.push({ is: 'paragraph', lines: [line.trimEnd()] });
  });
  return parts;
}

/** Ticks or clears one to-do. Null when that line no longer says what the person pressed. */
export function tickTodo(text: string, line: number, said: string, done: boolean): string | null {
  const lines = text.split('\n');
  const todo = TODO.exec(lines[line] ?? '');
  if (!todo || todo[4]!.trimEnd() !== said) return null;
  lines[line] = `${todo[1]}${done ? 'x' : ' '}${todo[3]}${todo[4]}`;
  return lines.join('\n');
}
