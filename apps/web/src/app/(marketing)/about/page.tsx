import { MarketingHead } from '@/components/marketing/shell';
import { marketingCopy } from '@/lib/marketing/copy';

export const metadata = { title: 'About | Ensemus' };

export default function AboutPage() {
  const copy = marketingCopy().about;
  return (
    <>
      <MarketingHead title={copy.title} lead={copy.lead} />
      <div className="mk-prose">
        {copy.mission.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <section className="mk-section" aria-labelledby="founders">
        <h2 id="founders">{copy.foundersTitle}</h2>
        <p className="notice mk-draft">{copy.founderPlaceholderNote}</p>
        <div className="mk-grid gap-above">
          {copy.founders.map((founder, index) => (
            <article className="card" key={index}>
              <h3>{founder.name}</h3>
              <p className="muted">{founder.role}</p>
              <p>{founder.bio}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
