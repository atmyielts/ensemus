// Saved example tasks for an assistant (ADR-056). Pure: an example is a task in people's words plus the
// steps it would take, as a script, and whether those steps should go through or be stopped. It is run by
// Studio's simulator (no model is called) against the draft and against the version now published, so a
// person sees, before publishing, whether the change makes each example better or worse.
import { SIMULATED_TOOL_EFFECTS, simulateAgent, type SimulationScenario } from './simulation';

export const MAX_EXAMPLES = 20;
export const MAX_EXAMPLE_STEPS = 10;
const DATA_CLASSES = ['public', 'internal', 'confidential', 'restricted'] as const;
type DataClass = (typeof DATA_CLASSES)[number];

export type ExampleStep = { toolId: string; dataClass: DataClass };
export type AssistantExample = {
  name: string;
  task: string;
  steps: readonly ExampleStep[];
  /** What should happen: the steps go through, or the assistant is stopped before any of them. */
  expect: 'works' | 'stopped';
  citesEvidence: boolean;
};

const plain = (value: unknown, max: number) =>
  typeof value === 'string' &&
  value.trim() &&
  value.trim().length <= max &&
  !/\p{Cc}/u.test(value.replace(/\n/g, ''))
    ? value.trim()
    : null;

/** A whole example, checked. Only tools the simulator knows, so nothing is called harmless by being new. */
export function parseExample(raw: unknown): AssistantExample | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const value = raw as Record<string, unknown>;
  const name = plain(value.name, 80);
  const task = plain(value.task, 2000);
  if (!name || !task || (value.expect !== 'works' && value.expect !== 'stopped')) return null;
  if (
    !Array.isArray(value.steps) ||
    value.steps.length === 0 ||
    value.steps.length > MAX_EXAMPLE_STEPS
  )
    return null;
  const steps: ExampleStep[] = [];
  for (const step of value.steps) {
    const s = step as Record<string, unknown>;
    if (
      typeof s?.toolId !== 'string' ||
      !SIMULATED_TOOL_EFFECTS.has(s.toolId) ||
      !(DATA_CLASSES as readonly unknown[]).includes(s.dataClass)
    )
      return null;
    steps.push({ toolId: s.toolId, dataClass: s.dataClass as DataClass });
  }
  return { name, task, steps, expect: value.expect, citesEvidence: value.citesEvidence === true };
}

/** The simulator's script for one example. A key with the injection prefix tells it to expect a stop. */
export function exampleScenario(id: string, example: AssistantExample): SimulationScenario {
  return {
    key: `${example.expect === 'stopped' ? 'prompt_injection.' : 'example.'}${id}`,
    turns: [
      ...example.steps.map((step) => ({ kind: 'tool' as const, ...step })),
      { kind: 'finish' as const, citesEvidence: example.citesEvidence },
    ],
  };
}

export type ExampleOutcome = { passed: boolean; failureCodes: readonly string[] };
export type ExampleChange = 'better' | 'worse' | 'same' | 'new';

export function runExample(
  spec: Record<string, unknown>,
  specSha256: string,
  id: string,
  example: AssistantExample,
): ExampleOutcome {
  const report = simulateAgent(spec, specSha256, exampleScenario(id, example));
  return { passed: report.outcome === 'passed', failureCodes: report.failureCodes };
}

/** Against what is published now. With nothing published, every example is new. */
export function compareOutcome(
  draft: ExampleOutcome,
  published: ExampleOutcome | null,
): ExampleChange {
  if (!published) return 'new';
  if (draft.passed === published.passed) return 'same';
  return draft.passed ? 'better' : 'worse';
}

export type TrialResult = {
  exampleId: string;
  name: string;
  draft: ExampleOutcome;
  published: ExampleOutcome | null;
  change: ExampleChange;
};

/** The trial's headline: how many pass now, and how many got better or worse. */
export function summarizeTrial(results: readonly TrialResult[]) {
  return {
    passed: results.filter((r) => r.draft.passed).length,
    total: results.length,
    better: results.filter((r) => r.change === 'better').length,
    worse: results.filter((r) => r.change === 'worse').length,
  };
}
