import {
  isScorecardWindow,
  listAssistantScorecards,
} from '@ensemus/application/assistant-scorecards';
import { formatMicrosUsd, percent } from '@ensemus/domain/assistant-scorecard';
import Link from 'next/link';
import { BackLink, PageHead } from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Assistant cost and quality | Ensemus' };

export default async function ScorecardsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ days?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const asked = Number(query.days ?? 30);
  const days = isScorecardWindow(asked) ? asked : 30;
  const { context, database } = await requireTenant(organizationId);
  const cards = await orNotFound(listAssistantScorecards(database, context, days));
  const base = `/o/${organizationId}/automation/scorecards`;
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation`}>Automation</BackLink>
      <PageHead
        title="Assistant cost and quality"
        description="For each assistant: its runs, how many finished well, what the usage ledger recorded it spent, and how often a person refused a step it proposed."
      />
      <p className="muted">
        Last{' '}
        {[7, 30, 90].map((n, i) => (
          <span key={n}>
            {i > 0 && ', '}
            {n === days ? (
              <strong>{n} days</strong>
            ) : (
              <Link href={`${base}?days=${n}`}>{n} days</Link>
            )}
          </span>
        ))}
        .
      </p>
      <div className="stack">
        {cards.length === 0 && (
          <section className="card fields">
            <p className="muted">No assistant ran in this time.</p>
          </section>
        )}
        {cards.map(({ definitionId, name, card }) => (
          <section
            key={definitionId}
            className="card fields"
            aria-labelledby={`card-${definitionId}`}
          >
            <h2 id={`card-${definitionId}`}>{name}</h2>
            <ul>
              <li>
                Runs: {card.runs}. Finished well: {card.completed}; did not: {card.notCompleted};
                stopped: {card.cancelled}.
              </li>
              <li>Success rate: {percent(card.successRate)}.</li>
              <li>
                Spent: {formatMicrosUsd(card.spendMicros)}
                {card.spendPerCompletedMicros !== null &&
                  `, ${formatMicrosUsd(card.spendPerCompletedMicros)} for each run that finished well`}
                .
              </li>
              <li>
                Steps people were asked about: {card.stepsProposed}; refused: {card.stepsDenied} (
                {percent(card.overrideRate)}).
              </li>
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
