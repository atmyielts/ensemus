import Link from 'next/link';
import { MarketingHead } from '@/components/marketing/shell';
import { marketingCopy } from '@/lib/marketing/copy';

export const metadata = { title: 'Product | Ensemus' };

export default function ProductPage() {
  const copy = marketingCopy();
  return (
    <>
      <MarketingHead title={copy.product.title} lead={copy.product.lead} />
      <div className="mk-grid">
        {copy.product.features.map((feature) => (
          <section
            className="card"
            key={feature.id}
            id={feature.id}
            aria-labelledby={`f-${feature.id}`}
          >
            <h2 id={`f-${feature.id}`}>{feature.title}</h2>
            <p>{feature.summary}</p>
            <ul className="muted">
              {feature.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mk-cta mk-section">
        <Link className="button" href="/demo">
          {copy.landing.demo}
        </Link>
        <Link className="button secondary" href="/contact">
          {copy.contact.topics.demo}
        </Link>
      </div>
    </>
  );
}
