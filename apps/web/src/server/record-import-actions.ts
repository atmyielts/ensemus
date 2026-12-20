'use server';
import { randomUUID } from 'node:crypto';
import {
  AppError,
  auditRefusal,
  idSchema,
  isAuditedRefusal,
  refusalCode,
} from '@ensemus/application';
import { getObjectType, importObjectRecords } from '@ensemus/application/custom-objects';
import { createObjectRecordSchema } from '@ensemus/contracts/custom-objects';
import {
  checkImportMapping,
  guessImportMapping,
  importRecords,
  readImportFile,
  RECORD_IMPORT_LIMITS,
} from '@ensemus/domain/record-import';
import { errorCode } from '@ensemus/telemetry';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { readImportMapping, type ImportFormState } from '@/lib/record-import-form';
import { inWords } from './language';
import { createObjectOnce } from './object-api';
import { getRuntime } from './runtime';
import { requireTenantForAction } from './tenant';

const confirmSchema = z.object({
  csv: z.string(),
  requestKey: idSchema,
  layout: z.coerce.number().int().positive(),
  classification: createObjectRecordSchema.shape.classification.unwrap(),
  intent: z.enum(['all', 'rest']),
});

/** The words of a file, or null when it is not UTF-8 text: a workbook, or a CSV in an older encoding. */
async function textOf(file: File): Promise<string | null> {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    return null;
  }
}

/**
 * Both steps of an import. The first reads the file and shows it; nothing is kept on the server. The second sends
 * the same text back with the chosen columns, and everything is read and checked again from that text.
 */
export async function importRecordsAction(
  state: ImportFormState,
  form: FormData,
): Promise<ImportFormState> {
  const revision = (state.revision ?? 0) + 1;
  const organizationId = idSchema.parse(form.get('organizationId'));
  let tenant: Awaited<ReturnType<typeof requireTenantForAction>> | undefined;
  let kept: ImportFormState = {};
  let path: string;
  try {
    tenant = await requireTenantForAction(organizationId);
    const { database, context } = tenant;
    const typeId = idSchema.safeParse(form.get('typeId'));
    if (!typeId.success) throw new AppError('INVALID_INPUT');
    const type = await getObjectType(database, context, typeId.data);
    if (type.state !== 'active') throw new AppError('OBJECT_TYPE_ARCHIVED');

    if (form.get('intent') === 'read') {
      const file = form.get('file');
      if (!(file instanceof File) || file.size === 0) return { problem: 'NO_FILE', revision };
      if (file.size > RECORD_IMPORT_LIMITS.maxBytes) return { problem: 'TOO_LARGE', revision };
      const csv = await textOf(file);
      if (csv === null) return { problem: 'NOT_TEXT', revision };
      const read = readImportFile(csv);
      if (!read.ok) return { problem: read.problem, revision };
      const { header, rows } = read.file;
      return {
        revision,
        read: {
          csv,
          header,
          preview: rows.slice(0, RECORD_IMPORT_LIMITS.previewRows),
          total: rows.length,
          mapping: guessImportMapping(header, type.fields),
          classification: 'restricted',
          requestKey: randomUUID(),
          layout: type.currentVersionNumber,
        },
      };
    }

    const sent = confirmSchema.safeParse(Object.fromEntries(form));
    if (!sent.success) throw new AppError('INVALID_INPUT');
    const { csv, requestKey, layout, classification, intent } = sent.data;
    const read = readImportFile(csv);
    if (!read.ok) return { problem: read.problem, revision };
    const chosen = readImportMapping(form, type.fields);
    const mapping = chosen && checkImportMapping(chosen, read.file.header, type.fields);
    if (!mapping) throw new AppError('INVALID_INPUT');
    kept = {
      read: {
        csv,
        header: read.file.header,
        preview: read.file.rows.slice(0, RECORD_IMPORT_LIMITS.previewRows),
        total: read.file.rows.length,
        mapping,
        classification,
        requestKey,
        layout,
      },
    };
    const { ready, refused } = importRecords(read.file, mapping, type.fields);
    // Nothing is imported until every row is good, or the person has seen the list and chosen to leave them out.
    if (ready.length === 0 || (refused.length > 0 && intent !== 'rest'))
      return { ...kept, refused, ready: ready.length, revision };
    const input = {
      typeId: type.id,
      typeVersionNumber: layout,
      classification,
      records: ready.map(({ displayName, attributes }) => ({ displayName, attributes })),
    };
    await createObjectOnce(database, context, requestKey, 'object-record-import', input, (db) =>
      importObjectRecords(db, context, input),
    );
    path = `/o/${organizationId}/objects/types/${type.id}?imported=${ready.length}&sort=-created`;
    revalidatePath(`/o/${organizationId}/objects`, 'layout');
  } catch (error) {
    if (tenant && isAuditedRefusal(error))
      await auditRefusal(tenant.database, tenant.context, {
        surface: 'web',
        code: refusalCode(error),
      }).catch((e) => getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(e) }));
    if (!(error instanceof AppError)) throw error;
    return inWords({ ...kept, code: error.code, revision });
  }
  redirect(path);
}
