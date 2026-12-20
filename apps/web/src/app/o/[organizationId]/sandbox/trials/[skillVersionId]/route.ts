import { randomUUID } from 'node:crypto';
import {
  AppError,
  getSkillVersionReview,
  idSchema,
  refusalFromDatabase,
} from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import { SANDBOX_INPUT_MAX_BYTES, sandboxAcceptsClassification } from '@ensemus/domain/sandbox';
import { z } from 'zod';
import { messageFor } from '@/lib/messages';
import { phrases } from '@/lib/text';
import { readBoundedBody } from '@/lib/webhook-limiter';
import { apiRoute } from '@/server/api';
import { getText } from '@/server/language';
import { getSkillFeatureGate } from '@/server/skill-runtime';
import { queueSandboxTrial, trialDraft, type SandboxTrialFormState } from '../../trial-submission';

const params = z.object({ organizationId: idSchema, skillVersionId: idSchema });
const labels = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
} as const);
const formBytes = SANDBOX_INPUT_MAX_BYTES * 3 + 1024;

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function retryForm(
  organizationId: string,
  skillVersionId: string,
  requestToken: string,
  classifications: readonly (keyof typeof labels)[],
  state: SandboxTrialFormState,
  status: 408 | 413 | 422,
) {
  const t = await getText();
  const classification =
    state.classification && classifications.includes(state.classification)
      ? state.classification
      : classifications.includes('internal')
        ? 'internal'
        : 'public';
  const options = classifications.map(
    (value) =>
      `<option value="${value}"${value === classification ? ' selected' : ''}>${escapeHtml(t(labels[value]))}</option>`,
  );
  const error = t(
    state.invalidJson ? 'Enter valid JSON.' : messageFor(state.code ?? 'INVALID_INPUT'),
  );
  const words = {
    title: escapeHtml(t('Sandbox trial')),
    version: escapeHtml(t('Skill version')),
    classification: escapeHtml(t('Input classification')),
    input: escapeHtml(t('JSON input')),
    hint: escapeHtml(t('Use JSON that matches this version’s input schema. Maximum 1 MiB.')),
    run: escapeHtml(t('Run trial')),
  };
  return new Response(
    `<!doctype html>
<html lang="${t.language}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${words.title} | Ensemus</title>
<style>
:root{color-scheme:light dark}
body{margin:0;font:1rem/1.5 system-ui,sans-serif}
main{box-sizing:border-box;margin:auto;max-width:36rem;padding:1.25rem}
form, label{display:grid;gap:.5rem} form{gap:1rem}
select,textarea,button{box-sizing:border-box;font:inherit;padding:.6rem}
textarea{width:100%;resize:vertical;font-family:monospace}
button{width:100%}
[aria-invalid="true"]{border:1px solid #bd5344}
</style></head>
<body><main>
<a href="/o/${organizationId}/skills/versions/${skillVersionId}">${words.version}</a>
<h1>${words.title}</h1>
<p id="trial-error" role="alert">${escapeHtml(error)}</p>
<form method="post" action="/o/${organizationId}/sandbox/trials/${skillVersionId}">
<input type="hidden" name="requestToken" value="${requestToken}">
<label for="classification">${words.classification}</label>
<select id="classification" name="classification">${options.join('')}</select>
<label for="input">${words.input}</label>
<textarea id="input" name="input" required rows="6" spellcheck="false" autocapitalize="off" autocomplete="off"
  aria-describedby="${state.invalidJson ? 'trial-error input-hint' : 'input-hint'}"${state.invalidJson ? ' aria-invalid="true"' : ''}>
${escapeHtml(state.input ?? '{}')}</textarea>
<small id="input-hint">${words.hint}</small>
<button type="submit">${words.run}</button>
</form></main></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy':
          "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    },
  );
}

export const POST = apiRoute(params, async ({ request, context, database, params }) => {
  if (context.actorType !== 'user' || !can(context.role, 'sandbox.run'))
    throw new AppError('NOT_FOUND');
  if (!(await getSkillFeatureGate().isEnabled(context, 'sandbox')))
    throw new AppError('FEATURE_NOT_ENABLED');
  const { organizationId, skillVersionId } = params;
  const { version } = await getSkillVersionReview(database, context, skillVersionId);
  const maximum = version.maxClassification;
  if (version.executionKind !== 'sandbox' || !maximum) throw new AppError('NOT_FOUND');
  const classifications = (['public', 'internal', 'confidential'] as const).filter((value) =>
    sandboxAcceptsClassification(value, maximum),
  );
  if (classifications.length === 0) throw new AppError('NOT_FOUND');

  if (request.headers.get('content-type')?.split(';', 1)[0] !== 'application/x-www-form-urlencoded')
    return new Response(null, { status: 415 });
  const body = await readBoundedBody(request, { maxBytes: formBytes, deadlineMs: 15_000 });
  if (body.kind !== 'body') {
    const code = body.kind === 'too_large' ? 'SANDBOX_INPUT_TOO_LARGE' : 'INVALID_INPUT';
    return retryForm(
      organizationId,
      skillVersionId,
      randomUUID(),
      classifications,
      { code },
      body.kind === 'too_large' ? 413 : 408,
    );
  }
  const form = new URLSearchParams(new TextDecoder().decode(body.bytes));
  const token = idSchema.safeParse(form.get('requestToken'));
  const result = await queueSandboxTrial(
    database,
    context,
    skillVersionId,
    form.get('requestToken'),
    form,
  ).catch((error: unknown) => {
    const refusal = error instanceof AppError ? error : refusalFromDatabase(error);
    if (!refusal || refusal.code === 'NOT_FOUND' || refusal.code === 'RESTORE_PENDING') throw error;
    return { state: { ...trialDraft(form), code: refusal.code } };
  });
  if ('runId' in result) {
    return new Response(null, {
      status: 303,
      headers: { Location: `/o/${organizationId}/sandbox/runs/${result.runId}` },
    });
  }
  const retryToken =
    token.success && result.state.code !== 'IDEMPOTENCY_KEY_REUSED' ? token.data : randomUUID();
  return retryForm(organizationId, skillVersionId, retryToken, classifications, result.state, 422);
});
