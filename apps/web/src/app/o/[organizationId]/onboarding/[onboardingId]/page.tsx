import { Card } from '@/components/ui/card';
import { ResourceRefresh } from '@/components/resource-refresh';
import { getClientOnboarding } from '@ensemus/application/knowledge/onboarding';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { costLabel } from '@/components/knowledge-view';
import { ActionLink, BackLink, PageHead, StatusBadge, formatDateTime } from '@/components/ui';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
import { onboardingOutcomeMessage } from '@/lib/onboarding-view';
import { phrase, phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
export const generateMetadata = titled('Client onboarding progress');

/** The step each state is on. A stopped or unconfirmed onboarding is on no step, so none is marked. */
const CURRENT_STEP: Record<string, number> = {
  started: 0,
  waiting_for_brief: 1,
  waiting_for_acceptance: 2,
  waiting_for_send: 3,
  completed: 4,
};

const STEP_WORDS = phrases({ done: 'Done', current: 'Now', later: 'Not yet' } as const);

function stateSentence(state: string): string {
  switch (state) {
    case 'waiting_for_acceptance':
      return phrase(
        'The brief is ready for its reviewer. They read it and its sources, then accept or reject it.',
      );
    case 'waiting_for_send':
      return phrase(
        'The welcome email is waiting for its approver to check the exact message. Once it is sent, the email service has to confirm it before this onboarding can finish.',
      );
    case 'unknown':
      return phrase(
        'Ensemus could not confirm that the welcome email was delivered. It has not been sent again automatically. Check the email and its receipt before deciding what to do.',
      );
    case 'completed':
      return phrase(
        'Done. The brief was reviewed, and the email service confirmed the welcome email was sent.',
      );
    case 'failed':
      return phrase(
        'Onboarding stopped before it could finish. Open its work to see where it got to.',
      );
    default:
      return phrase(
        'Ensemus is setting up the onboarding work. This page follows along as it moves on.',
      );
  }
}

export default async function OnboardingPage({
  params,
}: {
  params: Promise<{ organizationId: string; onboardingId: string }>;
}) {
  const t = await getText();
  const { organizationId, onboardingId } = await params,
    { context, database } = await requireTenant(organizationId),
    row = await orNotFound(getClientOnboarding(database, context, onboardingId)),
    base = `/o/${organizationId}`,
    current = CURRENT_STEP[row.state],
    tone =
      row.state === 'completed'
        ? ' good'
        : row.stateCode || row.state === 'failed' || row.state === 'unknown'
          ? ' warn'
          : '';

  // On whose word the receipt rests.
  const basis: Record<string, string> = {
    provider: t('provider', undefined, 'receipt'),
    reconciliation: t('reconciliation', undefined, 'receipt'),
    person: t('person', undefined, 'receipt'),
    system: t('system', undefined, 'receipt'),
  };

  const steps: { title: string; links: ReactNode }[] = [
    { title: t('Set up the client, its project and work'), links: null },
    {
      title: t('Prepare the brief'),
      links: row.briefWorkUnitId && (
        <Link href={`${base}/work/${row.briefWorkUnitId}`}>
          {t('Prepare and review the brief')}
        </Link>
      ),
    },
    {
      title: t('A colleague reviews the brief'),
      links: (row.briefArtifactId || row.reviewWorkUnitId) && (
        <>
          {row.briefWorkUnitId && row.briefArtifactId && (
            <Link
              href={`${base}/work/${row.briefWorkUnitId}/artifacts/${row.briefArtifactId}/verification`}
            >
              {t('Review the brief and sources')}
            </Link>
          )}
          {row.reviewWorkUnitId && (
            <Link href={`${base}/work/${row.reviewWorkUnitId}`}>
              {t('Confirm the reviewed outcome')}
            </Link>
          )}
        </>
      ),
    },
    {
      title: t('Approve and send the welcome email'),
      links: row.sendWorkUnitId && (
        <Link href={`${base}/work/${row.sendWorkUnitId}`}>{t('Welcome email and receipt')}</Link>
      ),
    },
  ];

  return (
    <>
      <BackLink href={`${base}/clients`}>{t('Clients and projects')}</BackLink>
      <PageHead
        title={t('Client onboarding')}
        description={t('Deal {reference}', { reference: row.dealRef })}
        actions={
          <ActionLink href={`${base}/onboarding/${onboardingId}`} variant="secondary">
            {t('Check progress')}
          </ActionLink>
        }
      />
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="onboarding-progress-heading">
              <h2 id="onboarding-progress-heading">{t('Where it has got to')}</h2>
              <p className={`notice${tone}`}>
                {t(
                  row.stateCode
                    ? onboardingOutcomeMessage(row.stateCode)
                    : stateSentence(row.state),
                )}
              </p>
              <ResourceRefresh active={!['completed', 'failed', 'unknown'].includes(row.state)} />
              <ol className="step-timeline gap-above">
                {steps.map((step, index) => {
                  const mark =
                    current === undefined
                      ? null
                      : index < current
                        ? 'done'
                        : index === current
                          ? 'current'
                          : 'later';
                  return (
                    <li key={step.title} className={mark ? `is-${mark}` : undefined}>
                      <span className="step-what">
                        {step.title}
                        {step.links && <span className="row">{step.links}</span>}
                      </span>
                      {mark && (
                        <small>
                          {mark === 'later' ? t('Not yet', undefined, 'step') : t(STEP_WORDS[mark])}
                        </small>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          </Card>
        </div>
        <aside className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="onboarding-summary-heading">
              <h2 id="onboarding-summary-heading">{t('Summary', undefined, 'overview')}</h2>
              <dl className="details">
                <div>
                  <dt>{t('Status')}</dt>
                  <dd>
                    <StatusBadge status={row.state} t={t} />
                  </dd>
                </div>
                <div>
                  <dt>{t('Started')}</dt>
                  <dd>{formatDateTime(row.createdAt, t.language)}</dd>
                </div>
                {row.finishedAt && (
                  <div>
                    <dt>{t('Finished')}</dt>
                    <dd>{formatDateTime(row.finishedAt, t.language)}</dd>
                  </div>
                )}
                <div>
                  <dt>{t('Welcome email')}</dt>
                  <dd>
                    {row.receipt
                      ? row.receipt.status === 'sent' &&
                        ['provider', 'reconciliation'].includes(row.receipt.basis)
                        ? t('Sent, and confirmed by the email service')
                        : row.receipt.status === 'unknown'
                          ? t('Delivery not confirmed')
                          : t('No confirmed sending receipt')
                      : t('Not sent yet')}
                  </dd>
                </div>
                <div>
                  <dt>{t('AI model cost')}</dt>
                  <dd>{costLabel(row.costMicros, t)}</dd>
                </div>
              </dl>
              <p className="gap-above">
                <ActionLink href={`${base}/work/${row.workUnitId}`} variant="secondary">
                  {t('Open onboarding work')}
                </ActionLink>
              </p>
            </section>
          </Card>
          {row.receipt && (
            <details>
              <summary>{t('Technical details')}</summary>
              <p>
                {t('Receipt basis: {basis}', {
                  basis: basis[row.receipt.basis] ?? row.receipt.basis,
                })}
                {row.receipt.externalId
                  ? ` · ${t('Reference {id}', { id: row.receipt.externalId })}`
                  : ''}
              </p>
            </details>
          )}
        </aside>
      </div>
    </>
  );
}
