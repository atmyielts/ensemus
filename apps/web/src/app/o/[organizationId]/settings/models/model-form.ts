// What the model settings forms send and what the pages call things. Pure, so it runs in a unit test, and
// so nothing here can reach a key: the key field is read in one action and nowhere else.
import type { CreateModelProfile, UpdateModelProfile } from '@ensemus/contracts/ai';
import { z } from 'zod';
import type { Language } from '../../../../../lib/i18n';
import { phrase, phrases } from '../../../../../lib/text';

/** The names stay as the providers write them, so only the last two are words to translate. */
export const PROVIDER_LABEL: Record<string, string> = {
  openai_hosted: 'OpenAI',
  anthropic_hosted: 'Anthropic',
  gemini_hosted: 'Google Gemini',
  azure_openai: 'Azure OpenAI',
  bedrock_hosted: 'Amazon Bedrock',
  openai_compatible: phrase('Another provider, on a public address'),
  local_openai_compatible: phrase('A model on your own network'),
};

/**
 * Where each of these providers always is, so nobody has to look it up. Every other kind has an address of the
 * customer's own. The same addresses as `checkEndpoint` in @ensemus/policy accepts, and a test holds them equal.
 */
export const PROVIDER_ADDRESS: Readonly<Record<string, string>> = {
  openai_hosted: 'https://api.openai.com/v1',
  anthropic_hosted: 'https://api.anthropic.com/v1',
  gemini_hosted: 'https://generativelanguage.googleapis.com/v1beta',
};

/** What a person sees instead of a status name, and the badge's tone. */
export const STATUS_LOOK: Record<string, { label: string; tone: string }> = phrases({
  draft: { label: 'Not tested yet', tone: '' },
  probing: { label: 'Being tested', tone: 'active' },
  probe_failed: { label: 'Test failed', tone: 'bad' },
  active: { label: 'Active', tone: 'done' },
  disabled: { label: 'Turned off', tone: '' },
});

export const RETENTION_LABEL: Record<string, string> = phrases({
  unreviewed: 'Nobody has reviewed their terms',
  contract_recorded: 'Their terms are recorded',
  self_hosted: 'We run this model ourselves',
});

export const CAPABILITY_LABEL: Record<string, string> = phrases({
  text: 'Text',
  tools: 'Tool calls',
  structured_output: 'Structured output',
  vision: 'Images',
  long_context: 'Long documents',
});

export const CLASS_LABEL: Record<string, string> = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
});

export const PURPOSE_LABEL: Record<string, string> = phrases({
  classify: 'Sorting',
  extract: 'Pulling out details',
  reason: 'Working things out',
  research: 'Research',
  compose: 'Writing',
  embed: 'Embedding knowledge',
  rerank: 'Ranking evidence',
  answer: 'Answering questions',
});

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
};
const orNull = (value: string) => (value ? value : null);
const strings = (form: FormData, name: string) =>
  form.getAll(name).filter((value): value is string => typeof value === 'string');

/** The fields the create and edit forms share. Anything malformed is the schema's to refuse. */
function sharedFields(form: FormData) {
  return {
    // A provider's case-sensitive model identifier is not a database UUID.
    model_id: typeof form.get('modelId') === 'string' ? String(form.get('modelId')).trim() : '',
    alias: text(form, 'alias'),
    endpoint_url: text(form, 'endpointUrl'),
    region: orNull(text(form, 'region')),
    capabilities: strings(form, 'capabilities'),
    limits: {
      max_input_tokens: Number.parseInt(text(form, 'maxInputTokens'), 10),
      max_output_tokens: Number.parseInt(text(form, 'maxOutputTokens'), 10),
    },
    allowed_classes: strings(form, 'allowedClasses'),
    allowed_purposes: strings(form, 'allowedPurposes'),
    retention_basis: text(form, 'retentionBasis'),
    contract_ref: orNull(text(form, 'contractRef')),
    fallback_profile_ids: strings(form, 'fallback'),
  };
}

/**
 * A new profile, as the service expects it, unchecked. Who pays is not on this form: a key a customer
 * enters here is the customer's, and an Ensemus-managed model is not something a tenant can declare.
 */
export function createInputFromForm(form: FormData): CreateModelProfile {
  const fields = sharedFields(form);
  const kind = text(form, 'providerKind');
  return {
    ...fields,
    endpoint_url: fields.endpoint_url || (PROVIDER_ADDRESS[kind] ?? ''),
    provider_kind: kind,
    billing_owner: 'customer',
  } as CreateModelProfile;
}

/** A change to a profile, unchecked. Sending the endpoint when it did not change voids nothing. */
export function updateInputFromForm(form: FormData): UpdateModelProfile {
  return {
    ...sharedFields(form),
    expected_version: Number.parseInt(text(form, 'version'), 10),
  } as UpdateModelProfile;
}

/**
 * The key, once. No spaces or control characters, because it goes into a request header, and a pasted
 * line break would otherwise be a way to add one. Refusal says nothing about what was sent.
 */
export const modelKeySchema = z
  .string()
  .trim()
  .min(1)
  .max(8192)
  .regex(/^[\x21-\x7e]+$/);

/**
 * Amazon hands out its Bedrock key as one line of text, and the adapter takes it inside a small structure that
 * says which sort of key it is. A person pastes what they were given, and this puts it in that structure.
 */
export function keyAsStored(kind: string, key: string): string {
  const typed = key.trim();
  return kind === 'bedrock_hosted' && typed.startsWith('ABSK')
    ? JSON.stringify({ apiKey: typed })
    : typed;
}

/** The body of the credential route, which takes the key once and answers with the view. */
export const modelCredentialRequestSchema = z.strictObject({
  expected_version: z.int().min(1),
  key: z.string().min(1).max(8192),
});

export const activateRequestSchema = z.strictObject({
  expected_version: z.int().min(1),
});

/** Whole micro-dollars per million tokens, with a decimal dollar figure on the form. */
export function usdPerMtokToMicros(value: string): number | null {
  const figure = value.trim();
  if (!/^\d{1,9}(\.\d{1,6})?$/.test(figure)) return null;
  const [whole = '0', fraction = ''] = figure.split('.');
  return Number(whole) * 1_000_000 + Number(fraction.padEnd(6, '0'));
}

/** The other way, for showing a rate. Never through a float, so it says exactly what was entered. */
export function microsToUsd(micros: number): string {
  const whole = Math.floor(micros / 1_000_000);
  const fraction = String(micros % 1_000_000)
    .padStart(6, '0')
    .replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : String(whole);
}

/** The same rate as a page shows it: Uzbek and Russian write the fraction after a comma. */
export const usdText = (micros: number, language: Language = 'en') =>
  language === 'en' ? microsToUsd(micros) : microsToUsd(micros).replace('.', ',');
