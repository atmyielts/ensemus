'use client';
import { useActionState, useEffect, useId, useRef } from 'react';
import type { ObjectField } from '@ensemus/domain/custom-object';
import type { ImportIssue } from '@ensemus/domain/record-import';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useText } from '@/components/words';
import { fieldColumn, NAME_COLUMN, type ImportFormState } from '@/lib/record-import-form';
import { phrases, type Text } from '@/lib/text';
import { importRecordsAction } from '@/server/record-import-actions';
import { DescribedChoices } from '../knowledge-view';
import { SubmitButton } from '../submit-button';
import { ErrorNotice } from '../ui';
import { useRecordLevels } from './record-levels';

const LEVELS = ['public', 'internal', 'confidential', 'restricted'];

const PROBLEM = phrases({
  NO_FILE: 'Choose a file first.',
  TOO_LARGE: 'That file is larger than 2 MB. Split it into smaller ones.',
  NOT_TEXT: 'That file cannot be read. In Excel, choose “Save as”, then “CSV UTF-8”.',
  EMPTY: 'The first row has to hold the column names.',
  NO_ROWS: 'There are no rows under the column names.',
  TOO_MANY_ROWS: 'That file has more than 1,000 rows. Split it into smaller ones.',
  TOO_MANY_COLUMNS: 'That file has more than 100 columns. Remove the ones you do not need.',
  BAD_QUOTES: 'A quotation mark in that file is never closed, so its rows cannot be told apart.',
} as const);

const WRONG_KIND: Record<ObjectField['kind'], string> = phrases({
  text: '{field} has characters that cannot be kept',
  long_text: '{field} has characters that cannot be kept',
  number: '{field} needs a number, such as 1500.5',
  boolean: '{field} needs true or false',
  date: '{field} needs a date, such as 2026-03-31',
  enum: '{field} is not one of the choices',
  email: '{field} needs a whole email address',
  url: '{field} needs a web address that starts with http',
});

function issueText(t: Text, issue: ImportIssue, fields: readonly ObjectField[]): string {
  const about = fields.find((each) => each.key === issue.fieldKey);
  if (!about) {
    if (issue.code === 'NAME_MISSING') return t('The record has no name');
    if (issue.code === 'NAME_TOO_LONG') return t('The name is longer than 120 characters');
    if (issue.code === 'EXTRA_CELLS') return t('It has more values than there are columns');
    return t('It holds too much text');
  }
  const field = { field: about.label };
  if (issue.code === 'REQUIRED') return t('{field} is required, and it is empty', field);
  if (issue.code === 'TOO_LONG') return t('{field} is too long', field);
  if (issue.code === 'NOT_AN_OPTION') return t('{field} is not one of the choices', field);
  return t(WRONG_KIND[about.kind], field);
}

