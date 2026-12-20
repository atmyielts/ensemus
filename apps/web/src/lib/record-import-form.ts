// What the CSV import form holds between its steps, and how its choices are read back (ADR-078 D4).
import type { ObjectField } from '@ensemus/domain/custom-object';
import type {
  ImportFileProblem,
  ImportMapping,
  ImportOutcome,
  ImportRow,
} from '@ensemus/domain/record-import';

/** The file as the person sees it after the first step. Nothing is stored: its text travels in the form. */
export type ImportRead = {
  csv: string;
  header: readonly string[];
  preview: readonly ImportRow[];
  total: number;
  mapping: ImportMapping;
  classification: string;
  requestKey: string;
  /** The field layout the columns were matched to. */
  layout: number;
};
export type ImportFormState = {
  code?: string;
  message?: string;
  revision?: number;
  problem?: ImportFileProblem | 'NO_FILE';
  read?: ImportRead;
  refused?: ImportOutcome['refused'];
  /** How many rows could be imported without the refused ones. */
  ready?: number;
};

export const NAME_COLUMN = 'column_name';
export const fieldColumn = (key: string) => `column_field_${key}`;

/** The columns a person chose. Null when one is not a number, so the form was not sent by this page. */
export function readImportMapping(
  form: FormData,
  fields: readonly ObjectField[],
): ImportMapping | null {
  const column = (name: string) => {
    const value = form.get(name);
    if (value === null || value === '') return undefined;
    return typeof value === 'string' && /^\d{1,3}$/.test(value) ? Number(value) : NaN;
  };
  const chosen = new Map<string, number>();
  for (const { key } of fields) {
    const at = column(fieldColumn(key));
    if (at !== undefined) chosen.set(key, at);
  }
  const name = column(NAME_COLUMN);
  if (name === undefined || [name, ...chosen.values()].some(Number.isNaN)) return null;
  return { name, fields: Object.fromEntries(chosen) };
}
