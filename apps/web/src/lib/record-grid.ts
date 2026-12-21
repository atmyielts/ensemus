// How a table of custom records is narrowed, split and trimmed, as its address carries it (ADR-083). An address is
// untrusted: whatever means nothing for this table is left out, and the service checks the rest again.
import type { ObjectField } from '@ensemus/domain/custom-object';
import {
  GRID_LIMITS,
  NAME_COLUMN_KEY,
  RECORD_TESTS,
  canGroupBy,
  conditionField,
  needsValue,
  type RecordCondition,
  type RecordTest,
} from '@ensemus/domain/record-grid';
import { phrases } from './text';

export type GridAddress = {
  where: readonly RecordCondition[];
  groupBy?: string;
  hidden: readonly string[];
  /** Conditions that were asked for and mean nothing here, so the page can say so. */
  ignored: number;
};

type Raw = Record<string, string | string[] | undefined>;
const all = (value: string | string[] | undefined) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

export function readGridAddress(raw: Raw, fields: readonly ObjectField[]): GridAddress {
  const tests = all(raw.test),
    values = all(raw.value);
  const asked = all(raw.column).flatMap((fieldKey, index): RecordCondition[] => {
    const test = RECORD_TESTS.find((each) => each === tests[index]);
    if (!fieldKey || !test) return [];
    return [{ fieldKey, test, value: needsValue(test) ? (values[index] ?? '').trim() : '' }];
  });
  // The one filter this list used to have, so an address somebody saved still opens the same records.
  if (typeof raw.field === 'string' && typeof raw.equals === 'string')
    asked.push({ fieldKey: raw.field, test: 'is', value: raw.equals.trim() });
  // The search box above the table is a filter on the name, and is written into addresses as one.
  if (typeof raw.search === 'string' && raw.search.trim())
    asked.unshift({ fieldKey: NAME_COLUMN_KEY, test: 'has', value: raw.search.trim() });
  const where = asked
    .filter((condition) => conditionField(fields, condition))
    .slice(0, GRID_LIMITS.conditions);
  const group = fields.find((field) => field.key === raw.group && canGroupBy(field));
  const hidden = all(raw.hide).filter((key) => fields.some((field) => field.key === key));
  return {
    where,
    ...(group ? { groupBy: group.key } : {}),
    hidden: [...new Set(hidden)],
    ignored: asked.length - where.length,
  };
}

/** The same choices as an address. `sort` and `after` belong to the list, and are added by whoever has them. */
export function gridQuery(
  { where, groupBy, hidden }: Pick<GridAddress, 'where' | 'groupBy' | 'hidden'>,
  rest: Readonly<Record<string, string | undefined>> = {},
): string {
  const query = new URLSearchParams();
  for (const { fieldKey, test, value } of where) {
    query.append('column', fieldKey);
    query.append('test', test);
    query.append('value', value);
  }
  if (groupBy) query.set('group', groupBy);
  for (const key of hidden) query.append('hide', key);
  for (const [name, value] of Object.entries(rest)) if (value) query.set(name, value);
  return query.size ? `?${query}` : '';
}

export const TEST_WORDS: Record<RecordTest, string> = phrases({
  has: 'contains',
  is: 'is',
  not: 'is not',
  over: 'is more than, or after',
  under: 'is less than, or before',
  empty: 'is empty',
  filled: 'is filled in',
});
