import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { randomUUID } from 'node:crypto';
import { listRunnableAgents } from '@ensemus/application/ai-run-control';
import { can } from '@ensemus/domain/policy';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, PageHead } from '@/components/ui';
import { requireStudio } from '@/server/studio-pages';
import { describeWorkflowAction } from './actions';

export const metadata = { title: 'Describe a workflow | Ensemus' };

export default async function DescribeWorkflowPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { organizationId } = await params;
  const { error } = await searchParams;
  const { database, context } = await requireStudio(organizationId);
  const mayRun = can(context.role, 'agent.run');
  const agents = mayRun ? await listRunnableAgents(database, context) : [];
  return (
    <>
      <BackLink href={`/o/${organizationId}/studio/workflows`}>Workflow drafts</BackLink>
      <PageHead
        title="Describe a workflow"
        description="Say how the process goes in your own words. An assistant writes the steps as a draft file, and you choose whether to make it a workflow draft."
      />
      <ErrorNotice code={error} />
      <Card asChild>
        <section className="card" aria-labelledby="describe-heading">
          <h2 id="describe-heading">The process</h2>
          {!mayRun ? (
            <p className="muted">
              You can build workflows by hand, but you cannot start assistants, so this needs
              someone who can.
            </p>
          ) : agents.length === 0 ? (
            <p className="muted">
              No assistant has been published yet. Someone who manages assistants has to publish one
              that can save draft files first.
            </p>
          ) : (
            <form className="fields" action={describeWorkflowAction}>
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="requestKey" value={randomUUID()} />
              <Label>
                How the process goes
                <Textarea
                  name="description"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={8}
                  placeholder="For example: a client sends a brief, we draft a quote, the account lead approves it, and the signed quote is attached before we start."
                />
              </Label>
              <Label>
                Assistant
                <NativeSelect name="agentVersionId" required>
                  {agents.map((agent) => (
                    <option key={agent.versionId} value={agent.versionId}>
                      {agent.name} (version {agent.versionNumber})
                    </option>
                  ))}
                </NativeSelect>
              </Label>
              <p className="muted">
                This makes a piece of work holding your description and starts the assistant on it,
                with the same limits and approvals as any run. It drafts steps for people, approvals
                and checks only. Nothing becomes a workflow until you choose to use the draft, and
                it is then reviewed and published like any other.
              </p>
              <div>
                <SubmitButton working="Asking">Ask for a draft</SubmitButton>
              </div>
            </form>
          )}
        </section>
      </Card>
    </>
  );
}
