// Cost and quality per assistant (ADR-060). Pure: from counts a database query returns, what a scorecard
// says. A run that is still going counts for neither success nor failure.
export const FINISHED_OK = ['completed'] as const;
export const FINISHED_NOT_OK = [
  'failed',
  'timed_out',
  'budget_exhausted',
  'policy_denied',
  'outcome_unverified',
] as const;

export type ScorecardCounts = {
  runs: number;
  completed: number;
  notCompleted: number;
  cancelled: number;
  spendMicros: number;
  stepsProposed: number;
  stepsDenied: number;
};

export type Scorecard = ScorecardCounts & {
  /** Completed out of those that finished either way, or null with none finished. */
  successRate: number | null;
  /** Steps a person refused, out of those a person was asked about, or null with none. */
  overrideRate: number | null;
  /** Spend per completed run, or null with none completed. */
  spendPerCompletedMicros: number | null;
};

export function scorecardOf(counts: ScorecardCounts): Scorecard {
  const finished = counts.completed + counts.notCompleted;
  return {
    ...counts,
    successRate: finished > 0 ? counts.completed / finished : null,
    overrideRate: counts.stepsProposed > 0 ? counts.stepsDenied / counts.stepsProposed : null,
    spendPerCompletedMicros:
      counts.completed > 0 ? Math.round(counts.spendMicros / counts.completed) : null,
  };
}

/** Micro-USD as dollars and cents, the unit the ledger records (M4 FD-6). */
export function formatMicrosUsd(micros: number): string {
  return `$${(micros / 1_000_000).toFixed(2)}`;
}

/** A rate as a whole percentage, or a dash when there is nothing to divide. */
export const percent = (rate: number | null) =>
  rate === null ? 'not yet' : `${Math.round(rate * 100)}%`;
