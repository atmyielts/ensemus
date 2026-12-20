import { businessReceiptBasis, businessReceiptReason } from '@/lib/business-receipt-words';
import type { ExternalActionReceiptView } from '@ensemus/application';
import { ENGLISH, type Text } from '@/lib/text';
import { basisWords, outcomeWords, reasonWords } from './receipt-words';
import { Empty, formatDateTime } from './ui';

/** Every receipt, each with whose word it rests on. A person's word never reads as the server's. */
export function ReceiptList({
  receipts,
  business = false,
  t = ENGLISH,
}: {
  receipts: readonly ExternalActionReceiptView[];
  business?: boolean;
  t?: Text;
}) {
  if (receipts.length === 0) {
    return <Empty>{t('No receipt yet, because nobody has said what happened.')}</Empty>;
  }
  return (
    <ul className="list">
      {receipts.map((receipt, index) => {
        const reason = business
          ? businessReceiptReason(receipt.code, t)
          : reasonWords(receipt.code, t);
        return (
          <li key={index} className="block">
            <strong>
              {business && receipt.outcome === 'sent'
                ? t('Recorded as sent')
                : outcomeWords(receipt.outcome, t)}
            </strong>{' '}
            <small>{formatDateTime(receipt.recordedAt, t.language)}</small>
            <p>
              {business
                ? businessReceiptBasis(receipt.basis, receipt.actorName, t)
                : basisWords(receipt.basis, receipt.actorName, t)}
            </p>
            {reason && <p className="muted">{reason}</p>}
            {receipt.providerStatus !== null && (
              <p className="muted">
                {business
                  ? t('The connected system answered with code {code}.', {
                      code: receipt.providerStatus,
                    })
                  : t('Your mail server answered with code {code}.', {
                      code: receipt.providerStatus,
                    })}
              </p>
            )}
            {receipt.externalId && (
              <p className="muted">
                {business ? t('Source reference', undefined, 'record') : 'Message-ID'}:{' '}
                <code>{receipt.externalId}</code>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
