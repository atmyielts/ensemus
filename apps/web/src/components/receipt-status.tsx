import { ENGLISH, type Text } from '@/lib/text';
import { statusWords, type ReceiptFacts } from './receipt-words';

/**
 * The one way an external action's status is drawn. The label is always there in words, and `unknown`
 * also carries a question mark, so it is never only a colour.
 */
export function ReceiptStatusBadge({ t = ENGLISH, ...facts }: ReceiptFacts & { t?: Text }) {
  const { label, tone } = statusWords(facts, t);
  return (
    <span className={`badge ${tone}`}>
      {facts.status === 'unknown' && <span aria-hidden="true">? </span>}
      {label}
    </span>
  );
}
