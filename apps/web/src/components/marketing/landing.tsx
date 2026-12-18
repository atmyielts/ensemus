import Link from 'next/link';
import { marketingCopy } from '@/lib/marketing/copy';

/** The public landing page, shown at `/` to visitors who are not signed in. */
export function Landing() {
  const copy = marketingCopy().landing;
  return (
    <>
      <section className="mk-hero">
        <p className="mk-eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="mk-lead">{copy.lead}</p>
        <div className="mk-cta">
          <Link className="button" href="/sign-up">
            {copy.primary}
          </Link>
          <Link className="button secondary" href="/demo">
            {copy.demo}
          </Link>
          <Link href="/start/invite">{copy.invite}</Link>
        </div>
      </section>
      <section className="mk-section" aria-labelledby="pillars">
        <h2 id="pillars">{copy.pillarsTitle}</h2>
        <div className="mk-grid">
          {copy.pillars.map((pillar) => (
            <article className="card" key={pillar.title}>
              <h3>{pillar.title}</h3>
              <p className="muted">{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mk-section" aria-labelledby="how">
        <h2 id="how">{copy.howTitle}</h2>
        <ol className="mk-steps">
          {copy.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section className="mk-section card" aria-labelledby="closing">
        <h2 id="closing">{copy.closingTitle}</h2>
        <p className="muted">{copy.closingBody}</p>
        <div className="mk-cta">
          <Link className="button" href="/demo">
            {copy.demo}
          </Link>
        </div>
      </section>
    </>
  );
}
