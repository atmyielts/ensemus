import Link from 'next/link';
import { LegalBody, type LegalSection } from '@/components/marketing/legal';
import { PageHero } from '@/components/marketing/shell';
import type { SiteText } from '@/lib/marketing/i18n';
import { siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('Privacy')} | Ensemus`,
    description: t('How Ensemus handles personal data, in plain words.'),
  };
}

function sections(t: SiteText): readonly LegalSection[] {
  return [
    {
      id: 'website',
      title: t('This website'),
      body: (
        <p>
          {t(
            'This website loads nothing from other companies: no analytics, no advertising and no fonts from elsewhere. It remembers your light or dark choice and your language in your own browser.',
          )}
        </p>
      ),
    },
    {
      id: 'account',
      title: t('Your account'),
      body: (
        <p>
          {t(
            'To create an account we need your name, your email address and a password. Signing in sets a cookie that keeps you signed in. We never store your password itself, only a form of it that cannot be turned back.',
          )}
        </p>
      ),
    },
    {
      id: 'organization',
      title: t('Your organization’s data'),
      body: (
        <>
          <p>
            {t(
              'What your organization puts into Ensemus stays its own. Each organization is kept apart from every other, and only the people your organization allows can see its work.',
            )}
          </p>
          <ul>
            <li>{t('On Ensemus Cloud, we run the service and store your organization’s data.')}</li>
            <li>
              {t('With your own models, we run the service and you choose the AI providers.')}
            </li>
            <li>{t('With Ensemus Sovereign, your organization runs everything itself.')}</li>
          </ul>
        </>
      ),
    },
    {
      id: 'models',
      title: t('AI models'),
      body: (
        <p>
          {t(
            'AI features use models approved for your organization. Your organization’s rules decide what those models may receive.',
          )}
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

export default async function PrivacyPage() {
  const { t } = await siteLanguage();
  return (
    <>
      <PageHero eyebrow={t('Privacy')} title={t('Privacy, in plain words')}>
        <p>{t('What we collect, why, and what stays yours.')}</p>
      </PageHero>
      <LegalBody sections={sections(t)} />
    </>
  );
}
