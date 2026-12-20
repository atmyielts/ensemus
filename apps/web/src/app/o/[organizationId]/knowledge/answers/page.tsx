import { Card } from '@/components/ui/card';
import { AppError } from '@ensemus/application';
import { listMyAnswers } from '@ensemus/application/knowledge/answers';
import Link from 'next/link';
import {
  PageHead,
  Empty,
  ErrorNotice,
  StatusBadge,
  ActionLink,
  formatDateTime,
} from '@/components/ui';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('My knowledge answers');
export default async function AnswersPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId),
    query = await searchParams;
  let error: string | undefined;
  const page = await listMyAnswers(database, context, {
    ...(query.cursor ? { after: query.cursor } : {}),
  }).catch((failure: unknown) => {
    if (!(failure instanceof AppError) || failure.code !== 'INVALID_INPUT') throw failure;
    error = 'INVALID_INPUT';
    return listMyAnswers(database, context, {});
  });
  const ask = `/o/${organizationId}/knowledge/ask`,
    empty = !page.items.length;
  return (
    <>
      <PageHead
        title={t('My answers')}
        description={t('The questions you have asked and their answers. Only you can see them.')}
        actions={empty ? undefined : <ActionLink href={ask}>{t('Ask a question')}</ActionLink>}
      />
      <ErrorNotice code={error} t={t} />
      {empty ? (
        <Empty
          title={t('No questions yet')}
          action={<ActionLink href={ask}>{t('Ask a question')}</ActionLink>}
        >
          {t(
            'Ask about your company’s documents, and each answer is kept here with the passages it came from.',
          )}
        </Empty>
      ) : (
        <Card asChild>
          <section className="card" aria-labelledby="answers-heading">
            <h2 id="answers-heading" className="visually-hidden">
              {t('Your questions')}
            </h2>
            <ul className="list">
              {page.items.map((answer) => (
                <li key={answer.id}>
                  <div>
                    <Link href={`/o/${organizationId}/knowledge/answers/${answer.id}`}>
                      {answer.question}
                    </Link>
                    <br />
                    <small>
                      {t.parts('Asked {when}', {
                        when: formatDateTime(answer.createdAt, t.language),
                      })}
                    </small>
                  </div>
                  <StatusBadge status={answer.state} t={t} />
                </li>
              ))}
            </ul>
          </section>
        </Card>
      )}
      {page.next && (
        <p className="link-line">
          <Link href={`?cursor=${encodeURIComponent(page.next)}`}>{t('More answers')}</Link>
        </p>
      )}
    </>
  );
}
