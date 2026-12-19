// The words and the form of the limits a company sets for its assistants (ADR-074). Pure, so the page, the
// action and the tests all read the same thing. What may be set is decided by the service.
import { COMPANY_LIMIT_RANGES, type CompanyAgentLimits } from '@ensemus/policy/agent-spec-lint';

type Numbered = Exclude<keyof CompanyAgentLimits, 'maxCostUsd' | 'maxDelegationDepth'>;

export const LIMIT_FIELDS: readonly {
  name: Numbered;
  label: string;
  hint: string;
  unit: string;
}[] = [
  {
    name: 'maxModelTurns',
    label: 'Model replies in one run',
    hint: 'How many times it may ask the AI model.',
    unit: 'model replies',
  },
  {
    name: 'maxToolCalls',
    label: 'Ability uses in one run',
    hint: 'How many times it may use an ability, such as reading a file. 0 means none.',
    unit: 'ability uses',
  },
  {
    name: 'maxTotalTokens',
    label: 'Tokens in one run',
    hint: 'A token is a piece of a word. This counts all the text it sends and receives.',
    unit: 'tokens',
  },
  {
    name: 'timeoutSeconds',
    label: 'Working time in one run, in seconds',
    hint: 'Waiting for a person does not count.',
    unit: 'seconds of working time',
  },
];

/** The page says what the platform itself allows only where that number would mean something to a person. */
export const platformMost = (name: Numbered): number | null =>
  name === 'maxModelTurns' || name === 'maxToolCalls' ? COMPANY_LIMIT_RANGES[name][1] : null;

export const MOST_LEVELS = COMPANY_LIMIT_RANGES.maxDelegationDepth[1];

export function handOnWords(levels: number): string {
  if (levels === 0) return 'Not allowed';
  return levels === 1 ? '1 level' : `${levels} levels`;
}

/** Every limit in one line each, the ones nobody set included. */
export function limitLines(
  limits: CompanyAgentLimits,
): readonly { label: string; value: string }[] {
  return [
    { label: 'Handing work to another assistant', value: handOnWords(limits.maxDelegationDepth) },
    ...LIMIT_FIELDS.map(({ name, label, unit }) => {
      const value = limits[name];
      return {
        label,
        value:
          value === null ? 'No company limit' : `At most ${value.toLocaleString('en-US')} ${unit}`,
      };
    }),
    {
      label: 'Spending in one run',
      value: limits.maxCostUsd === null ? 'No company limit' : `At most USD ${limits.maxCostUsd}`,
    },
  ];
}

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
};

/** A whole number and nothing else: no sign, no decimals, no 1e3. Null when it is not one. */
const whole = (value: string) => (/^(0|[1-9]\d{0,15})$/.test(value) ? Number(value) : null);

/** Null when anything typed is not a plain amount. An empty field is "no company limit". */
export function limitsFromForm(form: FormData): CompanyAgentLimits | null {
  const depth = whole(text(form, 'maxDelegationDepth'));
  if (depth === null) return null;
  const limits: CompanyAgentLimits = {
    maxDelegationDepth: depth,
    maxModelTurns: null,
    maxToolCalls: null,
    maxTotalTokens: null,
    maxCostUsd: text(form, 'maxCostUsd') || null,
    timeoutSeconds: null,
  };
  for (const { name } of LIMIT_FIELDS) {
    const typed = text(form, name);
    if (!typed) continue;
    const value = whole(typed);
    if (value === null) return null;
    limits[name] = value;
  }
  return limits;
}

/** The latest version the form was filled in against. 0 when there was none. */
export const expectedVersionFrom = (form: FormData) => whole(text(form, 'version'));
