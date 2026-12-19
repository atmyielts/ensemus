'use server';

// Document templates (ADR-066). The person is resolved again from the session. A filled draft is saved as an
// ordinary file on a piece of work, through the same path and rules as any upload.
import { AppError, addArtifact, canonicalId } from '@ensemus/application';
import {
  DOCUMENT_FIELDS,
  DOCUMENT_KINDS,
  DOCUMENT_LANGUAGES,
  documentFileName,
  renderDocument,
  type DocumentKind,
  type DocumentLanguage,
  type DocumentValues,
} from '@ensemus/domain/document-templates';
import { errorCode } from '@ensemus/telemetry';
import { redirect } from 'next/navigation';
import { getRuntime, getStore } from './runtime';
import { requireTenant } from './tenant';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

export async function saveDocumentAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const kind = text(form, 'kind') as DocumentKind;
  const language = text(form, 'language') as DocumentLanguage;
  let target: string;
  try {
    if (!DOCUMENT_KINDS.includes(kind) || !DOCUMENT_LANGUAGES.includes(language))
      throw new AppError('INVALID_INPUT');
    const values: DocumentValues = {};
    for (const field of DOCUMENT_FIELDS) values[field] = text(form, field);
    const workUnitId = idOf(form, 'workUnitId');
    const { text: body } = renderDocument(kind, language, values);
    await addArtifact(database, getStore(), context, {
      workUnitId,
      name: documentFileName(kind, language, new Date().toISOString().slice(0, 10)),
      mimeType: 'text/plain; charset=utf-8',
      body: Buffer.from(body, 'utf8'),
    });
    target = `/o/${organizationId}/work/${workUnitId}`;
  } catch (error) {
    getRuntime().log.info('documents.save_refused', { errorCode: errorCode(error) });
    target = `/o/${organizationId}/automation/documents?error=${error instanceof AppError ? error.code : 'INVALID_INPUT'}`;
  }
  redirect(target);
}
