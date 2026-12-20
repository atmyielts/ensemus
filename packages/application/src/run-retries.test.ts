import { describe, expect, it } from 'vitest';
import { MAX_RETRIES, TEMPORARY_STOPS, retryDelayMs } from './run-retries';

describe('retrying a run', () => {
  it('waits five, then twenty minutes, and stops after two', () => {
    expect(retryDelayMs(0)).toBe(5 * 60_000);
    expect(retryDelayMs(1)).toBe(20 * 60_000);
    expect(retryDelayMs(MAX_RETRIES)).toBeNull();
  });

  it('only for stops about the moment, never for a refusal or a limit', () => {
    expect(TEMPORARY_STOPS).toEqual(['MODEL_UNAVAILABLE', 'WORKER_UNAVAILABLE', 'STRANDED']);
    for (const never of ['POLICY_DENIED', 'BUDGET_EXHAUSTED', 'APPROVAL_DENIED', 'COST_LIMIT'])
      expect((TEMPORARY_STOPS as readonly string[]).includes(never)).toBe(false);
  });
});
