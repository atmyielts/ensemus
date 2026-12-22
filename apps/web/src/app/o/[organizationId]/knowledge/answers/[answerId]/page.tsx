import { Card } from '@/components/ui/card';
import { ResourceRefresh } from '@/components/resource-refresh';
import { getAnswer } from '@ensemus/application/knowledge/answers';
import Link from 'next/link';
import { KnowledgeCitation, costLabel } from '@/components/knowledge-view';
import {
  PageHead,
  StatusBadge,
  ClassificationBadge,
  ActionLink,
  BackLink,
  formatDateTime,
} from '@/components/ui';
import { AskColleague } from '@/components/knowledge/ask-colleague';
import { answerRefusalWords } from '@/lib/knowledge-refusal';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('Knowledge answer');
export default async function AnswerPage({
  params,
}: {
  params: Promise<{ organizationId: string; answerId: string }>;
}) {
  const t = await getText();
  const { organizationId, answerId } = await params,
    { context, database } = await requireTenant(organizationId),
    answer = await orNotFound(getAnswer(database, context, answerId)),
    waiting = ['queued', 'running'].includes(answer.state),
    refusal = answerRefusalWords(answer.refusalCode);
  return (
    <>
      <div>
        <BackLink href={`/o/${organizationId}/knowledge/answers`}>
          {t('Back to my answers')}
        </BackLink>
        <PageHead title={answer.question} />
      </div>
      <ResourceRefresh active={waiting} />
      <div className="detail-layout">
        <div className="stack">
          {waiting ? (
            <p className="notice" role="status">
              {answer.state === 'queued'
                ? t('Your question is waiting its turn. The answer appears here when it is ready.')
                : t('Your answer is being written from your documents now.')}{' '}
              <Link href={`/o/${organizationId}/knowledge/answers/${answerId}`}>
                {t('Check for an update')}
              </Link>
            </p>
          ) : answer.state === 'answered' ? (
            <>
              <Card asChild>
                <section className="card answer" aria-labelledby="answer-heading">
                  <h2 id="answer-heading">{t('Answer')}</h2>
                  <p className="pre-wrap answer-text">{answer.answerText}</p>
                </section>
              </Card>
              <section className="stack" aria-label={t('Sources for this answer')}>
                <div className="section-intro">
                  <h2>{t('Where this answer comes from')}</h2>
                  <p>
                    {t(
                      'Each passage is quoted from a document you can read. Open a document to see the passage in its place.',
                    )}
                  </p>
                </div>
                {answer.citations.map((citation) => (
                  <KnowledgeCitation
                    t={t}
                    key={citation.ordinal}
                    organizationId={organizationId}
                    citation={citation}
                  />
                ))}
              </section>
            </>
          ) : (
            <>
              <p className="notice">
                {(refusal && t(refusal)) ??
                  (answer.state === 'no_evidence'
                    ? t(
                        'No passage in your documents answers this. Try asking more specifically, or add a document that covers it.',
                      )
                    : answer.state === 'refused'
                      ? t(
                          'This question could not be answered with your current access and the AI models your company allows at its level of privacy.',
                        )
                      : t(
                          'The answer could not be finished. Check that the documents are still available, then ask again.',
                        ))}
              </p>
              <AskColleague
                t={t}
                database={database}
                context={context}
                question={answer.question}
                classification={answer.questionClassification}
              />
            </>
          )}
        </div>
        <aside className="card">
          <dl className="details">
            <div>
              <dt>{t('Status')}</dt>
              <dd>
                <StatusBadge status={answer.state} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t('How private')}</dt>
              <dd>
                <ClassificationBadge value={answer.questionClassification} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t('Asked')}</dt>
              <dd>{formatDateTime(answer.createdAt, t.language)}</dd>
            </div>
            {answer.state === 'answered' && (
              <div>
                <dt>{t('AI model cost')}</dt>
                <dd>{costLabel(answer.costMicros, t)}</dd>
              </div>
            )}
          </dl>
          <p className="gap-above-large">
            <ActionLink variant="secondary" href={`/o/${organizationId}/knowledge/ask`}>
              {t('Ask another question')}
            </ActionLink>
          </p>
        </aside>
      </div>
    </>
  );
}
