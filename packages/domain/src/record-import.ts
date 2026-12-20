// Records from a CSV file (ADR-078 D4). Pure: the same file and the same choices always give the same rows, so the
// preview a person sees and the import they confirm cannot differ. A row is turned into a record with the code the
// form uses (attributeFromText, validateRecordAttributes), and text is kept as it was written: a cell that starts
// with "=" is only text here, and is guarded where data leaves Ensemus for a spreadsheet.
import {
  attributeFromText,
  isStorableText,
  validateRecordAttributes,
  type ObjectField,
  type RecordIssue,
} from './custom-object';

export const RECORD_IMPORT_LIMITS = {
  maxRows: 1000,
  maxBytes: 2 * 1024 * 1024,
  /** The record's name, the fields a type may have, and room for columns nobody imports. */
  maxColumns: 100,
  maxNameLength: 120,
  previewRows: 5,
} as const;

export type ImportFileProblem =
  | 'TOO_LARGE'
  | 'NOT_TEXT'
  | 'EMPTY'
  | 'NO_ROWS'
  | 'TOO_MANY_ROWS'
  | 'TOO_MANY_COLUMNS'
  | 'BAD_QUOTES';

/** One row of the file. `number` is the row a spreadsheet shows, where the column names are row 1. */
export type ImportRow = { number: number; cells: readonly string[] };
export type ImportFile = { header: readonly string[]; rows: readonly ImportRow[] };

/** A spreadsheet saves CSV with whatever separates lists in its country, so the first line says which it is. */
function separatorOf(text: string): ',' | ';' | '\t' {
  const found = { ',': 0, ';': 0, '\t': 0 };
  let quoted = false;
  for (const character of text) {
    if (character === '"') quoted = !quoted;
    else if (!quoted && character === '\n') break;
    else if (!quoted && (character === ',' || character === ';' || character === '\t'))
      found[character] += 1;
  }
  if (found[';'] > found[','] && found[';'] >= found['\t']) return ';';
  return found['\t'] > found[','] ? '\t' : ',';
}

/** A form sends every line ending as two characters, so a file is measured and read with one. */
const oneLineEnding = (text: string) => text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

