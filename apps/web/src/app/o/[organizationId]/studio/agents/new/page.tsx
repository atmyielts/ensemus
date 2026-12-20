import { randomUUID } from 'node:crypto';
import { getAgentDraftChoices } from '@ensemus/application/agent-drafts';
import { BackLink, PageHead } from '@/components/ui';
import { listSkillsForAgents } from '@ensemus/application/ai-agent-skills';
import { ClientWords } from '@/components/client-words';
import { AgentForm } from '@/components/studio/agent-form';
import { abilityWords } from '@/components/studio/tool-words';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
import { webProductPorts } from '@/server/product-ports';
export const generateMetadata = titled('Create assistant');
export default async function NewAgentPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireStudio(organizationId),
    [choices, tools, skills] = await Promise.all([
      studioRead(getAgentDraftChoices(database, context)),
      webProductPorts().toolCatalog.list(context),
      studioRead(listSkillsForAgents(database, context)),
    ]);
  return (
    <>
      <BackLink href={`/o/${organizationId}/studio/agents`}>{t('Assistant drafts')}</BackLink>
      <PageHead
        title={t('Create assistant')}
        description={t(
          'Describe the help your team needs in plain words. You can change everything later, and nothing runs until it has been rehearsed and reviewed.',
        )}
      />
      <ClientWords t={t} areas={['assistant-form']}>
        <AgentForm
          organizationId={organizationId}
          ownerMembershipId={context.membershipId}
          {...choices}
          tools={tools}
          skills={skills}
          requestKey={randomUUID()}
          abilities={abilityWords(tools, t)}
        />
      </ClientWords>
    </>
  );
}
