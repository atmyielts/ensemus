import type { ObjectField } from '@ensemus/domain/custom-object';
import {
  GRID_LIMITS,
  NAME_COLUMN_KEY,
  RECORD_TESTS,
  canGroupBy,
  type RecordCondition,
} from '@ensemus/domain/record-grid';
import {
  ArrowUpDownIcon,
  EllipsisIcon,
  EyeOffIcon,
  LayersIcon,
  ListFilterIcon,
  SearchIcon,
} from 'lucide-react';
import Form from 'next/form';
import Link from 'next/link';
import { DropPanel } from '@/components/drop-panel';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { TEST_WORDS, type GridAddress } from '@/lib/record-grid';
import { recordSortChoices } from '@/lib/record-sort';
import type { Text } from '@/lib/text';

/** What is typed in the search box is a filter on the name, so it is kept, shared and counted like the others. */
const isSearch = ({ fieldKey, test }: RecordCondition) =>
  fieldKey === NAME_COLUMN_KEY && test === 'has';

/**
 * Filter, order, group, hide and search, in one row above the table (ADR-084). It is one ordinary form, so whatever is
 * chosen in any of the panels goes together: into the address, where it survives a reload, can be sent to a
 * colleague, and works without scripts.
 */
export function TableTools({
  t,
  path,
  fields,
  address,
  sort,
  menu,
}: {
  t: Text;
  path: string;
  fields: readonly ObjectField[];
  address: GridAddress;
  /** The order the list is in now, as its address writes it. */
  sort: string;
  /** What else can be done with the whole table. */
  menu: readonly { href: string; label: string }[];
}) {
  const search = address.where.find(isSearch);
  const filters = address.where.filter((condition) => condition !== search);
  const groups = fields.filter(canGroupBy);
  const group = groups.find(({ key }) => key === address.groupBy);
  const chosen = address.where.length + address.hidden.length + (group ? 1 : 0);
  // One empty line more than what is asked now, so there is always somewhere to add the next.
  const lines = Array.from(
    { length: Math.min(GRID_LIMITS.conditions, filters.length + 1) },
    (_, index) => filters[index],
  );
  const show = (
    <button type="submit" className="secondary justify-self-start">
      {t('Show these records')}
    </button>
  );
  return (
    <div className="relative flex min-w-0 flex-wrap items-center gap-2">
      <Form
        action={path}
        className="contents"
        // Filled again from the address whenever that changes.
        key={JSON.stringify([address, sort])}
      >
        <DropPanel
          name="table-tools"
          icon={<ListFilterIcon className="size-4 shrink-0" aria-hidden="true" />}
          label={filters.length ? t('Filter: {count}', { count: filters.length }) : t('Filter')}
          chosen={filters.length > 0}
          open={address.ignored > 0}
          className="lg:w-[36rem]"
        >
          <fieldset className="grid min-w-0 gap-2">
            <legend className="mb-1 font-medium">{t('Show only records where')}</legend>
            {address.ignored > 0 && (
              <p className="notice warn m-0" role="status">
                {t(
                  'A filter was left out, because it does not fit its column. Check its value below.',
                )}
              </p>
            )}
            {lines.map((condition, index) => (
              <div
                key={index}
                className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] items-stretch gap-2"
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
            {show}
          </fieldset>
        </DropPanel>
        <DropPanel
          name="table-tools"
          icon={<ArrowUpDownIcon className="size-4 shrink-0" aria-hidden="true" />}
          label={t('Sort')}
          chosen={sort !== 'name'}
          className="lg:w-72"
        >
          <div className="grid min-w-0 gap-3">
            <Label>
              {t('Sort by')}
              <NativeSelect name="sort" defaultValue={sort}>
                {recordSortChoices(fields).map((choice) => (
                  <option key={choice.value} value={choice.value}>
                    {t(choice.label, choice.field ? { field: choice.field } : undefined)}
                  </option>
                ))}
              </NativeSelect>
            </Label>
            {show}
          </div>
        </DropPanel>
        <DropPanel
          name="table-tools"
          icon={<LayersIcon className="size-4 shrink-0" aria-hidden="true" />}
          label={group ? t('Group: {column}', { column: group.label }) : t('Group')}
          chosen={group !== undefined}
          className="lg:w-72"
        >
          {groups.length > 0 ? (
            <div className="grid min-w-0 gap-3">
              <Label>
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
              {show}
            </div>
          ) : (
            <p className="muted m-0">
              {t(
                'A table is grouped by a column with set choices, or yes and no. This one has none.',
              )}
            </p>
          )}
        </DropPanel>
        <DropPanel
          name="table-tools"
          icon={<EyeOffIcon className="size-4 shrink-0" aria-hidden="true" />}
          label={
            address.hidden.length
              ? t('Hidden columns: {count}', { count: address.hidden.length })
              : t('Hidden columns')
          }
          chosen={address.hidden.length > 0}
          className="lg:w-72"
        >
          <fieldset className="grid min-w-0 gap-2">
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
            {show}
          </fieldset>
        </DropPanel>
        <span className="relative min-w-0 grow basis-52 sm:max-w-60">
          <SearchIcon
            className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="ps-8"
            type="search"
            name="search"
            aria-label={t('Find by name')}
            placeholder={t('Find by name')}
            maxLength={GRID_LIMITS.valueLength}
            defaultValue={search?.value ?? ''}
          />
        </span>
        <button type="submit" className="visually-hidden">
          {t('Show these records')}
        </button>
      </Form>
      {chosen > 0 && (
        <Link className="text-sm" href={path}>
          {t('Show everything again')}
        </Link>
      )}
      {menu.length > 0 && (
        <div className="ms-auto">
          <DropPanel
            name="table-tools"
            icon={<EllipsisIcon className="size-4 shrink-0" aria-hidden="true" />}
            label={t('More for this table')}
            hideName
            className="p-1 lg:start-auto lg:end-0 lg:w-64"
          >
            <ul className="m-0 grid list-none p-0">
              {menu.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    className="flex min-h-10 items-center rounded-md px-3 py-1.5 text-sm text-foreground no-underline hover:bg-muted"
                    href={href}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </DropPanel>
        </div>
      )}
    </div>
  );
}