/** The cells of a CSV file (RFC 4180), or null when its quotes do not add up. */
export function parseCsv(source: string): string[][] | null {
  const text = oneLineEnding(source);
  const separator = separatorOf(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let at = 0;
  while (at < text.length) {
    let cell = '';
    if (text[at] === '"') {
      at += 1;
      for (;;) {
        const end = text.indexOf('"', at);
        if (end < 0) return null;
        cell += text.slice(at, end);
        at = end + 1;
        if (text[at] !== '"') break;
        cell += '"';
        at += 1;
      }
      if (at < text.length && text[at] !== separator && text[at] !== '\n') return null;
    } else {
      const start = at;
      while (at < text.length && text[at] !== separator && text[at] !== '\n') at += 1;
      cell = text.slice(start, at);
    }
    row.push(cell);
    if (at < text.length && text[at] === separator) {
      at += 1;
      // A separator at the very end still has an empty cell after it.
      if (at < text.length) continue;
      row.push('');
    } else at += 1;
    rows.push(row);
    row = [];
  }
  return rows;
}

const hasText = (cells: readonly string[]) => cells.some((cell) => cell.trim() !== '');

/** The column names and the rows under them, or the one reason the file cannot be read. Blank rows are skipped. */
export function readImportFile(
  text: string,
): { ok: true; file: ImportFile } | { ok: false; problem: ImportFileProblem } {
  const refused = (problem: ImportFileProblem) => ({ ok: false as const, problem });
  if (new TextEncoder().encode(oneLineEnding(text)).length > RECORD_IMPORT_LIMITS.maxBytes)
    return refused('TOO_LARGE');
  if (!isStorableText(text)) return refused('NOT_TEXT');
  if (!text.trim()) return refused('EMPTY');
  const parsed = parseCsv(text);
  if (!parsed) return refused('BAD_QUOTES');
  const [names, ...rest] = parsed;
  if (!names || !hasText(names)) return refused('EMPTY');
  // A sheet often has empty columns on the right. Only the ones with a name can be chosen.
  let width = names.length;
  while (width > 1 && !names[width - 1]?.trim()) width -= 1;
  if (width > RECORD_IMPORT_LIMITS.maxColumns) return refused('TOO_MANY_COLUMNS');
  const header = names.slice(0, width).map((name) => name.trim());
  const rows = rest
    .map((cells, index) => ({ number: index + 2, cells }))
    .filter(({ cells }) => hasText(cells));
  if (rows.length === 0) return refused('NO_ROWS');
  if (rows.length > RECORD_IMPORT_LIMITS.maxRows) return refused('TOO_MANY_ROWS');
  return { ok: true, file: { header, rows } };
}

/** Which column each part of a record comes from. A field that is not listed is left empty. */
export type ImportMapping = { name: number; fields: Readonly<Record<string, number>> };

const plain = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const NAME_COLUMNS: ReadonlySet<string> = new Set([
  'record name',
  'name',
  'title',
  'nomi',
  'название',
  'имя',
]);

/** A first guess, by the column names. The person sees it and can change it. */
export function guessImportMapping(
  header: readonly string[],
  fields: readonly ObjectField[],
): ImportMapping {
  const names = header.map(plain);
  const columns = new Map<string, number>();
  for (const field of fields) {
    const column = names.findIndex(
      (name) => name !== '' && (name === plain(field.label) || name === plain(field.key)),
    );
    if (column >= 0) columns.set(field.key, column);
  }
  const named = names.findIndex((name) => NAME_COLUMNS.has(name));
  return { name: Math.max(0, named), fields: Object.fromEntries(columns) };
}

/** A mapping as a form sends it. Null when a column is not in the file, or a field is not in the type. */
export function checkImportMapping(
  mapping: ImportMapping,
  header: readonly string[],
  fields: readonly ObjectField[],
): ImportMapping | null {
  const inFile = (column: number) =>
    Number.isSafeInteger(column) && column >= 0 && column < header.length;
  const known = new Set(fields.map((field) => field.key));
  if (!inFile(mapping.name)) return null;
  return Object.entries(mapping.fields).every(([key, column]) => known.has(key) && inFile(column))
    ? mapping
    : null;
}

export type ImportIssue = {
  code: RecordIssue['code'] | 'NAME_MISSING' | 'NAME_TOO_LONG' | 'EXTRA_CELLS';
  /** The field it is about, by key. Absent when it is about the row or the record's name. */
  fieldKey?: string;
};
export type ImportRecord = { displayName: string; attributes: Record<string, unknown> };
export type ImportOutcome = {
  ready: readonly (ImportRecord & { number: number })[];
  refused: readonly { number: number; issues: readonly ImportIssue[] }[];
};

const KEPT_AS_WRITTEN: ReadonlySet<ObjectField['kind']> = new Set(['text', 'long_text']);

/** Spaces around a number or an address are the spreadsheet's. A spreadsheet also writes TRUE for true. */
function cellText(field: ObjectField, cell: string): string {
  if (KEPT_AS_WRITTEN.has(field.kind)) return cell.trim() === '' ? '' : cell;
  const text = cell.trim();
  return field.kind === 'boolean' ? text.toLowerCase() : text;
}

/** Every row as a record, or with everything wrong with it. */
export function importRecords(
  file: ImportFile,
  mapping: ImportMapping,
  fields: readonly ObjectField[],
): ImportOutcome {
  const ready: (ImportRecord & { number: number })[] = [];
  const refused: { number: number; issues: ImportIssue[] }[] = [];
  for (const { number, cells } of file.rows) {
    const issues: ImportIssue[] = [];
    // A value past the last column usually means a comma that should have been in quotes.
    if (hasText(cells.slice(file.header.length))) issues.push({ code: 'EXTRA_CELLS' });
    const displayName = (cells[mapping.name] ?? '').trim();
    if (!displayName) issues.push({ code: 'NAME_MISSING' });
    else if (displayName.length > RECORD_IMPORT_LIMITS.maxNameLength)
      issues.push({ code: 'NAME_TOO_LONG' });

    const values = new Map<string, unknown>();
    const unreadable = new Set<string>();
    for (const field of fields) {
      const column = Object.hasOwn(mapping.fields, field.key)
        ? mapping.fields[field.key]
        : undefined;
      if (column === undefined) continue;
      const read = attributeFromText(field, cellText(field, cells[column] ?? ''));
      if (!read.ok) unreadable.add(field.key);
      else if (read.value !== undefined) values.set(field.key, read.value);
    }
    const attributes = Object.fromEntries(values);
    for (const key of unreadable) issues.push({ code: 'WRONG_KIND', fieldKey: key });
    for (const issue of validateRecordAttributes(fields, attributes)) {
      const fieldKey = issue.path.startsWith('attributes.')
        ? issue.path.slice('attributes.'.length)
        : undefined;
      if (fieldKey !== undefined && unreadable.has(fieldKey)) continue;
      issues.push(fieldKey === undefined ? { code: issue.code } : { code: issue.code, fieldKey });
    }
    if (issues.length > 0) refused.push({ number, issues });
    else ready.push({ number, displayName, attributes });
  }
  return { ready, refused };
}
