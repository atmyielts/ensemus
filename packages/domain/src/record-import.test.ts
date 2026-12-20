import { describe, expect, it } from 'vitest';
import type { ObjectField } from './custom-object';
import {
  checkImportMapping,
  guessImportMapping,
  importRecords,
  parseCsv,
  readImportFile,
  RECORD_IMPORT_LIMITS,
} from './record-import';

const field = (
  key: string,
  kind: ObjectField['kind'],
  more: Partial<ObjectField> = {},
): ObjectField => ({
  key,
  label: key,
  kind,
  required: false,
  indexed: false,
  ...more,
});
const file = (text: string) => {
  const read = readImportFile(text);
  if (!read.ok) throw new Error(read.problem);
  return read.file;
};

describe('reading a CSV file', () => {
  it('keeps commas, quotes and line breaks that are inside quotes', () => {
    expect(parseCsv('a,b\r\n"one, two","say ""hi""\r\nagain"\r\n')).toEqual([
      ['a', 'b'],
      ['one, two', 'say "hi"\nagain'],
    ]);
  });

  it('reads the separator from the first line, and drops a byte order mark', () => {
    expect(parseCsv('\uFEFFname;price\nBolt;1,5')).toEqual([
      ['name', 'price'],
      ['Bolt', '1,5'],
    ]);
    expect(parseCsv('"a;b;c",d\n1,2')).toEqual([
      ['a;b;c', 'd'],
      ['1', '2'],
    ]);
    expect(parseCsv('a\tb\n1\t2')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('keeps empty cells, the last one included', () => {
    expect(parseCsv('a,b,c\n,,\n1,,')).toEqual([
      ['a', 'b', 'c'],
      ['', '', ''],
      ['1', '', ''],
    ]);
  });

  it('refuses quotes that do not add up', () => {
    expect(parseCsv('a\n"open')).toBeNull();
    expect(parseCsv('a\n"shut"more')).toBeNull();
  });

  it('numbers rows as a spreadsheet does, and skips blank ones', () => {
    expect(file('name\nBolt\n\n  \nNut').rows).toEqual([
      { number: 2, cells: ['Bolt'] },
      { number: 5, cells: ['Nut'] },
    ]);
  });

  it('says the one reason a file cannot be used', () => {
    const problem = (text: string) => {
      const read = readImportFile(text);
      return read.ok ? null : read.problem;
    };
    const rows = (count: number) => `name\n${'x\n'.repeat(count)}`;
    expect(problem('')).toBe('EMPTY');
    expect(problem(' \n')).toBe('EMPTY');
    expect(problem('name\n')).toBe('NO_ROWS');
    expect(problem('name\n"x')).toBe('BAD_QUOTES');
    expect(problem('PK\u0003\u0004\u0000')).toBe('NOT_TEXT');
    expect(problem(rows(RECORD_IMPORT_LIMITS.maxRows))).toBeNull();
    expect(problem(rows(RECORD_IMPORT_LIMITS.maxRows + 1))).toBe('TOO_MANY_ROWS');
    expect(problem(`name\n${'ў'.repeat(RECORD_IMPORT_LIMITS.maxBytes / 2)}`)).toBe('TOO_LARGE');
    expect(problem(`${Array.from({ length: 101 }, (_, i) => `c${i}`).join(',')}\n1`)).toBe(
      'TOO_MANY_COLUMNS',
    );
  });
});

describe('matching columns to fields', () => {
  const fields = [
    field('tax_id', 'text', { label: 'Tax ID' }),
    field('city', 'text', { label: 'Shahar' }),
  ];

  it('guesses by label or key, whatever the capitals', () => {
    expect(guessImportMapping(['SHAHAR', 'Name', 'tax id', 'Other'], fields)).toEqual({
      name: 1,
      fields: { tax_id: 2, city: 0 },
    });
    expect(guessImportMapping(['Anything'], fields)).toEqual({ name: 0, fields: {} });
  });

  it('refuses a column that is not in the file and a field that is not in the type', () => {
    expect(checkImportMapping({ name: 0, fields: { city: 1 } }, ['a', 'b'], fields)).not.toBeNull();
    for (const mapping of [
      { name: 2, fields: {} },
      { name: -1, fields: {} },
      { name: 0.5, fields: {} },
      { name: 0, fields: { city: 2 } },
      { name: 0, fields: { constructor: 1 } },
    ])
      expect(checkImportMapping(mapping, ['a', 'b'], fields)).toBeNull();
  });
});

describe('turning rows into records', () => {
  const fields = [
    field('price', 'number'),
    field('active', 'boolean'),
    field('since', 'date'),
    field('size', 'enum', { options: ['S', 'M'] }),
    field('note', 'text', { maxLength: 10 }),
  ];
  const mapping = { name: 0, fields: { price: 1, active: 2, since: 3, size: 4, note: 5 } };
  const header = 'name,price,active,since,size,note\n';

  it('reads each kind as the form does, and leaves blanks out', () => {
    expect(
      importRecords(
        file(`${header} Bolt , 1.5 ,TRUE,2026-03-31,S, kept \nNut,,,,,`),
        mapping,
        fields,
      ),
    ).toEqual({
      ready: [
        {
          number: 2,
          displayName: 'Bolt',
          attributes: { price: 1.5, active: true, since: '2026-03-31', size: 'S', note: ' kept ' },
        },
        { number: 3, displayName: 'Nut', attributes: {} },
      ],
      refused: [],
    });
  });

  it('lists everything wrong with a row, by its number, and keeps the good ones apart', () => {
    const outcome = importRecords(
      file(`${header},"1,5",yes,31.03.2026,L,far too long for it\nNut,1,,,,\nBolt,1,,,,,extra`),
      mapping,
      fields,
    );
    expect(outcome.ready.map(({ number }) => number)).toEqual([3]);
    expect(outcome.refused).toEqual([
      {
        number: 2,
        issues: [
          { code: 'NAME_MISSING' },
          { code: 'WRONG_KIND', fieldKey: 'price' },
          { code: 'WRONG_KIND', fieldKey: 'active' },
          { code: 'WRONG_KIND', fieldKey: 'since' },
          { code: 'NOT_AN_OPTION', fieldKey: 'size' },
          { code: 'TOO_LONG', fieldKey: 'note' },
        ],
      },
      { number: 4, issues: [{ code: 'EXTRA_CELLS' }] },
    ]);
  });

  it('names a required field once, whether it is empty, unreadable or not matched to a column', () => {
    const needed = [field('price', 'number', { required: true })];
    const issues = (text: string, fieldsMapped: Record<string, number>) =>
      importRecords(file(text), { name: 0, fields: fieldsMapped }, needed).refused[0]?.issues;
    expect(issues('name,price\nBolt,', { price: 1 })).toEqual([
      { code: 'REQUIRED', fieldKey: 'price' },
    ]);
    expect(issues('name,price\nBolt,x', { price: 1 })).toEqual([
      { code: 'WRONG_KIND', fieldKey: 'price' },
    ]);
    expect(issues('name,price\nBolt,1', {})).toEqual([{ code: 'REQUIRED', fieldKey: 'price' }]);
  });

  it('keeps text that looks like a formula exactly as it was written', () => {
    const [record] = importRecords(
      file('name,note\n=1+1,@SUM(A)'),
      { name: 0, fields: { note: 1 } },
      fields,
    ).ready;
    expect(record).toMatchObject({ displayName: '=1+1', attributes: { note: '@SUM(A)' } });
  });
});
