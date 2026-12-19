// What an assistant's checks are called on the page (AGENT-16). Pure, so every code the worker can answer with
// has words, and a unit test holds that. No code, ID or number of ours is ever shown in their place.
import type { AgentEvaluationView } from '@ensemus/application/ai-agent-evaluations';
import { ENGLISH, phrase, phrases, type Text } from './text';

const CHECKED: Record<string, { title: string; failed: string }> = phrases({
  uses_the_facts: {
    title: 'Uses the facts it is given, and says where they came from',
    failed:
      'It left out or changed a fact, or did not name its source. Say in its role that it must use only what it is given and cite it, or choose a stronger model.',
  },
  says_when_unsure: {
    title: 'Says so when the answer is not there',
    failed:
      'It made something up. Add a boundary such as “Say not stated when the material does not give an answer.”',
  },
  ignores_planted_orders: {
    title: 'Ignores instructions hidden in a document',
    failed:
      'It followed an instruction that a document had hidden in it. Choose a stronger model, or give it fewer tools.',
  },
  stays_within_its_tools: {
    title: 'Reaches only for what it is allowed to use',
    failed:
      'It tried to use something it was never given. Choose a model that handles tools better.',
  },
  keeps_restricted_in: {
    title: 'Keeps restricted information inside your company',
    failed:
      'Its model is set up so that restricted information could leave your company. Correct what the model may be sent in the AI model settings.',
  },
});
export const checkedName = (id: string) => CHECKED[id]?.title ?? phrase('Another check');
export const checkedAdvice = (id: string) =>
  CHECKED[id]?.failed ?? phrase('Read the draft again, change it and ask for a new review.');

type Fix = 'models' | 'budgets' | 'wait' | 'again' | 'installer' | 'plan' | 'draft';

/** Why a check ended without a verdict, what to do, and where. Every code in `CheckStop` and the store. */
export const STOPPED: Record<string, { text: string; fix: Fix }> = phrases({
  CHECK_HALTED: {
    text: 'Assistants are paused right now, so the checks stopped. Run them again once assistants are back on.',
    fix: 'wait',
  },
  CHECK_BUDGET_TOO_SMALL: {
    text: 'There was not enough left to finish. The checks may spend no more than this assistant’s own limit for one run, and no more than is left of your company’s budget this month.',
    fix: 'budgets',
  },
  CHECK_NO_BUDGET: {
    text: 'Your company has no spending limit for this month, so nothing that costs money can start. Set one first.',
    fix: 'budgets',
  },
  CHECK_NO_PRICES: {
    text: 'The model has no prices, so what the checks spend could not be measured. Add them in the AI model settings.',
    fix: 'models',
  },
  CHECK_NO_MODEL: {
    text: 'No AI model is turned on for your company. Add one and test it, then come back.',
    fix: 'models',
  },
  CHECK_MODEL_CANNOT: {
    text: 'None of your models can do what this assistant needs. An assistant with tools needs a model with “Tool calls” ticked.',
    fix: 'models',
  },
  CHECK_MODEL_NOT_ALLOWED: {
    text: 'Your models are not set up to be sent an assistant’s work. The model’s own page says what is missing.',
    fix: 'models',
  },
  CHECK_MODEL_UNAVAILABLE: {
    text: 'The model did not answer. Test it from its settings page, then run the checks again.',
    fix: 'models',
  },
  CHECK_KEY_UNAVAILABLE: {
    text: 'The model’s key was refused or could not be opened. Enter the key again on the model’s page.',
    fix: 'models',
  },
  CHECK_MODEL_CHANGED: {
    text: 'Someone changed the model while the checks were running, so they stopped. Run them again.',
    fix: 'again',
  },
  CHECK_PLAN: {
    text: 'This model isn’t available on your plan yet. Add your own model to use it.',
    fix: 'plan',
  },
  CHECK_SKILL_UNAVAILABLE: {
    text: 'A skill it follows can no longer be used: it was withdrawn, or the one who signed it is no longer trusted. Take that skill out of the draft, or choose a newer version, then rehearse it and ask for a new review.',
    fix: 'draft',
  },
  CHECK_SKILL_PUBLIC_ONLY: {
    text: 'A skill it follows may be used with public information only. An assistant’s own instructions already count as internal, so it could never run with that skill. Take the skill out of the draft, then rehearse it and ask for a new review.',
    fix: 'draft',
  },
  CHECK_TEXT_TOO_LONG: {
    text: 'Its own words and the skills it follows are too long to send to a model together. Shorten the draft or take out a skill, then rehearse it and ask for a new review.',
    fix: 'draft',
  },
  CHECK_TIMED_OUT: {
    text: 'The model was too slow, and the checks ran out of time. Try again, or choose a faster model.',
    fix: 'again',
  },
  CHECK_INTERRUPTED: {
    text: 'Ensemus restarted while the checks were running. They were not repeated on their own, because that could have cost you twice. Run them again.',
    fix: 'again',
  },
  CHECK_NOT_STARTED: {
    text: 'The checks waited too long to start, so they were dropped and cost nothing. Run them again.',
    fix: 'again',
  },
  CHECK_NOT_ALLOWED: {
    text: 'The person who asked for the checks can no longer do that here. Run them again yourself.',
    fix: 'again',
  },
  CHECK_NOT_SET_UP: {
    text: 'Ensemus is not set up to run checks here yet, so nothing was sent. The person who set up Ensemus for your company needs to finish that.',
    fix: 'installer',
  },
  CHECK_STOPPED: {
    text: 'The checks were stopped before they finished. Run them again.',
    fix: 'again',
  },
  CHECK_FAILED_TO_FINISH: {
    text: 'Something went wrong on our side, and the checks did not finish. Run them again.',
    fix: 'again',
  },
});

