import { describe, expect, it } from 'vitest';
import {
  DESCRIBED_PROCESS_FORMAT,
  describedProcessInput,
  graphFromText,
} from './described-process';

/** Built exactly as DESCRIBED_PROCESS_FORMAT tells an assistant to build one. */
const asInstructed = {
  schemaVersion: 1,
  nodes: [
    { id: 'start', kind: 'start', label: 'Request arrives', x: 40, y: 120 },
    { id: 'draft', kind: 'work_item', label: 'Draft the invoice', x: 220, y: 120 },
    {
      id: 'check',
      kind: 'evidence_check',
      label: 'Invoice attached',
      evidence: 'artifact_attached',
      x: 400,
      y: 120,
    },
    {
      id: 'approve',
      kind: 'human_approval',
      label: 'Manager approves',
      approverRole: 'process_owner',
      x: 580,
      y: 120,
    },
    { id: 'end', kind: 'end', label: 'Done', x: 760, y: 120 },
  ],
  edges: [
    { from: 'start', to: 'draft' },
    { from: 'draft', to: 'check' },
    { from: 'check', to: 'approve' },
    { from: 'approve', to: 'end' },
  ],
};

describe('a workflow from plain words (ADR-048)', () => {
  it('reads a graph built as instructed, with nothing for the Studio to object to', () => {
    const read = graphFromText(JSON.stringify(asInstructed));
    expect(read.ok).toBe(true);
    if (read.ok) expect(read.issues).toEqual([]);
  });

  it('tolerates a code fence around the object, and nothing else', () => {
    const fenced = '```json\n' + JSON.stringify(asInstructed) + '\n```';
    expect(graphFromText(fenced).ok).toBe(true);
    expect(graphFromText('no workflow here')).toEqual({ ok: false, reason: 'NOT_JSON' });
    expect(graphFromText('{ not json }')).toEqual({ ok: false, reason: 'NOT_JSON' });
  });

  it('refuses anything the Studio’s schema refuses', () => {
    const extraField = { ...asInstructed, script: 'rm -rf' };
    const badKind = {
      ...asInstructed,
      nodes: [...asInstructed.nodes, { id: 'x', kind: 'shell', label: 'Run', x: 0, y: 0 }],
    };
    expect(graphFromText(JSON.stringify(extraField))).toEqual({
      ok: false,
      reason: 'NOT_A_WORKFLOW',
    });
    expect(graphFromText(JSON.stringify(badKind))).toEqual({ ok: false, reason: 'NOT_A_WORKFLOW' });
    expect(graphFromText('x'.repeat(300 * 1024))).toEqual({ ok: false, reason: 'TOO_LARGE' });
  });

  it('keeps the compiler’s objections, so a broken draft says what is wrong', () => {
    const noEnd = {
      ...asInstructed,
      nodes: asInstructed.nodes.filter((node) => node.kind !== 'end'),
      edges: asInstructed.edges.filter((edge) => edge.to !== 'end'),
    };
    const read = graphFromText(JSON.stringify(noEnd));
    expect(read.ok).toBe(true);
    if (read.ok) expect(read.issues.map((issue) => issue.code)).toContain('NO_END');
  });

  it('fits the longest description and the instructions into one message', () => {
    // sendAssistantMessage refuses more than 4000 characters; a full description has to fit.
    expect(3000 + 2 + DESCRIBED_PROCESS_FORMAT.length).toBeLessThanOrEqual(4000);
  });

  it('names only kinds that need no catalog, and asks the assistant to send nothing', () => {
    expect(DESCRIBED_PROCESS_FORMAT).not.toMatch(/agent_task|external_action/);
    expect(DESCRIBED_PROCESS_FORMAT).toMatch(/Do not send anything to anyone/);
    expect(
      describedProcessInput.safeParse({ description: 'too short', agentVersionId: 'x' }).success,
    ).toBe(false);
  });
});
