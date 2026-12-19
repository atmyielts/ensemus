import { Card } from '@/components/ui/card';
import { businessPayload } from '@/lib/business-action-payload';
import { ENGLISH, type Text } from '@/lib/text';
export { businessActionWords, businessPayload } from '@/lib/business-action-payload';
export function BusinessActionPayload({
  t = ENGLISH,
  tool,
  payload,
}: {
  t?: Text;
  tool: string;
  payload: unknown;
}) {
  const p = businessPayload(tool, payload);
  if (!p)
    return (
      <p className="notice warn">
        {t(
          'This stored business proposal cannot be described safely. Ask for a new proposal before deciding.',
        )}
      </p>
    );
  return (
    <Card asChild>
      <section className="card stack" aria-labelledby="business-exact-heading">
        <h2 id="business-exact-heading">{t('The exact proposed change')}</h2>
        {p.kind === 'update' ? (
          <>
            <dl className="details source-record-fields">
              <div>
                <dt>{t('Source record')}</dt>
                <dd>{p.data.record.external_id}</dd>
              </div>
              <div>
                <dt>{t('Expected source version')}</dt>
                <dd>{p.data.record.expected_version ?? t('Not provided by the source')}</dd>
              </div>
            </dl>
            <dl className="details source-record-fields">
              {Object.entries(p.data.changes).map(([name, value]) => (
                <div key={name}>
                  <dt>
                    {name.replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase())}
                  </dt>
                  <dd>
                    {value === null
                      ? t('Clear this field')
                      : value === ''
                        ? t('Empty text')
                        : String(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : p.kind === 'note' ? (
          <>
            <p>
              {t.parts('Internal note on ticket {ticket}. This does not reply to the customer.', {
                ticket: <span className="source-reference">{p.data.ticket.external_id}</span>,
              })}
            </p>
            <p className="pre-wrap source-reference">{p.data.body}</p>
          </>
        ) : (
          <>
            <p>
              {t('A draft in the accounting system. This does not post an invoice or move money.')}
            </p>
            <dl className="details source-record-fields">
              <div>
                <dt>{t('Customer reference')}</dt>
                <dd>{p.data.customer_ref}</dd>
              </div>
              <div>
                <dt>{t('Currency')}</dt>
                <dd>{p.data.currency}</dd>
              </div>
              {p.data.due_on && (
                <div>
                  <dt>{t('Due date')}</dt>
                  <dd>{p.data.due_on}</dd>
                </div>
              )}
              {p.data.reference && (
                <div>
                  <dt>{t('Reference')}</dt>
                  <dd>{p.data.reference}</dd>
                </div>
              )}
              {p.data.memo && (
                <div>
                  <dt>{t('Memo')}</dt>
                  <dd>{p.data.memo}</dd>
                </div>
              )}
            </dl>
            <ol className="list">
              {p.data.lines.map((line, i) => (
                <li key={i} className="block">
                  <p className="source-reference">{line.description}</p>
                  <dl className="details source-record-fields">
                    <div>
                      <dt>{t('Quantity')}</dt>
                      <dd>{line.quantity}</dd>
                    </div>
                    <div>
                      <dt>{t('Unit price')}</dt>
                      <dd>
                        {line.unit_price} {p.data.currency}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </Card>
  );
}
