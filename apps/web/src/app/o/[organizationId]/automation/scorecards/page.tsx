import {
  isScorecardWindow,
  listAssistantScorecards,
} from '@ensemus/application/assistant-scorecards';
import { formatMicrosUsd, percent } from '@ensemus/domain/assistant-scorecard';
import Link from 'next/link';
import { BackLink, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Assistant cost and quality');

export default async function ScorecardsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ days?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const asked = Number(query.days ?? 30);
  const days = isScorecardWindow(asked) ? asked : 30;
  const { context, database } = await requireTenant(organizationId);
  const cards = await orNotFound(listAssistantScorecards(database, context, days));
  const base = `/o/${organizationId}/automation/scorecards`;
  const rate = (value: number | null) => (value === null ? t('not yet') : percent(value));
  return (
    <>
      <BackLink href={`/o/${organizationId}/assistants`}>{t('Assistant work')}</BackLink>
      <PageHead
        title={t('Assistant cost and quality')}
        description={t(
          'For each assistant: its runs, how many finished well, what the usage ledger recorded it spent, and how often a person refused a step it proposed.',
        )}
      />
      <p className="muted">
        {t.parts('Last {choices}.', {
          choices: [7, 30, 90].map((n, i) => {
            const words = t.count(n, '1 day', '{count} days');
            return (
              <span key={n}>
                {i > 0 && ', '}
                {n === days ? (
                  <strong>{words}</strong>
                ) : (
                  <Link href={`${base}?days=${n}`}>{words}</Link>
                )}
              </span>
            );
          }),
        })}
      </p>
      <div className="stack">
        {cards.length === 0 && (
          <section className="card fields">
            <p className="muted">{t('No assistant ran in this time.')}</p>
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
                {t('Runs: {runs}. Finished well: {well}; did not: {not}; stopped: {stopped}.', {
                  runs: card.runs,
                  well: card.completed,
                  not: card.notCompleted,
                  stopped: card.cancelled,
                })}
              </li>
              <li>{t('Success rate: {rate}.', { rate: rate(card.successRate) })}</li>
              <li>
                {card.spendPerCompletedMicros === null
                  ? t('Spent: {amount}.', { amount: formatMicrosUsd(card.spendMicros) })
                  : t('Spent: {amount}, {each} for each run that finished well.', {
                      amount: formatMicrosUsd(card.spendMicros),
                      each: formatMicrosUsd(card.spendPerCompletedMicros),
                    })}
              </li>
              <li>
                {t('Steps people were asked about: {asked}; refused: {refused} ({rate}).', {
                  asked: card.stepsProposed,
                  refused: card.stepsDenied,
                  rate: rate(card.overrideRate),
                })}
              </li>
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
