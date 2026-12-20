// The order of a list of custom records, as its address carries it (ADR-078 D3). Pure, so each spelling is tested.
import type { ObjectRecordSort } from '@ensemus/application/custom-objects';
import type { ObjectField } from '@ensemus/domain/custom-object';
import { phrase } from './text';

const FIELD = 'field.';

/** `name`, `-updated`, `field.city`: a minus means from the end. Null for anything else. */
export function readRecordSort(value: string | undefined): ObjectRecordSort | null {
  if (!value) return null;
  const descending = value.startsWith('-');
  const by = descending ? value.slice(1) : value;
  if (by === 'name' || by === 'created' || by === 'updated') return { by, descending };
  if (!by.startsWith(FIELD) || !/^[a-z][a-z0-9_]{0,62}$/.test(by.slice(FIELD.length))) return null;
  return { by: { fieldKey: by.slice(FIELD.length) }, descending };
}

export function writeRecordSort({ by, descending }: ObjectRecordSort): string {
  return `${descending ? '-' : ''}${typeof by === 'string' ? by : FIELD + by.fieldKey}`;
}

/** Every order the list offers. A field is offered both ways, and only when the type allows filtering by it. */
export function recordSortChoices(
  fields: readonly ObjectField[],
): readonly { value: string; label: string; field?: string }[] {
  return [
    { value: 'name', label: phrase('Name, A to Z') },
    { value: '-name', label: phrase('Name, Z to A') },
    { value: '-created', label: phrase('Newest first') },
    { value: 'created', label: phrase('Oldest first') },
    { value: '-updated', label: phrase('Recently changed') },
    ...fields
      .filter((field) => field.indexed)
      .flatMap(({ key, label }) => [
        { value: FIELD + key, label: phrase('{field}, ascending'), field: label },
        { value: `-${FIELD}${key}`, label: phrase('{field}, descending'), field: label },
      ]),
  ];
}
