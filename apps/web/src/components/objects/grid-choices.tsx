import type { ObjectField } from '@ensemus/domain/custom-object';
import {
  GRID_LIMITS,
  NAME_COLUMN_KEY,
  RECORD_TESTS,
  canGroupBy,
} from '@ensemus/domain/record-grid';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { TEST_WORDS, type GridAddress } from '@/lib/record-grid';
import type { Text } from '@/lib/text';

/**
 * Filter by several columns, split into groups and hide columns (ADR-083). One ordinary form, so the choices are in
 * the address: they work without scripts, survive a reload, and can be sent to a colleague.
 */
export function GridChoices({
  t,
  path,
  fields,
  address,
  sort,
}: {
  t: Text;
  path: string;
  fields: readonly ObjectField[];
  address: GridAddress;
  sort: string | undefined;
}) {
  const groups = fields.filter(canGroupBy);
  const chosen = address.where.length + address.hidden.length + (address.groupBy ? 1 : 0);
  // One empty line more than what is asked now, so there is always somewhere to add the next.
  const lines = Array.from(
    { length: Math.min(GRID_LIMITS.conditions, address.where.length + 1) },
    (_, index) => address.where[index],
  );
  return (
    <details open={address.where.length > 0 || address.ignored > 0}>
      <summary>
        {chosen
          ? t('Filter, group and hide columns ({count} chosen)', { count: chosen })
          : t('Filter, group and hide columns')}
      </summary>
      <form
        method="get"
        action={path}
        className="grid gap-4 py-3"
        key={JSON.stringify([address, sort])}
      >
        {sort && <input type="hidden" name="sort" value={sort} />}
        {address.ignored > 0 && (
          <p className="notice warn m-0" role="status">
            {t('A filter was left out, because it does not fit its column. Check its value below.')}
          </p>
        )}
        <fieldset className="grid min-w-0 gap-2">
          <legend className="mb-1 font-medium">{t('Show only records where')}</legend>
          {lines.map((condition, index) => (
            <div
              key={index}
              className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] items-stretch gap-2"
            >
              <NativeSelect
                name="column"
                aria-label={t('Column, line {number}', { number: index + 1 })}
                defaultValue={condition?.fieldKey ?? ''}
              >
                <option value="">{t('Choose a column')}</option>
                <option value={NAME_COLUMN_KEY}>{t('Record')}</option>
                {fields.map((field) => (
                  <option key={field.key} value={field.key}>
                    {field.label}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                name="test"
                aria-label={t('Question, line {number}', { number: index + 1 })}
                defaultValue={condition?.test ?? 'is'}
              >
                {RECORD_TESTS.map((test) => (
                  <option key={test} value={test}>
                    {t(TEST_WORDS[test])}
                  </option>
                ))}
              </NativeSelect>
              <Input
                className="h-full min-h-9"
                name="value"
                aria-label={t('Value, line {number}', { number: index + 1 })}
                maxLength={GRID_LIMITS.valueLength}
                defaultValue={condition?.value ?? ''}
              />
            </div>
          ))}
          <small>
            {t('Write a date as 2026-03-31. For a yes or no column, write true or false.')}
          </small>
        </fieldset>
        {groups.length > 0 && (
          <Label className="max-w-72">
            {t('Split into groups by')}
            <NativeSelect name="group" defaultValue={address.groupBy ?? ''}>
              <option value="">{t('No groups')}</option>
              {groups.map((field) => (
                <option key={field.key} value={field.key}>
                  {field.label}
                </option>
              ))}
            </NativeSelect>
          </Label>
        )}
        {fields.length > 0 && (
          <fieldset className="flex min-w-0 flex-wrap gap-x-5 gap-y-2">
            <legend className="mb-1 font-medium">{t('Columns to hide')}</legend>
            {fields.map((field) => (
              <label key={field.key} className="flex min-w-0 items-center gap-2 font-normal">
                <input
                  type="checkbox"
                  name="hide"
                  value={field.key}
                  defaultChecked={address.hidden.includes(field.key)}
                />
                <span className="min-w-0 wrap-anywhere">{field.label}</span>
              </label>
            ))}
          </fieldset>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="secondary">
            {t('Show these records')}
          </button>
          {chosen > 0 && (
            <Link href={sort ? `${path}?sort=${sort}` : path}>{t('Show everything again')}</Link>
          )}
        </div>
      </form>
    </details>
  );
}
