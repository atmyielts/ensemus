'use server';
import {
  AppError,
  idSchema,
  auditRefusal,
  isAuditedRefusal,
  refusalCode,
} from '@ensemus/application';
import * as objects from '@ensemus/application/custom-objects';
import {
  createObjectTypeSchema,
  createObjectRecordSchema,
  updateObjectRecordSchema,
} from '@ensemus/contracts/custom-objects';
import { errorCode } from '@ensemus/telemetry';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  objectText,
  objectFormValues,
  objectShapeInput,
  objectAttributeInput,
  type ObjectFormState,
} from '@/lib/object-input';
import { messageFor } from '@/lib/messages';
import { stepUpPath } from '@/lib/step-up';
import { objectEditorRows, withGeneratedObjectKeys } from '@/lib/object-editor';
import { OBJECT_LIMITS, attributeFromText } from '@ensemus/domain/custom-object';
import { canProduct } from '@ensemus/domain/product-policy';
import { TABLE_TEMPLATES, templateShape } from '@/lib/table-templates';
import { getText, inWords } from './language';
import { requireTenantForAction } from './tenant';
import { getRuntime } from './runtime';
import { createObjectOnce } from './object-api';
const identifier = (f: FormData, key: string) => {
  const parsed = idSchema.safeParse(objectText(f, key));
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return parsed.data;
};
const version = (f: FormData) => {
  const raw = objectText(f, 'version');
  if (!/^[1-9]\d{0,9}$/.test(raw) || Number(raw) > 2147483647) throw new AppError('INVALID_INPUT');
  return Number(raw);
};
type Tenant = Awaited<ReturnType<typeof requireTenantForAction>>;
async function run(
  state: ObjectFormState,
  form: FormData,
  effect: (t: Tenant, org: string) => Promise<string | ObjectFormState>,
): Promise<ObjectFormState> {
  const org = identifier(form, 'organizationId');
  let tenant: Tenant | undefined, path: string;
  try {
    tenant = await requireTenantForAction(org);
    const outcome = await effect(tenant, org);
    if (typeof outcome !== 'string') return outcome;
    path = outcome;
    revalidatePath(`/o/${org}/objects`, 'layout');
  } catch (error) {
    if (tenant && isAuditedRefusal(error))
      await auditRefusal(tenant.database, tenant.context, {
        surface: 'web',
        code: refusalCode(error),
      }).catch((e) => getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(e) }));
    if (
      error instanceof AppError &&
      (error.code === 'MFA_REQUIRED' || error.code === 'SSO_REQUIRED')
    ) {
      const record = objectText(form, 'recordId');
      return inWords({
        code: error.code,
        values: objectFormValues(form),
        revision: (state.revision ?? 0) + 1,
        reauthHref:
          error.code === 'SSO_REQUIRED'
            ? '/sign-in/sso'
            : stepUpPath(
                org,
                record && idSchema.safeParse(record).success
                  ? `/o/${org}/objects/records/${record}`
                  : `/o/${org}/objects`,
              ),
      });
    }
    if (!(error instanceof AppError)) throw error;
    return inWords({
      code: error.code,
      values: objectFormValues(form),
      revision: (state.revision ?? 0) + 1,
    });
  }
  redirect(path);
}
export async function saveObjectTypeAction(state: ObjectFormState, form: FormData) {
  return run(state, form, async ({ database, context }, org) => {
    const typeId = objectText(form, 'typeId'),
      intent = objectText(form, 'intent') || 'save';
    if (intent === 'add-field' || intent === 'add-relation') {
      if (!canProduct(context.role, 'object_type.manage')) throw new AppError('FORBIDDEN');
      const current = typeId
        ? await objects.getObjectType(database, context, identifier(form, 'typeId'))
        : null;
      const values = objectFormValues(form),
        rows = objectEditorRows(
          values,
          current?.fields.length ?? 1,
          current?.relations.length ?? 0,
        );
      if (
        (intent === 'add-field' && rows.fields >= OBJECT_LIMITS.maxFields) ||
        (intent === 'add-relation' && rows.relations >= OBJECT_LIMITS.maxRelations)
      )
        throw new AppError('INVALID_INPUT');
      return {
        values: {
          ...values,
          fieldRows: String(rows.fields + (intent === 'add-field' ? 1 : 0)),
          relationRows: String(rows.relations + (intent === 'add-relation' ? 1 : 0)),
        },
        notice: intent === 'add-field' ? ('field_added' as const) : ('relation_added' as const),
        revision: (state.revision ?? 0) + 1,
      };
    }
    if (intent !== 'save') throw new AppError('INVALID_INPUT');
    const shape = objectShapeInput(withGeneratedObjectKeys(form));
    if (typeId) {
      await objects.addObjectTypeVersion(database, context, {
        typeId: identifier(form, 'typeId'),
        expectedVersion: version(form),
        ...shape,
      });
      return `/o/${org}/objects/types/${identifier(form, 'typeId')}?saved=1`;
    }
    const parsed = createObjectTypeSchema.safeParse({
      slug:
        objectText(form, 'slug') || `record_${identifier(form, 'requestKey').replaceAll('-', '')}`,
      display_name: objectText(form, 'displayName'),
      classification: objectText(form, 'classification'),
      ...shape,
    });
    if (!parsed.success) throw new AppError('OBJECT_SCHEMA_INVALID');
    const input = {
      slug: parsed.data.slug,
      displayName: parsed.data.display_name,
      classification: parsed.data.classification,
      ...shape,
    };
    const saved = await createObjectOnce(
      database,
      context,
      identifier(form, 'requestKey'),
      'object-type',
      input,
      (db) => objects.createObjectType(db, context, input),
    );
    const t = await objects.getObjectType(database, context, saved);
    return `/o/${org}/objects/types/${t.id}`;
  });
}
export async function saveObjectRecordAction(state: ObjectFormState, form: FormData) {
  return run(state, form, async ({ database, context }, org) => {
    const recordId = objectText(form, 'recordId'),
      typeId = identifier(form, 'typeId');
    const shape = recordId
      ? await objects.getObjectRecordShape(database, context, identifier(form, 'recordId'))
      : await objects.getObjectType(database, context, typeId);
    const input = {
      display_name: objectText(form, 'displayName'),
      classification: objectText(form, 'classification'),
      attributes: objectAttributeInput(form, shape.fields),
    };
    const parsed = (recordId ? updateObjectRecordSchema : createObjectRecordSchema).safeParse(
      input,
    );
    if (!parsed.success) throw new AppError('OBJECT_RECORD_INVALID');
    // IDs/version/schema are rechecked in the effect, never granted by the rendered form.
    const effect = {
      displayName: input.display_name,
      ...(parsed.data.classification ? { classification: parsed.data.classification } : {}),
      attributes: input.attributes,
    };
    const r = recordId
      ? await objects.updateObjectRecord(database, context, {
          recordId: identifier(form, 'recordId'),
          expectedVersion: version(form),
          ...effect,
        })
      : await objects.getObjectRecord(
          database,
          context,
          await createObjectOnce(
            database,
            context,
            identifier(form, 'requestKey'),
            'object-record',
            { typeId, ...effect },
            (db) => objects.createObjectRecord(db, context, { typeId, ...effect }),
          ),
        );
    return `/o/${org}/objects/records/${r.id}`;
  });
}
const cellInput = z.strictObject({
  organizationId: idSchema,
  recordId: idSchema,
  fieldKey: z.string().max(63),
  version: z.number().int().min(1).max(2147483647),
  value: z.string().max(OBJECT_LIMITS.maxTextLength),
});
/**
 * One value, changed in its cell (ADR-083). It is the same change as the record's own form makes: the service checks
 * the person, the version they read and the whole record again, so a cell can do nothing the form cannot.
 */
