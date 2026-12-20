// What English shows as the word it is stored as (ADR-075). The English stays that word, and the other languages say
// it in full.
import type { ConsentDecision, ConsentState } from '@ensemus/domain/meeting';
import { phrase } from '@/lib/text';

export const CONSENT: Record<ConsentState, string> = {
  none_listed: phrase('none_listed'),
  pending: phrase('Awaiting consent'),
  complete: phrase('Everyone agreed'),
  refused: phrase('refused'),
  withdrawn: phrase('withdrawn'),
};

export const DECISION: Record<ConsentDecision, string> = {
  granted: phrase('granted'),
  declined: phrase('declined'),
  withdrawn: phrase('withdrawn'),
};

export const LEVEL: Record<'public' | 'internal' | 'confidential' | 'restricted', string> = {
  public: phrase('public'),
  internal: phrase('internal'),
  confidential: phrase('confidential'),
  restricted: phrase('restricted'),
};
