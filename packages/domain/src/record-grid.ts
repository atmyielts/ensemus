// What a table of custom records can be narrowed by, and how a cell reads (ADR-083). Pure, like custom-object.ts:
// a page writes these, the service checks them again, and both use the same rules.
import { isStorableText, parseObjectFilter, type ObjectField } from './custom-object';

/** The record's own name, which is a column of every table. No field can have this key. */
export const NAME_COLUMN_KEY = '@name';

export const RECORD_TESTS = ['has', 'is', 'not', 'over', 'under', 'empty', 'filled'] as const;
export type RecordTest = (typeof RECORD_TESTS)[number];
export type RecordCondition = { fieldKey: string; test: RecordTest; value: string };

export const GRID_LIMITS = { conditions: 6, groups: 24, valueLength: 200 } as const;

const TEXT: readonly RecordTest[] = ['has', 'is', 'not', 'empty', 'filled'];
const NUMBER: readonly RecordTest[] = ['is', 'over', 'under', 'empty', 'filled'];
const CHOICE: readonly RecordTest[] = ['is', 'not', 'empty', 'filled'];

/** The questions that make sense for one column. */
export function testsFor(kind: ObjectField['kind']): readonly RecordTest[] {
  if (kind === 'number' || kind === 'date') return NUMBER;
  return kind === 'enum' || kind === 'boolean' ? CHOICE : TEXT;
}

export const needsValue = (test: RecordTest) => test !== 'empty' && test !== 'filled';

/** The column a condition is about, or null when the condition means nothing for this table. */
export function conditionField(
  fields: readonly ObjectField[],
  condition: RecordCondition,
): ObjectField | null {
  const field: ObjectField | undefined =
    condition.fieldKey === NAME_COLUMN_KEY
      ? { key: NAME_COLUMN_KEY, label: '', kind: 'text', required: true, indexed: false }
      : fields.find(({ key }) => key === condition.fieldKey);
  if (!field || !testsFor(field.kind).includes(condition.test)) return null;
  if (!needsValue(condition.test)) return field;
  if (!condition.value || condition.value.length > GRID_LIMITS.valueLength) return null;
  if (field.kind === 'date')
    return /^\d{4}-\d{2}-\d{2}$/.test(condition.value) && parseObjectFilter(field, condition.value)
      ? field
      : null;
  return isStorableText(condition.value) && parseObjectFilter(field, condition.value)
    ? field
    : null;
}

/** A table can be split only by a column with a known, short set of values. */
export const canGroupBy = (field: ObjectField) => field.kind === 'enum' || field.kind === 'boolean';
