import Link from 'next/link';
import { Building2, Mail, ShieldAlert, Sparkles } from 'lucide-react';
import { Arrow, PageHero } from '@/components/marketing/shell';
import { signUpHref, siteLanguage } from '@/server/marketing';
import { getRuntime } from '@/server/runtime';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return { title: `${t('Contact')} | Ensemus`, description: t('How to reach the Ensemus team.') };
}

export default async function ContactPage() {
  const { t } = await siteLanguage();
  const address = getRuntime().config.contacts.general;
  return (
    <>
      <PageHero eyebrow={t('Contact')} title={t('Talk to us')}>
        <p>
          {t('The quickest way to reach the right person depends on where you are with Ensemus.')}
        </p>
      </PageHero>
      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-grid">
            {address && (
              <div className="mk-tile">
                <span className="mk-icon" aria-hidden="true">
                  <Mail />
                </span>
                <h3>{t('Write to us')}</h3>
                <p>
                  {t(
                    'Ask about running Ensemus yourself, prices, or anything these pages do not answer.',
                  )}
                </p>
                <a className="mk-tile-link" href={`mailto:${address}`}>
                  {address}
                </a>
              </div>
            )}
            <div className="mk-tile">
              <span className="mk-icon" aria-hidden="true">
                <Building2 />
              </span>
              <h3>{t('Your organization uses Ensemus')}</h3>
              <p>
                {t(
                  'For access, roles and invitations, ask an owner or admin of your organization. For anything else, open a ticket under Account and support in Ensemus, or write to the contact named in your agreement.',
                )}
              </p>
            </div>
            <div className="mk-tile">
              <span className="mk-icon" aria-hidden="true">
                <Sparkles />
              </span>
              <h3>{t('You want to try it')}</h3>
              <p>{t('Explore Ensemus on an example company before you add your own.')}</p>
              <Link className="mk-tile-link" href={signUpHref()}>
                {t('Create an account')}
                <Arrow />
              </Link>
            </div>
            <div className="mk-tile">
              <span className="mk-icon" aria-hidden="true">
                <ShieldAlert />
              </span>
              <h3>{t('A security concern')}</h3>
              <p>{t('Tell us safely, and find out what happens after you do.')}</p>
              <Link className="mk-tile-link" href="/security">
                {t('Report a concern')}
                <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
