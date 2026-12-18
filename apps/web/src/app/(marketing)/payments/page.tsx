import { MarketingHead } from '@/components/marketing/shell';
import { marketingCopy } from '@/lib/marketing/copy';
import { PAYMENT_PROVIDERS } from '@/lib/marketing/helpers';

export const metadata = { title: 'Payments | Ensemus' };

/** A placeholder only: no provider is connected and nothing here calls a payment service. */
export default function PaymentsPage() {
  const copy = marketingCopy().payments;
  return (
    <>
      <MarketingHead title={copy.title} lead={copy.lead} />
      <p className="notice mk-draft" role="status">
        {copy.notLive}
      </p>
      <div className="mk-grid mk-section">
        {PAYMENT_PROVIDERS.map((provider) => (
          <section className="card" key={provider.id} aria-labelledby={`pay-${provider.id}`}>
            <div className="row">
              <h2 id={`pay-${provider.id}`}>{provider.name}</h2>
              <span className="badge">{copy.status}</span>
            </div>
            <p className="muted">{provider.region}</p>
            <p>{copy.providers[provider.id]}</p>
          </section>
        ))}
      </div>
    </>
  );
}
