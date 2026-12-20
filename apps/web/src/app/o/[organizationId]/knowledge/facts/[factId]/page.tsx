import { Card } from '@/components/ui/card';
import { listDirectory } from '@ensemus/application';
import { getFact } from '@ensemus/application/knowledge/facts';
import { can } from '@ensemus/domain/policy';
import { ClientWords } from '@/components/client-words';
import { KnowledgeForm } from '@/components/knowledge-form';
import { KnowledgeCitation } from '@/components/knowledge-view';
import {
  PageHead,
  StatusBadge,
  ClassificationBadge,
  BackLink,
  formatDateTime,
} from '@/components/ui';
import { phrases } from '@/lib/text';
import { reviewKnowledgeFactAction } from '@/server/knowledge-actions';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
export const generateMetadata = titled('Fact review');
const CATEGORY: Record<string, string> = phrases({
  summary: 'Summary',
  deadline: 'Deadline',
  contact: 'Contact',
  requirement: 'Requirement',
  status: 'Status',
});
export default async function FactPage({
  params,
}: {
  params: Promise<{ organizationId: string; factId: string }>;
}) {
  const { organizationId, factId } = await params,
    { context, database } = await requireTenant(organizationId),
    fact = await orNotFound(getFact(database, context, factId)),
    t = await getText();
  const reviewer = fact.reviewedByMembershipId
    ? (await listDirectory(database, context)).find(
        (person) => person.membershipId === fact.reviewedByMembershipId,
      )?.name
    : undefined;
  return (
    <>
      <div>
        <BackLink href={`/o/${organizationId}/knowledge/facts`}>{t('Back to facts')}</BackLink>
        <PageHead title={t('Source-backed fact')} />
      </div>
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="claim-heading">
              <h2 id="claim-heading">{t('The fact')}</h2>
              <p className="pre-wrap fact-claim">
                {typeof fact.claim === 'string' ? fact.claim : JSON.stringify(fact.claim, null, 2)}
              </p>
            </section>
          </Card>
          {fact.conflictRef && (
            <p className="notice warn">
              {t(
                'This fact disagrees with a record or document that takes priority, so it is not treated as trusted.',
              )}
            </p>
          )}
          <section className="stack" aria-labelledby="passages-heading">
            <div className="section-intro">
              <h2 id="passages-heading">{t('Supporting passages')}</h2>
              <p>{t('The words in your documents this fact rests on.')}</p>
            </div>
            {fact.evidence.map((e) => (
              <KnowledgeCitation
                key={e.chunkId}
                t={t}
                organizationId={organizationId}
                citation={{ ...e, freshness: e.stale ? 'superseded' : 'current' }}
              />
            ))}
          </section>
          {['proposed', 'disputed'].includes(fact.trustState) &&
            can(context.role, 'knowledge.review_fact') && (
              <section className="stack" aria-labelledby="review-heading">
                <div className="section-intro">
                  <h2 id="review-heading">{t('Review the claim')}</h2>
                  <p>
                    {t(
                      'Read the passages above first. Someone other than the person who proposed it has to check it.',
                    )}
                  </p>
                </div>
                <ClientWords t={t} areas={['knowledge']}>
                  <KnowledgeForm
                    action={reviewKnowledgeFactAction}
                    hidden={{ organizationId, factId, version: String(fact.version) }}
                    submit={t('Save review')}
                    fields={[
                      {
                        name: 'decision',
                        kind: 'select',
                        label: t('Decision'),
                        required: true,
                        options: [
                          { value: '', label: t('Choose a decision') },
                          { value: 'verify', label: t('Verify this claim') },
                          { value: 'reject', label: t('Reject this claim') },
                        ],
                      },
                      {
                        name: 'reason',
                        kind: 'textarea',
                        label: t('Reason'),
                        required: true,
                        maxLength: 2000,
                        rows: 3,
                      },
                    ]}
                  />
                </ClientWords>
              </section>
            )}
        </div>
        <aside className="card">
          <dl className="details">
            <div>
              <dt>{t('Status')}</dt>
              <dd>
                <StatusBadge status={fact.trustState} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t('Who can see this')}</dt>
              <dd>
                <ClassificationBadge value={fact.classification} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t('Kind of fact')}</dt>
              <dd>{t(CATEGORY[fact.predicate] ?? fact.predicate)}</dd>
            </div>
            <div>
              <dt>{t('Proposed by')}</dt>
              <dd>{t(fact.origin === 'model' ? 'An assistant' : 'A person')}</dd>
            </div>
            {fact.reviewedAt && (
              <div>
                <dt>{t('Checked by')}</dt>
                <dd>
                  {reviewer ?? t('A former member')}, {formatDateTime(fact.reviewedAt, t.language)}
                </dd>
              </div>
            )}
          </dl>
          <details className="gap-above-large">
            <summary>{t('Technical details')}</summary>
            <p className="technical-reference">
              {t('Subject reference: {reference}', { reference: fact.subjectRef })}
            </p>
          </details>
        </aside>
      </div>
    </>
  );
}
