import { DraftNotice, MarketingHead } from '@/components/marketing/shell';
import { marketingCopy } from '@/lib/marketing/copy';

export const metadata = { title: 'Privacy (draft) | Ensemus' };

export default function PrivacyPage() {
  const copy = marketingCopy();
  const page = copy.privacy;
  return (
    <article className="mk-prose">
      <MarketingHead title={page.title} />
      <DraftNotice>{copy.legalDraft}</DraftNotice>
      {page.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
