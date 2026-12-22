import { listAnswerModels } from '@ensemus/application/knowledge/answer-models';
import { can } from '@ensemus/domain/policy';
import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { KnowledgeForm } from '@/components/knowledge-form';
import {
  answerModelChoices,
  highestAnswerLevel,
  questionLevelChoices,
} from '@/components/knowledge-view';
import { AskColleague } from '@/components/knowledge/ask-colleague';
import { PageHead } from '@/components/ui';
import { askKnowledgeAction } from '@/server/knowledge-actions';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Ask company knowledge');
export default async function AskPage({ params }: { params: Promise<{ organizationId: string }> }) {
  const t = await getText();
  const { organizationId } = await params;
  const { database, context } = await requireTenant(organizationId);
  const models = await listAnswerModels(database, context);
  const highest = highestAnswerLevel(models);
  const approved = questionLevelChoices().find(({ label }) => label === highest)?.value;
  const canApprove = can(context.role, 'model.activate') && can(context.role, 'budget.manage');
  return (
    <>
      <PageHead
        title={t('Ask company knowledge')}
        description={t(
          'Ask in your own words. The answer is written from the documents you can read, and shows you the passages it used.',
        )}
      />
      {!models.length && (
        <p className="notice" role="status">
          {t(
            'No AI model is approved to answer questions right now, so a question asked here cannot be answered.',
          )}{' '}
          {canApprove ? (
            <>
              {t.parts('{link} first.', {
                link: (
                  <Link href={`/o/${organizationId}/settings/models/workloads`}>
                    {t('Approve a model for answers')}
                  </Link>
                ),
              })}
            </>
          ) : (
            t('Ask an owner or admin to approve one for answers.')
          )}{' '}
          {t.parts('Until then, you can {link} by its words.', {
            link: <Link href={`/o/${organizationId}/knowledge/search`}>{t('find a passage')}</Link>,
          })}
        </p>
      )}
      <ClientWords t={t} areas={['knowledge']}>
        <KnowledgeForm
          action={askKnowledgeAction}
          hidden={{ organizationId, requestKey: randomUUID() }}
          submit={t('Ask question')}
          className="card fields ask-form"
          description={t(
            'Your question stays private to you, and it only goes to an AI model your company has approved for its level of privacy.',
          )}
          fields={[
            {
              name: 'question',
              kind: 'textarea',
              label: t('Your question'),
              required: true,
              maxLength: 4000,
              rows: 4,
              placeholder: t(
                'For example: What is our notice period for ending a supplier contract?',
              ),
            },
            {
              name: 'classification',
              kind: 'choices',
              label: t('How private is your question?'),
              required: true,
              // The most private level that can be answered. Nothing above it would be sent anywhere.
              value: approved ?? 'restricted',
              options: questionLevelChoices(t),
              help: [
                t(
                  'Pick the level of the most private detail you mention. If no AI model is approved for that level, your question is not sent anywhere.',
                ),
                highest &&
                  t('The most private level with an approved model is {highest}.', {
                    highest: t(highest),
                  }),
              ]
                .filter(Boolean)
                .join(' '),
            },
            ...(models.length > 1
              ? [
                  {
                    name: 'answerModel',
                    kind: 'choices' as const,
                    label: t('Which AI model should answer?'),
                    required: true,
                    options: answerModelChoices(models, t),
                  },
                ]
              : []),
          ]}
        />
      </ClientWords>
      {!models.length && (
        <AskColleague t={t} database={database} context={context} classification="internal" />
      )}
    </>
  );
}
