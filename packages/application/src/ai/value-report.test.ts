import { describe, expect, it } from 'vitest';
import { monthRange, summarizeAssistantRuns, type ReportRun } from './value-report';

const run = (over: Partial<ReportRun>): ReportRun => ({
  runId: 'r',
  definitionId: 'd1',
  assistantName: 'Writer',
  status: 'completed',
  stopCode: null,
  costMicros: 100,
  workStatus: 'running',
  ...over,
});

describe('the assistant value report', () => {
  it('counts each run once by how it ended, and adds up cost', () => {
    const [row] = summarizeAssistantRuns(
      [
        run({ runId: 'a' }),
        run({ runId: 'b', status: 'outcome_unverified' }),
        run({ runId: 'c', status: 'cancelled', stopCode: 'STOPPED_BY_PERSON' }),
        run({ runId: 'd', status: 'budget_exhausted' }),
        run({ runId: 'e', status: 'waiting_for_approval', workStatus: 'completed' }),
      ],
      [],
    );
    expect(row).toMatchObject({
      runs: 5,
      finished: 1,
      unconfirmed: 1,
      stoppedByPerson: 1,
      endedOtherwise: 1,
      stillGoing: 1,
      costMicros: 500,
      workCompleted: 1,
    });
  });

  it('counts approvals asked and turned down, and ignores proposals that needed none', () => {
    const [row] = summarizeAssistantRuns(
      [run({ runId: 'a' })],
      [
        { runId: 'a', approvalStatus: 'approved' },
        { runId: 'a', approvalStatus: 'denied' },
        { runId: 'a', approvalStatus: 'pending' },
        { runId: 'a', approvalStatus: null },
        { runId: 'other', approvalStatus: 'denied' },
      ],
    );
    expect(row).toMatchObject({ approvalsAsked: 3, approvalsTurnedDown: 1 });
  });

  it('keeps assistants apart, busiest first', () => {
    const rows = summarizeAssistantRuns(
      [
        run({ runId: 'a', definitionId: 'd2', assistantName: 'Reader' }),
        run({ runId: 'b' }),
        run({ runId: 'c' }),
      ],
      [],
    );
    expect(rows.map((row) => [row.assistantName, row.runs])).toEqual([
      ['Writer', 2],
      ['Reader', 1],
    ]);
  });

  it('reads a month exactly, and refuses anything else', () => {
    expect(monthRange('2026-12')).toEqual({
      from: new Date('2026-12-01T00:00:00Z'),
      to: new Date('2027-01-01T00:00:00Z'),
    });
    for (const bad of ['2026-13', '2026-1', 'december', '2026-12-01', '']) {
      expect(() => monthRange(bad)).toThrow();
    }
  });
});
