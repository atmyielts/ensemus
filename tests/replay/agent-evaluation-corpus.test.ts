// What the corpus has to hold for an assistant's checks (AGENT-16). The histories are recorded on a real Temporal
// by capture-agent-evaluation.test.ts, and tests/replay/replay.test.ts replays every file it finds. A history
// not captured yet fails here: an absent path cannot silently count as replayed.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { repoRoot } from '../helpers/stack';
import { AGENT_EVALUATION_HISTORIES } from './agent-evaluation-paths';
import { CORPUS_DIR } from './corpus';
import { decodeCorpusPayload, type JsonPayload } from './history-payloads';

describe('an assistant’s checks in the replay corpus', () => {
  for (const [name, path] of Object.entries(AGENT_EVALUATION_HISTORIES)) {
    it(`${name} is a history of the checks, on the agent queue`, async () => {
      const file = join(repoRoot, CORPUS_DIR, `${name}.json`);
      expect(existsSync(file), 'A real Temporal capture is required').toBe(true);
      const history = readFileSync(file, 'utf8');
      for (const word of ['agentEvaluationWorkflow', 'ensemus-agent', 'runAgentEvaluation'])
        expect(history).toContain(word);
      const { events } = JSON.parse(history) as {
        events: {
          workflowExecutionCompletedEventAttributes?: { result?: { payloads?: JsonPayload[] } };
        }[];
      };
      const result = events.find((event) => event.workflowExecutionCompletedEventAttributes)
        ?.workflowExecutionCompletedEventAttributes?.result?.payloads?.[0];
      expect(result).toBeDefined();
      expect(await decodeCorpusPayload(result!)).toBe(path.result);
    });
  }

  it('the bundle the replayer loads exports the workflow', () => {
    const source = readFileSync(join(repoRoot, 'packages/workflows/src/workflows.ts'), 'utf8');
    expect(source).toContain("export { agentEvaluationWorkflow } from './agent-evaluation'");
  });
});
