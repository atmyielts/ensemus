'use server';

// Switching assistants on from one page (ADR-080). Every button calls the same services as the Studio's own
// pages, as the person resolved again from the session, and comes back here to show what is next.
import {
  AppError,
  auditRefusal,
  canonicalId,
  isAuditedRefusal,
  refusalCode,
} from '@ensemus/application';
import { setBudget } from '@ensemus/application/ai-budget';
import {
  approveEveryonesAssistant,
  getAssistantSetup,
  prepareEveryonesAssistant,
} from '@ensemus/application/assistant-setup';
import {
  getAssistantSettings,
  setAssistantSettings,
} from '@ensemus/application/personal-assistant';
import { publishApproved, requestAgentEvaluation } from '@ensemus/application/publish-reviews';
import { usdToMicros } from '@ensemus/domain/ai';
import { errorCode } from '@ensemus/telemetry';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { stepUpPath } from '@/lib/step-up';
import { redirectForSsoRefusal } from './interactive-refusal';
import { webProductPorts } from './product-ports';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));

type Tenant = Awaited<ReturnType<typeof requireTenant>>;

async function step(form: FormData, change: (tenant: Tenant) => Promise<string | void>) {
  const organizationId = idOf(form, 'organizationId');
  const tenant = await requireTenant(organizationId);
  const back = `/o/${organizationId}/settings/assistant`;
  let target = `${back}#setup`;
  try {
    const query = await change(tenant);
    if (query) target = `${back}?${query}`;
  } catch (error) {
    const { log } = getRuntime();
    if (isAuditedRefusal(error))
      await auditRefusal(tenant.database, tenant.context, {
        code: refusalCode(error),
        surface: 'web',
      }).catch((failure: unknown) =>
        log.error('audit.refusal_failed', { errorCode: errorCode(failure) }),
      );
    redirectForSsoRefusal(error);
    if (!(error instanceof AppError)) log.error('action.failed', { errorCode: errorCode(error) });
    const code = error instanceof AppError ? error.code : 'UNEXPECTED';
    target =
      code === 'RESTORE_PENDING'
        ? '/restoring'
        : code === 'MFA_REQUIRED'
          ? stepUpPath(organizationId, back)
          : `${back}?error=${code}`;
  }
  revalidatePath(`/o/${organizationId}`, 'layout');
  redirect(target);
}

const amountIn = (form: FormData) => {
  try {
    return usdToMicros(text(form, 'limitUsd').trim());
  } catch {
    throw new AppError('INVALID_INPUT');
  }
};

export async function setMonthlyLimitAction(form: FormData) {
  await step(form, async ({ context, database }) => {
    await setBudget(database, context, {
      scope: 'organization',
      agent_version_id: null,
      period: new Date().toISOString().slice(0, 7),
      limit_micros: amountIn(form),
    });
  });
}

export async function prepareAssistantAction(form: FormData) {
  await step(form, ({ context, database }) =>
    prepareEveryonesAssistant(
      database,
      context,
      webProductPorts(),
      // Not asked again once the assistant has one.
      form.has('limitUsd') ? { maxCostMicros: amountIn(form) } : {},
    ),
  );
}

export async function approveAssistantAction(form: FormData) {
  await step(form, ({ context, database, actor }) =>
    approveEveryonesAssistant(
      database,
      context,
      webProductPorts(),
      { sessionId: actor.sessionId },
      { specSha256: text(form, 'shownHash') },
    ),
  );
}

export async function checkAssistantAction(form: FormData) {
  await step(form, async ({ context, database }) => {
    const { review } = await getAssistantSetup(database, context, webProductPorts());
    if (review?.status !== 'approved') throw new AppError('REVIEW_NOT_APPROVED');
    await requestAgentEvaluation(database, context, { reviewId: review.id });
  });
}

/** Publishes it if it is not published yet, then makes it everyone's. The company's other choices stay. */
export async function giveAssistantToEveryoneAction(form: FormData) {
  await step(form, async ({ context, database, actor }) => {
    const ports = webProductPorts();
    let setup = await getAssistantSetup(database, context, ports);
    if (!setup.publishedDefinitionId) {
      if (!setup.review) throw new AppError('REVIEW_NOT_APPROVED');
      await publishApproved(
        database,
        context,
        ports,
        { sessionId: actor.sessionId },
        { reviewId: setup.review.id, expectedVersion: setup.review.version },
      );
      setup = await getAssistantSetup(database, context, ports);
    }
    const { selfApproveEmail, voiceTyping } = await getAssistantSettings(database, context);
    await setAssistantSettings(database, context, {
      definitionId: setup.publishedDefinitionId,
      selfApproveEmail,
      voiceTyping,
    });
    return 'saved=1';
  });
}
