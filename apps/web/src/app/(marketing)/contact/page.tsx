import Link from 'next/link';
import { ContactForm } from '@/components/marketing/contact-form';
import { MarketingHead } from '@/components/marketing/shell';
import { marketingCopy } from '@/lib/marketing/copy';
import { MARKETING_CONTACT_EMAIL } from '@/lib/marketing/helpers';

export const metadata = { title: 'Contact | Ensemus' };

export default function ContactPage() {
  const copy = marketingCopy();
  return (
    <>
      <MarketingHead title={copy.contact.title} lead={copy.contact.lead} />
      {MARKETING_CONTACT_EMAIL ? (
        <ContactForm to={MARKETING_CONTACT_EMAIL} copy={copy.contact} />
      ) : (
        <div className="stack">
          <p className="notice">{copy.contact.noAddress}</p>
          <div className="mk-cta">
            <Link className="button" href="/sign-up">
              {copy.nav.signUp}
            </Link>
            <Link className="button secondary" href="/demo">
              {copy.landing.demo}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