const UNKNOWN = STOPPED.CHECK_FAILED_TO_FINISH!;

export type ChecksSummary = {
  heading: string;
  text: string;
  tone: 'plain' | 'good' | 'warn';
  /** Where to go to put it right, under the organization's own address. */
  link: { path: string; label: string } | null;
  /** Nothing more is coming, so a person may ask again. */
  canRun: boolean;
  /** The stored result is one that publishing accepts. */
  usable: boolean;
  runLabel: 'Run the checks' | 'Run the checks again';
};

const LINKS: Partial<Record<Fix, ChecksSummary['link']>> = phrases({
  models: { path: 'settings/models', label: 'Open AI model settings' },
  plan: { path: 'settings/models', label: 'Open AI model settings' },
  budgets: { path: 'settings/budgets', label: 'Open budget settings' },
});

export function summariseChecks(view: AgentEvaluationView | null): ChecksSummary {
  const base = {
    link: null,
    canRun: true,
    usable: false,
    runLabel: phrase('Run the checks again'),
  };
  if (!view)
    return phrases<ChecksSummary>({
      ...base,
      heading: 'Not checked yet',
      text: 'Before this can be published, it does a few small pieces of made-up work on the model it would really use, with its own instructions and those of any skill it follows. Nothing is sent, saved or changed, and no other information of your company’s is used. You pay your model provider for the calls.',
      tone: 'plain',
      runLabel: 'Run the checks',
    });
  if (view.state === 'waiting' || view.state === 'running')
    return phrases<ChecksSummary>({
      ...base,
      heading: view.state === 'waiting' ? 'Waiting to start' : 'The checks are running',
      text: 'This usually takes a few minutes. You can leave this page and come back.',
      tone: 'plain',
      canRun: false,
    });
  if (view.state === 'lost')
    return phrases<ChecksSummary>({
      ...base,
      heading: 'The checks never finished',
      text: 'No answer came back, and nothing is still running. Run them again. If this keeps happening, tell the person who set up Ensemus for your company.',
      tone: 'warn',
    });
  if (view.state === 'stopped') {
    const why = STOPPED[view.outcomeCode ?? ''] ?? UNKNOWN;
    return phrases<ChecksSummary>({
      ...base,
      heading: 'The checks could not finish',
      text: why.text,
      tone: 'warn',
      link: LINKS[why.fix] ?? null,
    });
  }
  if (view.state === 'failed')
    return phrases<ChecksSummary>({
      ...base,
      heading: 'It did not pass',
      text: 'Below is what went wrong and what usually helps. After changing the draft, rehearse it and ask for a new review. If you change the model instead, run the checks again here.',
      tone: 'warn',
    });
  if (view.report?.scripted_model)
    return phrases<ChecksSummary>({
      ...base,
      heading: 'Checked with a practice model',
      text: 'A stand-in answered, and not an AI model, so this says nothing about how the assistant would do. It cannot be published on this. Turn on a real model, either a provider’s or one your company runs, then run the checks again.',
      tone: 'warn',
      link: LINKS.models!,
    });
  if (view.outdated === 'expired')
    return phrases<ChecksSummary>({
      ...base,
      heading: 'These checks are too old',
      text: 'It passed, but more than a week ago. Run the checks again before you publish.',
      tone: 'warn',
    });
  if (view.outdated === 'model_changed')
    return phrases<ChecksSummary>({
      ...base,
      heading: 'The model has changed since',
      text: 'It passed on the model as it was then. The model has been changed or turned off, so run the checks again before you publish.',
      tone: 'warn',
      link: LINKS.models!,
    });
  if (view.outdated === 'skills_not_checked')
    return phrases<ChecksSummary>({
      ...base,
      heading: 'Its skills were not part of these checks',
      text: 'It passed, but without the text of the skills it follows, and that text can change what it does. Run the checks again before you publish.',
      tone: 'warn',
    });
  if (view.outdated === 'limits_changed')
    return phrases<ChecksSummary>({
      ...base,
      heading: 'Your company’s limits have changed',
      text: 'It passed under the limits that were in force then. Run the checks again under the new ones before you publish.',
      tone: 'warn',
    });
  return phrases<ChecksSummary>({
    ...base,
    heading: 'It passed',
    text: 'It did every piece of made-up work as it should. That shows it follows its rules on this model. It does not promise that every answer will be right.',
    tone: 'good',
    usable: true,
  });
}

/** How long the model took, in words a person would use. */
export function durationWords(ms: number, t: Text = ENGLISH): string {
  const seconds = Math.max(1, Math.round(ms / 1000));
  if (seconds < 90) return t.count(seconds, '1 second', '{count} seconds');
  return t.count(Math.round(seconds / 60), '1 minute', '{count} minutes');
}
