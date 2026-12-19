import { getArtifactVerification } from '@ensemus/application/knowledge/verification';
import Link from 'next/link';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { KnowledgeForm } from '@/components/knowledge-form';
import { BackLink, PageHead, StatusBadge } from '@/components/ui';
import { decideKnowledgeArtifactAction } from '@/server/knowledge-actions';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Review deliverable');
export default async function VerificationPage({
  params,
}: {
  params: Promise<{ organizationId: string; workUnitId: string; artifactId: string }>;
}) {
  const t = await getText();
  const p = await params,
    { context, database } = await requireTenant(p.organizationId),
    proof = await orNotFound(getArtifactVerification(database, context, p));
  return (
    <OneActionAtATime>
      <BackLink href={`/o/${p.organizationId}/work/${p.workUnitId}`}>
        {t('Back to the work')}
      </BackLink>
      <PageHead
        title={t('Review this deliverable')}
        description={t(
          'Read the file in its work, check the passages it relies on, and compare it with what the work asks for. Then record your decision.',
        )}
      />
      <div className="stack">
        <p className="notice">
          {proof.grounding?.verdict === 'passed'
            ? t(
                'Every claim points to a real passage. That does not prove the claims are true, so a person still has to read them.',
              )
            : proof.grounding?.verdict === 'failed'
              ? t(
                  'Some claims do not point to a real passage, so this cannot be accepted until a new check passes.',
                )
              : t(
                  'The check that each claim points to a real passage has not run yet. It can be accepted once that check passes.',
                )}
        </p>
        {proof.human && (
          <p>
            {t('Latest human decision:')}{' '}
            <StatusBadge
              status={proof.human.verdict === 'accepted' ? 'approved' : 'rejected'}
              t={t}
            />
          </p>
        )}
        <section className="stack">
          <h2>{t('Passages it relies on')}</h2>
          {!proof.citations.length ? (
            <p className="muted">{t('No passages are recorded for this deliverable.')}</p>
          ) : (
            proof.citations.map((citation) => (
              <article key={citation.ordinal} className="card">
                <h3>
                  {citation.available ? (
                    <Link href={`/o/${p.organizationId}/knowledge/sources/${citation.sourceId}`}>
                      {citation.title ?? t('Source passage')}
                    </Link>
                  ) : (
                    t('Source unavailable')
                  )}
                </h3>
                <p className="pre-wrap">
                  {citation.available
                    ? citation.excerpt
                    : t(
                        'This passage is no longer available to you. It cannot support acceptance.',
                      )}
                </p>
              </article>
            ))
          )}
        </section>
        <ClientWords t={t} areas={['knowledge']}>
          <KnowledgeForm
            action={decideKnowledgeArtifactAction}
            hidden={{
              organizationId: p.organizationId,
              workUnitId: p.workUnitId,
              artifactId: p.artifactId,
              artifactSha256: proof.artifactSha256,
              objectiveSha256: proof.objectiveSha256,
              citationsSha256: proof.citationsSha256,
            }}
            submit={t('Record my decision')}
            fields={[
              {
                name: 'verdict',
                kind: 'select',
                label: t('Decision'),
                required: true,
                options: [
                  { value: '', label: t('Choose a decision') },
                  ...(proof.grounding?.verdict === 'passed' &&
                  proof.citations.every((c) => c.available)
                    ? [{ value: 'accepted', label: t('Accept this exact deliverable') }]
                    : []),
                  { value: 'rejected', label: t('Reject this deliverable') },
                ],
              },
              {
                name: 'reason',
                kind: 'textarea',
                label: t('Review note'),
                maxLength: 2000,
                help: t('A reason is required when rejecting a deliverable.'),
              },
            ]}
          />
        </ClientWords>
        <details>
          <summary>{t('Technical details')}</summary>
          <dl className="facts">
            <dt>{t('File digest')}</dt>
            <dd>{proof.artifactSha256}</dd>
            <dt>{t('Objective digest')}</dt>
            <dd>{proof.objectiveSha256}</dd>
            <dt>{t('Citation digest')}</dt>
            <dd>{proof.citationsSha256}</dd>
          </dl>
        </details>
      </div>
    </OneActionAtATime>
  );
}
