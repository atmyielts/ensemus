'use client';

import type { ObjectField } from '@ensemus/domain/custom-object';
import { ExternalLinkIcon } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState, useTransition, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useText } from '@/components/words';
import { saveRecordCellAction } from '@/server/object-actions';

export type GridColumn = {
  key: string;
  label: string;
  kind: ObjectField['kind'];
  options?: readonly string[] | undefined;
  maxLength?: number | undefined;
  total?: string | undefined;
};
export type GridCell = { raw: string; shown: string; link?: string | undefined };
export type GridRow = {
  id: string;
  name: string;
  version: number;
  /** Changed here, in its cell. A record saved under earlier fields is opened instead. */
  editable: boolean;
  /** Said under the name of a record that still has the fields of an earlier version. */
  older?: string | undefined;
  cells: Readonly<Record<string, GridCell>>;
  /** What stands in the last columns: the day it changed, and who can see it. */
  changed: string;
  level: string;
};
type Place = { id: string; key: string };
type Note =
  | {
      kind: 'saved';
      undo: { id: string; key: string; value: string; version: number; label: string };
    }
  | { kind: 'undone' }
  | { kind: 'refused'; message: string };

const numeric = (kind: GridColumn['kind']) => kind === 'number';

/** Every column of a table of records, changed where it stands. Without scripts it is the same table to read. */
export function RecordGrid({
  organizationId,
  caption,
  columns,
  rows,
  changedLabel,
  totalLabel,
}: {
  organizationId: string;
  caption: string;
  columns: readonly GridColumn[];
  rows: readonly GridRow[];
  changedLabel: string;
  totalLabel?: string | undefined;
}) {
  const t = useText('records');
  const base = `/o/${organizationId}/objects`;
  const [open, setOpen] = useState<Place | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [saving, start] = useTransition();
  // Another press of Enter, or leaving the field while it is being saved, must not save it twice.
  const busy = useRef(false);
  // What was refused last, so leaving the field does not send the same thing again and trap somebody in it.
  const refused = useRef('');
  const table = useRef<HTMLDivElement>(null);
  const back = (place: Place) =>
    requestAnimationFrame(() =>
      table.current
        ?.querySelector<HTMLButtonElement>(`[data-cell="${place.id} ${place.key}"]`)
        ?.focus(),
    );

  const save = (
    place: Place,
    change: { value: string; version: number },
    before: { value: string; label: string } | null,
    refocus: boolean,
  ) => {
    if (busy.current) return;
    busy.current = true;
    start(async () => {
      const result = await saveRecordCellAction({
        organizationId,
        recordId: place.id,
        fieldKey: place.key,
        version: change.version,
        value: change.value,
      }).catch(() => null);
      busy.current = false;
      if (result?.ok) {
        setOpen(null);
        setNote(
          before
            ? {
                kind: 'saved',
                undo: {
                  ...place,
                  value: before.value,
                  version: result.version,
                  label: before.label,
                },
              }
            : { kind: 'undone' },
        );
        if (refocus) back(place);
      } else {
        refused.current = `${place.id} ${place.key} ${change.value}`;
        setNote({
          kind: 'refused',
          message: result?.message ?? t('It was not saved. Check your connection and try again.'),
        });
      }
    });
  };

  const editor = (row: GridRow, column: GridColumn, cell: GridCell) => {
    const place = { id: row.id, key: column.key };
    const finish = (value: string, refocus: boolean) => {
      if (value.trim() === cell.raw.trim()) {
        setOpen(null);
        if (refocus) back(place);
        return;
      }
      if (!refocus && refused.current === `${place.id} ${place.key} ${value}`) return;
      save(
        place,
        { value, version: row.version },
        { value: cell.raw, label: `${row.name}, ${column.label}` },
        refocus,
      );
    };
    const common = {
      autoFocus: true,
      'aria-label': `${row.name}, ${column.label}`,
      defaultValue: cell.raw,
      'aria-busy': saving,
      className:
        'h-9 w-full min-w-32 rounded-md border border-ring bg-card px-2 text-sm text-foreground',
      onKeyDown: (event: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (event.key === 'Escape') {
          setOpen(null);
          setNote(null);
          back(place);
        }
        if (event.key === 'Enter') {
          event.preventDefault();
          finish(event.currentTarget.value, true);
        }
      },
      onBlur: (event: { currentTarget: { value: string } }) =>
        finish(event.currentTarget.value, false),
    };
    if (column.kind === 'enum' || column.kind === 'boolean')
      return (
        <select {...common} onChange={(event) => finish(event.currentTarget.value, true)}>
          <option value="">{t('Not specified')}</option>
          {column.kind === 'boolean' ? (
            <>
              <option value="true">{t('Yes')}</option>
              <option value="false">{t('No')}</option>
            </>
          ) : (
            column.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))
          )}
        </select>
      );
    // A date with a time in it is kept as the text it is, because a day picker would drop the time.
    const day = column.kind === 'date' && (cell.raw === '' || /^\d{4}-\d{2}-\d{2}$/.test(cell.raw));
    return (
      <input
        {...common}
        type={day ? 'date' : 'text'}
        inputMode={numeric(column.kind) ? 'decimal' : undefined}
        maxLength={column.maxLength ?? 2000}
      />
    );
  };

  const cellOf = (row: GridRow, column: GridColumn) => {
    const cell = row.cells[column.key] ?? { raw: '', shown: '' };
    if (open?.id === row.id && open.key === column.key) return editor(row, column, cell);
    const words = cell.shown || '–';
    if (!row.editable || column.kind === 'long_text')
      return (
        <span
          className="block max-w-80 truncate px-2 py-1.5 text-sm"
          title={cell.shown || undefined}
        >
          {words}
        </span>
      );
    return (
      <span className="flex items-center gap-1">
        <button
          type="button"
          data-cell={`${row.id} ${column.key}`}
          aria-label={t('Change {column} of {record}: {value}', {
            column: column.label,
            record: row.name,
            value: words,
          })}
          title={cell.shown || undefined}
          className={`block min-h-9 max-w-80 min-w-20 flex-1 cursor-text truncate rounded-md border border-transparent bg-transparent px-2 py-1.5 text-sm font-normal text-foreground shadow-none hover:border-border hover:bg-muted ${numeric(column.kind) ? 'text-right tabular-nums' : 'text-left'}`}
          onClick={() => {
            setNote(null);
            setOpen({ id: row.id, key: column.key });
          }}
        >
          {words}
        </button>
        {cell.link && (
          <a
            href={cell.link}
            target="_blank"
            rel="noreferrer noopener"
            className="shrink-0 p-1 text-muted-foreground"
            aria-label={t('Open {address} in a new tab', { address: cell.link })}
          >
            <ExternalLinkIcon className="size-4" aria-hidden="true" />
          </a>
        )}
      </span>
    );
  };

  return (
    <div className="grid gap-2" ref={table}>
      <div className="table-wrap">
        <Table className="record-grid" scrollLabel={caption}>
          <TableCaption className="visually-hidden">{caption}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">{t('Record')}</TableHead>
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  scope="col"
                  className={`max-w-60 px-4 ${numeric(column.kind) ? 'text-right' : ''}`}
                >
                  <span className="block truncate" title={column.label}>
                    {column.label}
                  </span>
                </TableHead>
              ))}
              <TableHead scope="col">{changedLabel}</TableHead>
              <TableHead scope="col">{t('Who can see this')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <Link
                    className="block max-w-72 min-w-32 truncate"
                    title={row.name}
                    href={`${base}/records/${row.id}`}
                  >
                    {row.name}
                  </Link>
                  {row.older && <small className="whitespace-nowrap">{row.older}</small>}
                </TableCell>
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={`p-1.5 ${numeric(column.kind) ? 'text-right tabular-nums' : ''}`}
                  >
                    {cellOf(row, column)}
                  </TableCell>
                ))}
                <TableCell className="whitespace-nowrap">{row.changed}</TableCell>
                <TableCell className="whitespace-nowrap">{row.level}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          {totalLabel && (
            <TableFooter>
              <TableRow>
                <TableCell className="whitespace-nowrap">{totalLabel}</TableCell>
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className="px-3.5 text-right whitespace-nowrap tabular-nums"
                  >
                    {column.total}
                  </TableCell>
                ))}
                <TableCell colSpan={2} />
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>
      <div
        role="status"
        className="flex min-h-6 flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        {saving ? (
          t('Saving')
        ) : note?.kind === 'saved' ? (
          <>
            <span>{t('Saved: {what}.', { what: note.undo.label })}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                save(
                  { id: note.undo.id, key: note.undo.key },
                  { value: note.undo.value, version: note.undo.version },
                  null,
                  true,
                )
              }
            >
              {t('Undo')}
            </Button>
          </>
        ) : note?.kind === 'undone' ? (
          t('Put back as it was.')
        ) : note?.kind === 'refused' ? (
          <>
            <span className="text-destructive">{note.message}</span>
            {open && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  refused.current = '';
                  setOpen(null);
                  setNote(null);
                  back(open);
                }}
              >
                {t('Cancel')}
              </Button>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
