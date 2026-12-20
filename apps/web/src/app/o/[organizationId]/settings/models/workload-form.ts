import { AppError, idSchema } from '@ensemus/application';
import {
  approveModelWorkloadSchema,
  requestModelQualificationSchema,
} from '@ensemus/contracts/knowledge-models';
import type {
  ModelQualificationView,
  ModelWorkloadApprovalView,
} from '@ensemus/application/knowledge/model-jobs';
import type { Language } from '../../../../../lib/i18n';
import { numberText } from '../../../../../lib/moment-words';
import { ENGLISH, phrase, phrases, type Text } from '../../../../../lib/text';

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
};
const integer = (form: FormData, key: string) => {
  const value = text(form, key);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)))
    throw new AppError('INVALID_INPUT');
  return Number(value);
};
const idOf = (form: FormData, key: string, optional = false) => {
  const raw = text(form, key);
  if (optional && !raw) return null;
  const parsed = idSchema.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return parsed.data;
};
const values = (form: FormData, key: string) =>
  form.getAll(key).map((value) => {
    if (typeof value !== 'string') throw new AppError('INVALID_INPUT');
    return value;
  });
const bounds = (form: FormData) => ({
  maxCalls: integer(form, 'maxCalls'),
  maxInputTokens: integer(form, 'maxInputTokens'),
  maxOutputTokens: integer(form, 'maxOutputTokens'),
  maxTotalTokens: integer(form, 'maxTotalTokens'),
  maxCostMicros: integer(form, 'maxCostMicros'),
  timeoutSeconds: integer(form, 'timeoutSeconds'),
});
export function qualificationFromForm(form: FormData) {
  const parsed = requestModelQualificationSchema.safeParse({
    profileId: idOf(form, 'profileId'),
    expectedProfileVersion: integer(form, 'version'),
    purpose: text(form, 'purpose'),
    dimension: text(form, 'dimension') ? integer(form, 'dimension') : null,
    vectorSpaceVersion: text(form, 'vectorSpaceVersion') || null,
    requestKey: idOf(form, 'requestKey'),
    bounds: bounds(form),
  });
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return parsed.data;
}
export function workloadFromForm(form: FormData) {
  const parsed = approveModelWorkloadSchema.safeParse({
    kind: text(form, 'kind'),
    scope: text(form, 'scope'),
    sourceId: idOf(form, 'sourceId', true),
    connectionId: idOf(form, 'connectionId', true),
    purposes: values(form, 'purposes'),
    qualificationIds: values(form, 'qualificationIds'),
    maxClassification: text(form, 'maxClassification'),
    bounds: bounds(form),
    expiresAt: text(form, 'expiresAt'),
    requestKey: idOf(form, 'requestKey'),
  });
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return parsed.data;
}
export const PURPOSE_LABEL = phrases({
  embed: 'Semantic indexing',
  rerank: 'Search ranking',
  answer: 'Grounded answers',
});
export const WORKLOAD_LABEL: Record<string, string> = phrases({
  document_embed: 'Index documents',
  query: 'Semantic search',
  answer: 'Answer a question',
  agent_context: 'Agent evidence',
});
/** What an approval covers. English keeps the bare word the page always showed. */
const SCOPE_LABEL: Record<string, string> = phrases({
  organization: 'The whole company',
  source: 'One source',
  connection: 'One connection',
});
export const scopeText = (scope: string, t: Text = ENGLISH) =>
  t.language === 'en' ? scope : t(SCOPE_LABEL[scope] ?? scope);
/** A limit's figure. English keeps the digits as they were typed. */
export const limitText = (value: number, language: Language = 'en') =>
  language === 'en' ? String(value) : numberText(value, language);
export function qualificationState(
  q: Pick<ModelQualificationView, 'state' | 'current' | 'usable' | 'job'>,
  t: Text = ENGLISH,
) {
  if (q.job?.unknownOutcome)
    return {
      label: t('Outcome unknown'),
      detail: t('A paid attempt has no confirmed outcome. It is not retried automatically.'),
      tone: 'unknown',
    };
  if (!q.current)
    return {
      label: t('Earlier profile version'),
      detail: t('This evidence cannot authorize the current profile version.'),
      tone: '',
    };
  if (q.usable)
    return {
      label: t('Qualified'),
      detail: t('The exact capability and current profile version passed.'),
      tone: 'done',
    };
  if (q.state === 'passed')
    return {
      label: t('Unavailable', undefined, 'model'),
      detail: t('The evidence passed, but this model is not active.'),
      tone: '',
    };
  if (q.job?.state === 'refused' || q.job?.state === 'fenced')
    return {
      label: t('Refused'),
      detail: t(
        'No qualification was granted. Review the recorded refusal before making a new request.',
      ),
      tone: 'attention',
    };
  if (q.state === 'failed')
    return {
      label: t('Failed', undefined, 'test'),
      detail: t('The capability did not pass. No workload is authorized by this evidence.'),
      tone: 'bad',
    };
  return {
    label: q.job?.state === 'running' ? t('In progress', undefined, 'test') : t('Queued'),
    detail: t('Waiting for a confirmed worker result. Queueing is not qualification.'),
    tone: 'active',
  };
}
export function workloadState(
  a: Pick<ModelWorkloadApprovalView, 'revokedAt' | 'expiresAt' | 'qualifications'>,
  now = Date.now(),
) {
  if (a.revokedAt) return phrase('Revoked');
  if (new Date(a.expiresAt).getTime() <= now) return phrase('Expired');
  if (!a.qualifications.length || a.qualifications.some((q) => !q.usable))
    return phrase('Model evidence unavailable');
  return phrase('Approved within limits');
}
