import { Card } from '@/components/ui/card';
import { randomUUID } from 'node:crypto';
import { listDirectory, listTeams, listWorkUnits } from '@ensemus/application';
import { getSourcePassage } from '@ensemus/application/knowledge/sources';
import Link from 'next/link';
import { ClientWords } from '@/components/client-words';
import { KnowledgeForm } from '@/components/knowledge-form';
import { PageHead, Empty, ClassificationBadge, ActionLink, BackLink } from '@/components/ui';
import { proposeKnowledgeFactAction } from '@/server/knowledge-actions';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
export const generateMetadata = titled('Propose a fact');
export default async function NewFactPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ chunk?: string }>;
}) {
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId),
    { chunk } = await searchParams,
    t = await getText();
  if (!chunk)
    return (
      <>
        <PageHead title={t('Propose a fact')} />
        <Empty
          title={t('Start from a passage')}
          action={
            <ActionLink href={`/o/${organizationId}/knowledge/search`}>
              {t('Find a passage')}
            </ActionLink>
          }
        >
          {t(
            'A fact has to be backed by a passage from one of your documents. Find the passage first, then propose the fact from it.',
          )}
        </Empty>
      </>
    );
  const passage = await orNotFound(getSourcePassage(database, context, chunk)),
    [people, teams, work] = await Promise.all([
      listDirectory(database, context),
      listTeams(database, context),
      listWorkUnits(database, context),
    ]);
  return (
    <>
      <div>
        <BackLink href={`/o/${organizationId}/knowledge/facts`}>{t('Back to facts')}</BackLink>
        <PageHead
          title={t('Propose a fact')}
          description={t(
            'Write down one thing this passage says. It becomes a trusted fact once someone else has checked it against the passage.',
          )}
        />
      </div>
      <Card asChild>
        <section className="card citation" aria-labelledby="passage-heading">
          <h2 id="passage-heading">{t('The passage')}</h2>
          <blockquote className="pre-wrap">{passage.text}</blockquote>
          <footer className="row">
            <span className="muted">
              {t.parts('From {link}', {
                link: (
                  <Link href={`/o/${organizationId}/knowledge/sources/${passage.sourceId}`}>
                    {passage.title}
                  </Link>
                ),
              })}
            </span>
            <ClassificationBadge value={passage.classification} t={t} />
          </footer>
        </section>
      </Card>
      <ClientWords t={t} areas={['knowledge']}>
        <KnowledgeForm
          action={proposeKnowledgeFactAction}
          hidden={{
            organizationId,
            requestKey: randomUUID(),
            chunkId: passage.chunkId,
            quoteEnd: String(passage.text.length),
          }}
          submit={t('Propose fact')}
          fields={[
            {
              name: 'claim',
              kind: 'textarea',
              label: t('The fact, in your own words'),
              required: true,
              maxLength: 8000,
              rows: 4,
              help: t(
                'Keep it to one specific statement. Who can see it follows the document and what it is about, so it can only be as open as they are.',
              ),
            },
            {
              name: 'subjectRef',
              kind: 'select',
              label: t('What it is about'),
              required: true,
              value: `knowledge_source:${passage.sourceId}`,
              options: [
                {
                  value: `knowledge_source:${passage.sourceId}`,
                  label: t('Source: {title}', { title: passage.title }),
                },
                ...work.items.map((w) => ({
                  value: `work_unit:${w.id}`,
                  label: t('Work: {title}', { title: w.title }),
                })),
                ...people
                  .filter((p) => p.status === 'active')
                  .map((p) => ({
                    value: `membership:${p.membershipId}`,
                    label: t('Person: {name}', { name: p.name }),
                  })),
                ...teams.map((team) => ({
                  value: `team:${team.id}`,
                  label: t('Team: {name}', { name: team.name }),
                })),
              ],
            },
            {
              name: 'predicate',
              kind: 'select',
              label: t('Kind of fact'),
              required: true,
              value: 'summary',
              options: [
                { value: 'summary', label: t('Summary') },
                { value: 'deadline', label: t('Deadline') },
                { value: 'contact', label: t('Contact') },
                { value: 'requirement', label: t('Requirement') },
                { value: 'status', label: t('Status') },
              ],
            },
          ]}
        />
      </ClientWords>
    </>
  );
}
