import Link from 'next/link';
import { MarketingHead } from '@/components/marketing/shell';
import { marketingCopy } from '@/lib/marketing/copy';

export const metadata = { title: 'Pricing | Ensemus' };

export default function PricingPage() {
  const copy = marketingCopy().pricing;
  return (
    <>
      <MarketingHead title={copy.title} lead={copy.lead} />
      <div className="mk-grid">
        {copy.plans.map((plan) => (
          <section className="card" key={plan.id} aria-labelledby={`plan-${plan.id}`}>
            <h2 id={`plan-${plan.id}`}>{plan.name}</h2>
            <p className="muted">{plan.for}</p>
            <p className="mk-price">
              <span className="badge">{copy.priceTba}</span>
            </p>
            <ul>
              {plan.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="notice mk-section">{copy.note}</p>
      <div className="mk-cta">
        <Link className="button" href="/contact">
          {copy.cta}
        </Link>
        <Link href="/payments">{marketingCopy().footer.payments}</Link>
      </div>
    </>
  );
}