export async function saveRecordCellAction(
  raw: z.input<typeof cellInput>,
): Promise<{ ok: true; version: number } | { ok: false; code: string; message: string }> {
  const parsed = cellInput.safeParse(raw);
  const refuse = async (code: string) => ({
    ok: false as const,
    code,
    message: (await getText())(messageFor(code)),
  });
  if (!parsed.success) return refuse('OBJECT_RECORD_INVALID');
  const { organizationId, recordId, fieldKey, version: expectedVersion, value } = parsed.data;
  let tenant: Tenant | undefined;
  try {
    tenant = await requireTenantForAction(organizationId);
    const { database, context } = tenant;
    const [record, { fields }] = await Promise.all([
      objects.getObjectRecord(database, context, recordId),
      objects.getObjectRecordShape(database, context, recordId),
    ]);
    const field = fields.find(({ key }) => key === fieldKey);
    const read = field && attributeFromText(field, value.trim());
    if (!field || !read?.ok) throw new AppError('OBJECT_RECORD_INVALID');
    const { [field.key]: _before, ...others } = record.attributes;
    const saved = await objects.updateObjectRecord(database, context, {
      recordId,
      expectedVersion,
      attributes: read.value === undefined ? others : { ...others, [field.key]: read.value },
    });
    revalidatePath(`/o/${organizationId}/objects`, 'layout');
    return { ok: true, version: saved.version };
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    if (tenant && isAuditedRefusal(error))
      await auditRefusal(tenant.database, tenant.context, {
        surface: 'web',
        code: refusalCode(error),
      }).catch((e) => getRuntime().log.error('audit.refusal_failed', { errorCode: errorCode(e) }));
    // Somebody else was first: the page behind the message shows what they wrote.
    if (error.code === 'VERSION_CONFLICT') revalidatePath(`/o/${organizationId}/objects`, 'layout');
    return refuse(error.code);
  }
}
/** A new row with only its name, for a table that asks for nothing more. */
export async function addRecordRowAction(form: FormData) {
  const typeId = identifier(form, 'typeId');
  const org = identifier(form, 'organizationId');
  const path = `/o/${org}/objects/types/${typeId}`;
  const state = await run({}, form, async ({ database, context }) => {
    const type = await objects.getObjectType(database, context, typeId);
    const input = {
      typeId,
      displayName: objectText(form, 'displayName'),
      attributes: {},
      classification: type.classification,
    };
    await createObjectOnce(
      database,
      context,
      identifier(form, 'requestKey'),
      'object-record',
      input,
      (db) => objects.createObjectRecord(db, context, input),
    );
    return `${path}?sort=-created`;
  });
  if (state.reauthHref) redirect(state.reauthHref);
  redirect(`${path}?error=${encodeURIComponent(state.code ?? 'INVALID_INPUT')}`);
}
/** One of the ready-made tables, made as the company's own type in the language of whoever asked for it. */
export async function createFromTemplateAction(form: FormData) {
  return native(form, async ({ database, context }, org) => {
    const template = TABLE_TEMPLATES.find(({ id }) => id === objectText(form, 'template'));
    if (!template) throw new AppError('INVALID_INPUT');
    const t = await getText();
    const requestKey = identifier(form, 'requestKey');
    const input = {
      slug: `record_${requestKey.replaceAll('-', '')}`,
      displayName: t(template.name),
      classification: 'internal' as const,
      fields: templateShape(template, t),
      relations: [],
    };
    const made = await createObjectOnce(database, context, requestKey, 'object-type', input, (db) =>
      objects.createObjectType(db, context, input),
    );
    return `/o/${org}/objects/types/${made}`;
  });
}
async function native(form: FormData, effect: (t: Tenant, org: string) => Promise<string>) {
  const state = await run({}, form, effect);
  if (state.reauthHref) redirect(state.reauthHref);
  const org = identifier(form, 'organizationId');
  redirect(`/o/${org}/objects?error=${encodeURIComponent(state.code ?? 'INVALID_INPUT')}`);
}
export async function deleteObjectRecordAction(form: FormData) {
  return native(form, async ({ database, context }, org) => {
    const typeId = identifier(form, 'typeId');
    await objects.deleteObjectRecord(database, context, {
      recordId: identifier(form, 'recordId'),
      expectedVersion: version(form),
    });
    return `/o/${org}/objects/types/${typeId}`;
  });
}
export async function raiseObjectTypeAction(form: FormData) {
  return native(form, async ({ database, context }, org) => {
    const parsed = createObjectTypeSchema.shape.classification.safeParse(
      objectText(form, 'classification'),
    );
    if (!parsed.success) throw new AppError('INVALID_INPUT');
    const t = await objects.raiseObjectTypeClassification(database, context, {
      typeId: identifier(form, 'typeId'),
      expectedVersion: version(form),
      classification: parsed.data,
    });
    return `/o/${org}/objects/types/${t.id}`;
  });
}
/** A refusal on a type's own page is shown there, beside the form that was refused. */
async function onType(
  form: FormData,
  effect: (t: Tenant, input: { typeId: string; expectedVersion: number }) => Promise<unknown>,
) {
  const typeId = identifier(form, 'typeId');
  const state = await run({}, form, async (t, org) => {
    await effect(t, { typeId, expectedVersion: version(form) });
    return `/o/${org}/objects/types/${typeId}`;
  });
  if (state.reauthHref) redirect(state.reauthHref);
  const org = identifier(form, 'organizationId');
  redirect(
    `/o/${org}/objects/types/${typeId}?error=${encodeURIComponent(state.code ?? 'INVALID_INPUT')}`,
  );
}
export async function renameObjectTypeAction(form: FormData) {
  return onType(form, ({ database, context }, input) => {
    const parsed = createObjectTypeSchema.shape.display_name.safeParse(
      objectText(form, 'displayName'),
    );
    if (!parsed.success) throw new AppError('INVALID_INPUT');
    return objects.renameObjectType(database, context, { ...input, displayName: parsed.data });
  });
}
export async function archiveObjectTypeAction(form: FormData) {
  return onType(form, ({ database, context }, input) => {
    if (objectText(form, 'confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    return objects.setObjectTypeArchived(database, context, { ...input, archived: true });
  });
}
export async function restoreObjectTypeAction(form: FormData) {
  return onType(form, ({ database, context }, input) =>
    objects.setObjectTypeArchived(database, context, { ...input, archived: false }),
  );
}
export async function linkObjectRecordsAction(form: FormData) {
  return native(form, async ({ database, context }, org) => {
    const fromRecordId = identifier(form, 'recordId');
    await objects.linkObjectRecords(database, context, {
      fromRecordId,
      toRecordId: identifier(form, 'toRecordId'),
      relationKey: objectText(form, 'relationKey'),
    });
    return `/o/${org}/objects/records/${fromRecordId}`;
  });
}
export async function unlinkObjectRecordsAction(form: FormData) {
  return native(form, async ({ database, context }, org) => {
    await objects.unlinkObjectRecords(database, context, {
      relationId: identifier(form, 'relationId'),
      fromRecordId: identifier(form, 'recordId'),
    });
    return `/o/${org}/objects/records/${identifier(form, 'recordId')}`;
  });
}
export async function retryObjectMigrationAction(form: FormData) {
  return native(form, async ({ database, context }, org) => {
    const input = {
      typeId: identifier(form, 'typeId'),
      migrationId: identifier(form, 'migrationId'),
      expectedTypeVersion: version(form),
    };
    const migrationId = await createObjectOnce(
      database,
      context,
      identifier(form, 'requestKey'),
      'object-migration-retry',
      input,
      (db) => objects.retryObjectMigration(db, context, input),
      202,
    );
    await objects.getObjectMigration(database, context, { typeId: input.typeId, migrationId });
    return `/o/${org}/objects/types/${input.typeId}`;
  });
}
