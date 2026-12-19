import { ENGLISH, phrases, type Text } from './text';

/** Business receipts describe the connected system and keep a person's report distinct from proof. */
export function businessStatusExplanation(
  facts: {
    status: string;
    resolvedByName: string | null;
    statusReason?: string | null;
  },
  t: Text = ENGLISH,
): string {
  const name = facts.resolvedByName;
  if (facts.status === 'awaiting_approval')
    return t(
      'Nothing has been sent. An independent reviewer must approve the exact proposal first.',
    );
  if (facts.status === 'ready')
    return t('The proposal is approved and waiting to be attempted in the connected system.');
  if (facts.status === 'sending')
    return t('Ensemus has recorded an attempt and is contacting the connected system.');
  if (facts.status === 'reconciling')
    return t(
      'The attempt has no definite answer yet. Ensemus is checking what happened before any further attempt.',
    );
  if (facts.status === 'sent')
    return facts.statusReason !== 'PERSON_CONFIRMED_SENT'
      ? t(
          'The connected system accepted this action. Check the source record for its resulting state.',
        )
      : name
        ? t(
            '{name} reported that the change was sent. This is their finding; the connected system did not confirm it.',
            { name },
          )
        : t(
            'Someone no longer here reported that the change was sent. This is their finding; the connected system did not confirm it.',
          );
  if (facts.status === 'unknown')
    return t(
      'The change may have happened. Ensemus will not retry it by itself. Check the connected system using the request key below, then record what you found.',
    );
  if (facts.status === 'failed' && facts.statusReason === 'PERSON_CONFIRMED_NOT_SENT')
    return name
      ? t(
          '{name} reported that it was not sent. This rests on their finding. Asking again needs a new approval.',
          { name },
        )
      : t(
          'Someone no longer here reported that it was not sent. This rests on their finding. Asking again needs a new approval.',
        );
  if (facts.status === 'failed')
    return t(
      'This action was not sent, or the connected system definitely refused it. Asking again creates a new proposal that needs another approval.',
    );
  if (facts.status === 'cancelled')
    return t('This proposal cannot be sent. A changed proposal needs a new independent approval.');
  return t('This outcome cannot be described safely. Check its receipts before relying on it.');
}
export function businessReceiptBasis(
  basis: string,
  person: string | null,
  t: Text = ENGLISH,
): string {
  switch (basis) {
    case 'provider':
      return t('On the connected system’s word');
    case 'reconciliation':
      return t('On the connected system’s word when checked afterwards');
    case 'person':
      return person
        ? t('Reported by {name}, after checking', { name: person })
        : t('Reported by someone no longer here, after checking');
    case 'system':
      return t('From Ensemus’s records; nothing was sent');
    default:
      return t('No recognized basis was recorded');
  }
}
const REASONS: Record<string, string> = phrases({
  ACCESS_REVOKED: 'Current source or Work access no longer permits this change.',
  SCOPE_NOT_GRANTED: 'The connection no longer has the scopes needed for this change.',
  PAYLOAD_CHANGED: 'The source snapshot or exact proposal no longer matches.',
  CONNECTION_NOT_ACTIVE: 'The connection is no longer active.',
  CONNECTION_CHANGED: 'The connection is no longer eligible for this proposal.',
  REFUSED_BY_PROVIDER: 'The connected system refused the change.',
  ACCEPTED_BY_PROVIDER: 'The connected system accepted the change.',
  CONNECTOR_UNAVAILABLE: 'This connection is not available for actions.',
  CREDENTIAL_UNAVAILABLE: 'The connection credential could not be used.',
  SUPERSEDED: 'A new proposal replaced this one.',
  WORK_STOPPED: 'The Work was stopped.',
  PROVIDER_CANNOT_ANSWER: 'The connected system cannot confirm what happened.',
  PROVIDER_FOUND_IT: 'The connected system found the earlier change.',
  PROVIDER_DID_NOT_FIND_IT:
    'The lookup did not find the change. Its certainty depends on the connection’s verification capability.',
  APPROVAL_DENIED: 'The reviewer denied this proposal.',
  APPROVAL_EXPIRED: 'The approval expired.',
  APPROVAL_NOT_VALID: 'The approval no longer permits this action.',
});
export function businessReceiptReason(code: string | null, t: Text = ENGLISH): string | null {
  return code ? t(REASONS[code] ?? 'No further verified detail is available.') : null;
}
