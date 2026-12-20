import { randomUUID } from 'node:crypto';
import { getAgentDraft, getAgentDraftChoices } from '@ensemus/application/agent-drafts';
import { ActionLink, BackLink, Empty, PageHead } from '@/components/ui';
import { listSkillsForAgents } from '@ensemus/application/ai-agent-skills';
import { ClientWords } from '@/components/client-words';
import { AgentForm } from '@/components/studio/agent-form';
import { abilityWords } from '@/components/studio/tool-words';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
import { webProductPorts } from '@/server/product-ports';
export const generateMetadata = titled('Edit assistant draft');
export default async function EditAgentPage({
  params,
}: {
  params: Promise<{ organizationId: string; draftId: string }>;
}) {
  const t = await getText();
  const { organizationId, draftId } = await params,
    { database, context } = await requireStudio(organizationId),
    draft = await studioRead(getAgentDraft(database, context, draftId)),
    [choices, tools, skills] = await Promise.all([
      studioRead(
        getAgentDraftChoices(
          database,
          context,
          draft.ownerMembershipId,
          draft.answers.knowledgeSourceIds,
        ),
      ),
      webProductPorts().toolCatalog.list(context),
      studioRead(listSkillsForAgents(database, context)),
    ]);
  return (
    <>
      <BackLink href={`/o/${organizationId}/studio/agents/${draft.id}`}>{draft.name}</BackLink>
      <PageHead
        title={t('Edit assistant draft')}
        description={t(
          'Saving changes closes any open review, so it will need a new rehearsal. Published versions and work already under way stay as they are.',
        )}
      />
      {draft.status === 'archived' ? (
        <Empty
          title={t('This draft is archived')}
          action={
            <ActionLink href={`/o/${organizationId}/studio/agents/new`} variant="secondary">
              {t('Create a new assistant')}
            </ActionLink>
          }
        >
          {t('An archived draft can be read but not changed.')}
        </Empty>
      ) : draft.agentDefinitionId &&
        !choices.people.some((p) => p.id === draft.ownerMembershipId) ? (
        <Empty
          title={t('The responsible person is no longer active')}
          action={
            <ActionLink href={`/o/${organizationId}/studio/agents/new`} variant="secondary">
              {t('Create a separate assistant')}
            </ActionLink>
          }
        >
          {t(
            'A published assistant keeps its responsible person. To hand it to someone else, create a separate assistant.',
          )}
        </Empty>
      ) : (
        <ClientWords t={t} areas={['assistant-form']}>
          <AgentForm
            organizationId={organizationId}
            draft={draft}
            ownerMembershipId={context.membershipId}
            {...choices}
            tools={tools}
            skills={skills}
            requestKey={randomUUID()}
            abilities={abilityWords(tools, t)}
          />
        </ClientWords>
      )}
    </>
  );
}
