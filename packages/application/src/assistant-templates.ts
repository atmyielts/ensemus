// Ready-made department assistants (ADR-055). Installing one makes an unpublished assistant draft, through
// the Studio's own path, and its starter rules, paused, through the rules' own path. Nothing runs until
// people review, budget and publish the draft and turn the rules on. Removing one archives the draft and
// deletes the rules; a version already published goes on working, as archiving any draft leaves it.
import {
  assistantInstalls,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import {
  ASSISTANT_TEMPLATES,
  findAssistantTemplate,
  templateRole,
  type AssistantTemplate,
} from '@ensemus/domain/assistant-templates';
import { can } from '@ensemus/domain/policy';
import { and, eq } from 'drizzle-orm';
import { createRule, removeRule } from './automation-rules';
import { AppError } from './errors';
import { archiveAgentDraft, createAgentDraft, getAgentDraft } from './product/agent-drafts';
import type { ProductPorts } from './product/ports';

function assertAdmin(context: TenantContext) {
  if (context.actorType !== 'user' || !can(context.role, 'member.manage'))
    throw new AppError('FORBIDDEN');
}

export type TemplateView = {
  template: AssistantTemplate;
  installed: { id: string; agentDraftId: string | null; ruleCount: number } | null;
};

export async function listAssistantTemplates(
  database: AppDatabase,
  context: TenantContext,
): Promise<TemplateView[]> {
  assertAdmin(context);
  const installs = await withTenantTx(database, context, (tx) =>
    tx.select().from(assistantInstalls).where(eq(assistantInstalls.status, 'installed')),
  );
  return ASSISTANT_TEMPLATES.map((template) => {
    const found = installs.find((install) => install.templateKey === template.key);
    return {
      template,
      installed: found
        ? { id: found.id, agentDraftId: found.agentDraftId, ruleCount: found.ruleIds.length }
        : null,
    };
  });
}

async function undo(
  database: AppDatabase,
  context: TenantContext,
  made: { draftId: string | null; ruleIds: string[] },
) {
  for (const id of made.ruleIds) await removeRule(database, context, id).catch(() => undefined);
  if (made.draftId) {
    const draft = await getAgentDraft(database, context, made.draftId).catch(() => null);
    if (draft && draft.status !== 'archived')
      await archiveAgentDraft(database, context, {
        draftId: draft.id,
        expectedVersion: draft.version,
      }).catch(() => undefined);
  }
}

/** Installs one template. The person installing it owns the draft and the rules act as them. */
export async function installAssistantTemplate(
  database: AppDatabase,
  context: TenantContext,
  ports: ProductPorts,
  key: string,
): Promise<{ installId: string; agentDraftId: string }> {
  assertAdmin(context);
  const template = findAssistantTemplate(key);
  if (!template) throw new AppError('NOT_FOUND');
  // The record first, so a second install at the same moment is refused by the database.
  let installId: string;
  try {
    const [row] = await withTenantTx(database, context, (tx) =>
      tx
        .insert(assistantInstalls)
        .values({
          organizationId: context.organizationId,
          templateKey: template.key,
          templateVersion: template.version,
          installedByMembershipId: context.membershipId,
        })
        .returning({ id: assistantInstalls.id }),
    );
    installId = row!.id;
  } catch (error) {
    if ((error as { code?: string })?.code === '23505') throw new AppError('ALREADY_INSTALLED');
    throw error;
  }
  const made: { draftId: string | null; ruleIds: string[] } = { draftId: null, ruleIds: [] };
  try {
    const draft = await createAgentDraft(database, context, ports, {
      name: template.name,
      answers: {
        ...template.answers,
        role: templateRole(template),
        boundaries: [...template.answers.boundaries],
        toolIds: [...template.answers.toolIds],
        dataClasses: [...template.answers.dataClasses],
        knowledgeSourceIds: [],
        ownerMembershipId: context.membershipId,
      },
    });
    made.draftId = draft.id;
    for (const rule of template.starterRules) {
      const { id } = await createRule(
        database,
        context,
        { name: `${template.name}: ${rule.name}`.slice(0, 80), definition: rule.definition },
        { startPaused: true },
      );
      made.ruleIds.push(id);
    }
    await withTenantTx(database, context, (tx) =>
      tx
        .update(assistantInstalls)
        .set({ agentDraftId: made.draftId, ruleIds: made.ruleIds })
        .where(eq(assistantInstalls.id, installId)),
    );
    return { installId, agentDraftId: draft.id };
  } catch (error) {
    await undo(database, context, made);
    await markRemoved(database, context, installId);
    throw error;
  }
}

function markRemoved(database: AppDatabase, context: TenantContext, installId: string) {
  return withTenantTx(database, context, (tx) =>
    tx
      .update(assistantInstalls)
      .set({ status: 'removed', removedAt: new Date() })
      .where(and(eq(assistantInstalls.id, installId), eq(assistantInstalls.status, 'installed'))),
  );
}

/** Removes an install: its draft is archived and its starter rules deleted. */
export async function removeAssistantTemplate(
  database: AppDatabase,
  context: TenantContext,
  key: string,
): Promise<void> {
  assertAdmin(context);
  const [install] = await withTenantTx(database, context, (tx) =>
    tx
      .select()
      .from(assistantInstalls)
      .where(
        and(eq(assistantInstalls.templateKey, key), eq(assistantInstalls.status, 'installed')),
      ),
  );
  if (!install) throw new AppError('NOT_FOUND');
  await undo(database, context, { draftId: install.agentDraftId, ruleIds: install.ruleIds });
  await markRemoved(database, context, install.id);
}
