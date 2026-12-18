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
import { PageHead } from '@/components/ui';
import { askKnowledgeAction } from '@/server/knowledge-actions';
import { requireTenant } from '@/server/tenant';
export const metadata = { title: 'Ask company knowledge | Ensemus' };
export default async function AskPage({ params }: { params: Promise<{ organizationId: string }> }) {
  const { organizationId } = await params;
  const { database, context } = await requireTenant(organizationId);
  const models = await listAnswerModels(database, context);
  const highest = highestAnswerLevel(models);
  const canApprove = can(context.role, 'model.activate') && can(context.role, 'budget.manage');
  return (
    <>
      <PageHead
        title="Ask company knowledge"
        description="Ask in your own words. The answer is written from the documents you can read, and shows you the passages it used."
      />
      {!models.length && (
        <p className="notice" role="status">
          No AI model is approved to answer questions right now, so a question asked here cannot be
          answered.{' '}
          {canApprove ? (
            <>
              <Link href={`/o/${organizationId}/settings/models/workloads`}>
                Approve a model for answers
              </Link>{' '}
              first.
            </>
          ) : (
            'Ask an owner or admin to approve one for answers.'
          )}{' '}
          Until then, you can{' '}
          <Link href={`/o/${organizationId}/knowledge/search`}>find a passage</Link> by its words.
        </p>
      )}
      <KnowledgeForm
        action={askKnowledgeAction}
        hidden={{ organizationId, requestKey: randomUUID() }}
        submit="Ask question"
        className="card fields ask-form"
        description="Your question stays private to you, and it only goes to an AI model your company has approved for its level of privacy."
        fields={[
          {
            name: 'question',
            kind: 'textarea',
            label: 'Your question',
            required: true,
            maxLength: 4000,
            rows: 4,
            placeholder: 'For example: What is our notice period for ending a supplier contract?',
          },
          {
            name: 'classification',
            kind: 'choices',
            label: 'How private is your question?',
            required: true,
            value: 'restricted',
            options: questionLevelChoices(),
            help: `Pick the level of the most private detail you mention. If no AI model is approved for that level, your question is not sent anywhere.${highest ? ` The most private level with an approved model is ${highest}.` : ''}`,
          },
          ...(models.length > 1
            ? [
                {
                  name: 'answerModel',
                  kind: 'choices' as const,
                  label: 'Which AI model should answer?',
                  required: true,
                  options: answerModelChoices(models),
                },
              ]
            : []),
        ]}
      />
    </>
  );
}