/** Choose a file, check what it holds, match its columns, import. Each step is one press, with or without scripts. */
export function RecordImportForm({
  organizationId,
  typeId,
  fields,
  floor,
}: {
  organizationId: string;
  typeId: string;
  fields: readonly ObjectField[];
  floor: string;
}) {
  const t = useText('records');
  const levels = useRecordLevels();
  const [state, action] = useActionState<ImportFormState, FormData>(importRecordsAction, {});
  const notice = useRef<HTMLDivElement>(null);
  const prefix = useId();
  useEffect(() => {
    if (state.revision) notice.current?.focus();
  }, [state]);
  const { read, refused = [], ready = 0 } = state;
  const same = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="typeId" value={typeId} />
    </>
  );
  const columnName = (index: number) =>
    read?.header[index] || t('Column {number}', { number: index + 1 });
  const columns = read?.header.map((_, index) => (
    <option key={index} value={index}>
      {columnName(index)}
    </option>
  ));
  return (
    <div className="stack">
      <div tabIndex={-1} ref={notice}>
        <ErrorNotice code={state.code} message={state.message} />
        {state.problem && (
          <p className="notice" role="alert">
            {t(PROBLEM[state.problem])}
          </p>
        )}
        {read && refused.length === 0 && !state.code && (
          <p role="status">
            {t.count(
              read.total,
              '{count} row found. Nothing is imported yet.',
              '{count} rows found. Nothing is imported yet.',
            )}
          </p>
        )}
        {refused.length > 0 && (
          <p className="notice" role="alert">
            {t.count(
              refused.length,
              'Nothing was imported. {count} row has a problem, listed below.',
              'Nothing was imported. {count} rows have a problem, listed below.',
            )}
          </p>
        )}
      </div>
      {refused.length > 0 && (
        <div
          className="table-wrap max-h-96 overflow-auto"
          tabIndex={0}
          role="region"
          aria-label={t('Rows with a problem')}
        >
          <Table>
            <TableCaption className="visually-hidden">{t('Rows with a problem')}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{t('Row in the file')}</TableHead>
                <TableHead scope="col">{t('What to fix')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {refused.map(({ number, issues }) => (
                <TableRow key={number}>
                  <TableCell>{number}</TableCell>
                  <TableCell className="whitespace-normal">
                    {issues.map((issue) => issueText(t, issue, fields)).join('. ')}.
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {read && (
        <form key={state.revision} action={action} className="card fields">
          {same}
          <input type="hidden" name="csv" value={read.csv} />
          <input type="hidden" name="requestKey" value={read.requestKey} />
          <input type="hidden" name="layout" value={read.layout} />
          <h2>{t('Match the columns')}</h2>
          <Label htmlFor={`${prefix}-name`}>
            {t('Record name')}
            <NativeSelect id={`${prefix}-name`} name={NAME_COLUMN} defaultValue={read.mapping.name}>
              {columns}
            </NativeSelect>
          </Label>
          {fields.map((field, index) => (
            <Label key={field.key} htmlFor={`${prefix}-field-${index}`}>
              {field.required ? t('{label} (required)', { label: field.label }) : field.label}
              <NativeSelect
                id={`${prefix}-field-${index}`}
                name={fieldColumn(field.key)}
                required={field.required}
                defaultValue={
                  Object.hasOwn(read.mapping.fields, field.key)
                    ? read.mapping.fields[field.key]
                    : ''
                }
              >
                <option value="">{t('Leave empty')}</option>
                {columns}
              </NativeSelect>
            </Label>
          ))}
          <div className="table-wrap overflow-auto">
            <Table>
              <TableCaption>{t('The first rows of your file')}</TableCaption>
              <TableHeader>
                <TableRow>
                  {read.header.map((_, index) => (
                    <TableHead key={index} scope="col">
                      {columnName(index)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {read.preview.map((row) => (
                  <TableRow key={row.number}>
                    {read.header.map((_, index) => (
                      <TableCell key={index}>
                        <span className="block max-w-60 truncate">{row.cells[index] ?? ''}</span>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DescribedChoices
            id={`${prefix}-level`}
            name="classification"
            legend={t('Who can see these records')}
            options={levels.choices(LEVELS.slice(Math.max(0, LEVELS.indexOf(floor))))}
            defaultValue={read.classification}
          />
          <div className="row">
            {/* Pressing Enter in the form presses the first button, so that one never leaves rows out. */}
            <SubmitButton name="intent" value="all" working={t('Importing')}>
              {t.count(read.total, 'Import {count} record', 'Import {count} records')}
            </SubmitButton>
            {refused.length > 0 && ready > 0 && (
              <SubmitButton
                className="secondary"
                name="intent"
                value="rest"
                working={t('Importing')}
              >
                {t.count(ready, 'Import the other {count} row', 'Import the other {count} rows')}
              </SubmitButton>
            )}
          </div>
        </form>
      )}
      <Card asChild>
        <form action={action} className="card fields">
          {same}
          <Label htmlFor={`${prefix}-file`}>
            {read ? t('Choose another file') : t('CSV file')}
            <small id={`${prefix}-file-help`}>
              {t('Up to 1,000 rows and 2 MB, with column names in the first row.')}
            </small>
            <input
              id={`${prefix}-file`}
              name="file"
              type="file"
              accept=".csv,text/csv"
              required
              aria-describedby={`${prefix}-file-help`}
            />
          </Label>
          <div>
            <SubmitButton
              className={read ? 'secondary' : undefined}
              name="intent"
              value="read"
              working={t('Reading the file')}
            >
              {t('Show what it holds')}
            </SubmitButton>
          </div>
          <details>
            <summary>{t('How this works')}</summary>
            <p>
              {t(
                'Only CSV files can be imported. Excel and Google Sheets can save one. Each row becomes a record of yours, checked like one you type in.',
              )}
            </p>
          </details>
        </form>
      </Card>
    </div>
  );
}
