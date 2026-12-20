// The safety page's words. A switch's row holds codes, so nothing a person or a model wrote can reach here.

import { ENGLISH, phrase, phrases, type Text } from '../../../../../lib/text';

/** Why someone stopped agents. A list and not a text box: this goes on the audit record. */
export const HALT_REASONS = phrases([
  { code: 'INCIDENT', label: 'A security incident' },
  { code: 'SUSPECTED_INJECTION', label: 'An agent may have been manipulated by something it read' },
  { code: 'UNEXPECTED_ACTIONS', label: 'An agent is doing something it should not' },
  { code: 'COST_CONCERN', label: 'Agents are spending more than expected' },
  { code: 'OTHER', label: 'Another reason' },
] as const);

const REASON_WORDS = new Map<string, string>(HALT_REASONS.map(({ code, label }) => [code, label]));

/** An operator can use any code, so one with no words here is shown as it is. */
export const reasonLabel = (code: string) => REASON_WORDS.get(code) ?? code;

/** Providers with a name, which stays as it is, and the kinds that need a sentence of their own. */
const PROVIDER_NAME: Record<string, string> = {
  openai_hosted: 'OpenAI',
  anthropic_hosted: 'Anthropic',
};
const PROVIDER_KIND: Record<string, string> = phrases({
  openai_compatible: 'Every agent using OpenAI-compatible endpoints',
  local_openai_compatible: 'Every agent using private inference endpoints',
});

function providerScope(kind: string, t: Text) {
  const provider = PROVIDER_NAME[kind];
  return provider
    ? t('Every agent using {provider}', { provider })
    : t(PROVIDER_KIND[kind] ?? phrase('Every agent using one model provider'));
}

/** What a stop covers, in a sentence. `versionName` is the agent's name, when it can still be found. */
export function scopeLabel(
  row: { scope: string; targetRef: string | null },
  versionName?: string,
  t: Text = ENGLISH,
): string {
  switch (row.scope) {
    case 'global':
      return t('Every agent, in every organization on this Ensemus installation');
    case 'organization':
      return t('Every agent in this organization');
    case 'provider':
      return providerScope(row.targetRef ?? '', t);
    case 'agent_version':
      return versionName ? t('One agent: {name}', { name: versionName }) : t('One agent version');
    default:
      return t('Agents across this Ensemus installation');
  }
}
