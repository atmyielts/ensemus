import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { randomUUID } from 'node:crypto';
import { listRunnableAgents } from '@ensemus/application/ai-run-control';
import { can } from '@ensemus/domain/policy';
import { SubmitButton } from '@/components/submit-button';
import { NoAssistantYet } from '@/components/assistant/no-assistant-yet';
import { BackLink, ErrorNotice, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireStudio } from '@/server/studio-pages';
import { describeWorkflowAction } from './actions';

export const generateMetadata = titled('Describe a workflow');

export default async function DescribeWorkflowPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error } = await searchParams;
  const { database, context } = await requireStudio(organizationId);
  const mayRun = can(context.role, 'agent.run');
  const agents = mayRun ? await listRunnableAgents(database, context) : [];
  return (
    <>
      <BackLink href={`/o/${organizationId}/studio/workflows`}>{t('Workflow drafts')}</BackLink>
      <PageHead
        title={t('Describe a workflow')}
        description={t(
          'Say how the process goes in your own words. An assistant writes the steps as a draft file, and you choose whether to make it a workflow draft.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <Card asChild>
        <section className="card" aria-labelledby="describe-heading">
          <h2 id="describe-heading">{t('The process')}</h2>
          {!mayRun ? (
            <p className="muted">
              {t(
                'You can build workflows by hand, but you cannot start assistants, so this needs someone who can.',
              )}
            </p>
          ) : agents.length === 0 ? (
            <>
              <p className="muted">
                {t('An assistant that can save draft files writes the workflow from your words.')}
              </p>
              <NoAssistantYet t={t} base={`/o/${organizationId}`} role={context.role} />
            </>
          ) : (
            <form className="fields" action={describeWorkflowAction}>
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="requestKey" value={randomUUID()} />
              <Label>
                {t('How the process goes')}
                <Textarea
                  name="description"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={8}
                  placeholder={t(
                    'For example: a client sends a brief, we draft a quote, the account lead approves it, and the signed quote is attached before we start.',
                  )}
                />
              </Label>
              <Label>
                {t('Assistant')}
                <NativeSelect name="agentVersionId" required>
                  {agents.map((agent) => (
                    <option key={agent.versionId} value={agent.versionId}>
                      {t('{name} (version {version})', {
                        name: agent.name,
                        version: agent.versionNumber,
                      })}
                    </option>
                  ))}
                </NativeSelect>
              </Label>
              <p className="muted">
                {t(
                  'This makes a piece of work holding your description and starts the assistant on it, with the same limits and approvals as any run. It drafts steps for people, approvals and checks only. Nothing becomes a workflow until you choose to use the draft, and it is then reviewed and published like any other.',
                )}
              </p>
              <div>
                <SubmitButton working={t('Asking')}>{t('Ask for a draft')}</SubmitButton>
              </div>
            </form>
          )}
        </section>
      </Card>
    </>
  );
}
