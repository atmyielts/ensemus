import { listAssistantTemplates } from '@ensemus/application/assistant-templates';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, PageHead } from '@/components/ui';
import { templateWords } from '@/components/automation/template-words';
import {
  installAssistantTemplateAction,
  removeAssistantTemplateAction,
} from '@/server/assistant-template-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Ready-made assistants');

export default async function AssistantTemplatesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const templates = await orNotFound(listAssistantTemplates(database, context));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/assistants`}>{t('Assistant work')}</BackLink>
      <PageHead
        title={t('Ready-made assistants')}
        description={t(
          'Each one adds an assistant draft, with its skills, and a starter workflow of rules. Nothing runs until you review the draft, give it a budget and publish it, and turn the rules on.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'installed' && (
        <p className="notice good" role="status">
          {t(
            'Installed. Review the draft in the Studio, and turn its rules on when you are ready.',
          )}
        </p>
      )}
      {query.notice === 'removed' && (
        <p className="notice good" role="status">
          {t('Removed. The draft was put away and its rules deleted.')}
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
              {templateWords(template.name, t)}{' '}
              <small className="muted">{templateWords(template.department, t)}</small>
            </h2>
            <p>{templateWords(template.summary, t)}</p>
            <p className="muted">
              {t('Skills: {skills}. Starter workflow: {rules}.', {
                skills: template.skills.map((skill) => templateWords(skill.name, t)).join(', '),
                rules: template.starterRules
                  .map((rule) => templateWords(rule.name, t).toLowerCase())
                  .join('; '),
              })}
            </p>
            {installed ? (
              <>
                <p>
                  {t('Installed.')}{' '}
                  {installed.agentDraftId && (
                    <Link href={`${base}/studio/agents/${installed.agentDraftId}`}>
                      {t('Review the draft')}
                    </Link>
                  )}
                  {installed.ruleCount > 0 && (
                    <>
                      {' '}
                      {t.parts('or {link}', {
                        link: (
                          <Link href={`${base}/automation/rules`}>{t('turn its rules on')}</Link>
                        ),
                      })}
                    </>
                  )}
                  .
                </p>
                <ConfirmForm
                  action={removeAssistantTemplateAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="key" value={template.key} />}
                  summary={t('Remove')}
                  summaryLabel={t('Remove {name}', { name: templateWords(template.name, t) })}
                  consequence={t(
                    'The draft is put away and its starter rules are deleted. A version already published goes on working until you stop it in the Studio.',
                  )}
                  confirmLabel={t('Remove it')}
                />
              </>
            ) : (
              <form action={installAssistantTemplateAction.bind(null, organizationId)}>
                <input type="hidden" name="key" value={template.key} />
                <SubmitButton working={t('Installing')}>{t('Install')}</SubmitButton>
              </form>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
