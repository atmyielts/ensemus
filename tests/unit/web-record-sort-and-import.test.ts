// The order of a list of records travels in its address, and the columns of an import in its form. Both are read
// back as untrusted text (ADR-078).
import { describe, expect, it } from 'vitest';
import type { ObjectField } from '@ensemus/domain/custom-object';
import {
  fieldColumn,
  NAME_COLUMN,
  readImportMapping,
} from '../../apps/web/src/lib/record-import-form';
import {
  readRecordSort,
  recordSortChoices,
  writeRecordSort,
} from '../../apps/web/src/lib/record-sort';

const field = (key: string, indexed: boolean): ObjectField => ({
  key,
  label: key.toUpperCase(),
  kind: 'text',
  required: false,
  indexed,
});

describe('the order of a list of records', () => {
  it('reads every order it offers, and writes it the same way', () => {
    const choices = recordSortChoices([field('city', true), field('notes', false)]);
    expect(choices.map(({ value }) => value)).toEqual([
      'name',
      '-name',
      '-created',
      'created',
      '-updated',
      'field.city',
      '-field.city',
    ]);
    for (const { value } of choices) {
      const sort = readRecordSort(value);
      expect(sort && writeRecordSort(sort)).toBe(value);
    }
  });

  it('keeps a field called name apart from the name of the record', () => {
    expect(readRecordSort('name')).toEqual({ by: 'name', descending: false });
    expect(readRecordSort('-field.name')).toEqual({ by: { fieldKey: 'name' }, descending: true });
  });

  it('reads nothing it does not know', () => {
    for (const value of [undefined, '', '-', '--name', 'field.', 'field.A', 'id', 'field.a;drop'])
      expect(readRecordSort(value)).toBeNull();
  });
});

describe('the columns of an import', () => {
  const fields = [field('name', true), field('city', true)];
  const form = (values: Record<string, string>) => {
    const data = new FormData();
    for (const [name, value] of Object.entries(values)) data.set(name, value);
    return data;
  };

  it('reads the chosen ones and leaves out a field left empty', () => {
    expect(
      readImportMapping(
        form({ [NAME_COLUMN]: '2', [fieldColumn('name')]: '0', [fieldColumn('city')]: '' }),
        fields,
      ),
    ).toEqual({ name: 2, fields: { name: 0 } });
  });

  it('refuses a form without a name column, or with something that is not a column', () => {
    expect(readImportMapping(form({ [fieldColumn('city')]: '1' }), fields)).toBeNull();
    for (const bad of ['-1', '1.5', 'x', '1e2'])
      expect(
        readImportMapping(form({ [NAME_COLUMN]: '0', [fieldColumn('city')]: bad }), fields),
      ).toBeNull();
  });
});
