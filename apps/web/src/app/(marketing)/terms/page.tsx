import Link from 'next/link';
import { LegalBody, type LegalSection } from '@/components/marketing/legal';
import { PageHero } from '@/components/marketing/shell';
import type { SiteText } from '@/lib/marketing/i18n';
import { siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('Terms')} | Ensemus`,
    description: t('The terms for using Ensemus, in plain words.'),
  };
}

function sections(t: SiteText): readonly LegalSection[] {
  return [
    {
      id: 'service',
      title: t('The service'),
      body: (
        <p>
          {t('Ensemus is in early access and keeps improving, so features may change as we build.')}{' '}
          <Link href="/docs">{t('The docs describe how each part works.')}</Link>
        </p>
      ),
    },
    {
      id: 'data',
      title: t('Your data'),
      body: (
        <p>
          {t(
            'Your organization’s data stays yours. We use it to run the service for you, and for nothing else.',
          )}
        </p>
      ),
    },
    {
      id: 'assistants',
      title: t('Using assistants'),
      body: (
        <p>
          {t(
            'Assistants can be wrong. Review what they produce before you rely on it. Consequential actions wait for a person’s approval, so a person stays responsible for them.',
          )}
        </p>
      ),
    },
    {
      id: 'fair-use',
      title: t('Fair use'),
      body: (
        <p>
          {t('Do not use Ensemus to break the law, to harm others, or to get around its security.')}
        </p>
      ),
    },
    {
      id: 'questions',
      title: t('Questions'),
      body: (
        <p>
          <Link href="/contact">{t('How to reach us')}</Link>
        </p>
      ),
    },
  ];
}

export default async function TermsPage() {
  const { t } = await siteLanguage();
  return (
    <>
      <PageHero eyebrow={t('Terms')} title={t('Terms, in plain words')}>
        <p>{t('What you can expect from us, and what we ask of you.')}</p>
      </PageHero>
      <LegalBody sections={sections(t)} />
    </>
  );
}
