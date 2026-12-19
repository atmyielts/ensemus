import { listAssistantTemplates } from '@ensemus/application/assistant-templates';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, PageHead } from '@/components/ui';
import {
  installAssistantTemplateAction,
  removeAssistantTemplateAction,
} from '@/server/assistant-template-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Ready-made assistants | Ensemus' };

export default async function AssistantTemplatesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const templates = await orNotFound(listAssistantTemplates(database, context));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/automation`}>Automation</BackLink>
      <PageHead
        title="Ready-made assistants"
        description="Each one adds an assistant draft, with its skills, and a starter workflow of rules. Nothing runs until you review the draft, give it a budget and publish it, and turn the rules on."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'installed' && (
        <p className="notice good" role="status">
          Installed. Review the draft in the Studio, and turn its rules on when you are ready.
        </p>
      )}
      {query.notice === 'removed' && (
        <p className="notice good" role="status">
          Removed. The draft was put away and its rules deleted.
        </p>
      )}
      <div className="stack">
        {templates.map(({ template, installed }) => (
          <section
            key={template.key}
            className="card fields"
            aria-labelledby={`template-${template.key}`}
          >
            <h2 id={`template-${template.key}`}>
              {template.name} <small className="muted">{template.department}</small>
            </h2>
            <p>{template.summary}</p>
            <p className="muted">
              Skills: {template.skills.map((skill) => skill.name).join(', ')}. Starter workflow:{' '}
              {template.starterRules.map((rule) => rule.name.toLowerCase()).join('; ')}.
            </p>
            {installed ? (
              <>
                <p>
                  Installed.{' '}
                  {installed.agentDraftId && (
                    <Link href={`${base}/studio/agents/${installed.agentDraftId}`}>
                      Review the draft
                    </Link>
                  )}
                  {installed.ruleCount > 0 && (
                    <>
                      {' '}
                      or <Link href={`${base}/automation/rules`}>turn its rules on</Link>
                    </>
                  )}
                  .
                </p>
                <ConfirmForm
                  action={removeAssistantTemplateAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="key" value={template.key} />}
                  summary="Remove"
                  summaryLabel={`Remove ${template.name}`}
                  consequence="The draft is put away and its starter rules are deleted. A version already published goes on working until you stop it in the Studio."
                  confirmLabel="Remove it"
                />
              </>
            ) : (
              <form action={installAssistantTemplateAction.bind(null, organizationId)}>
                <input type="hidden" name="key" value={template.key} />
                <SubmitButton working="Installing">Install</SubmitButton>
              </form>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
