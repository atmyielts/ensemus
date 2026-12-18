import Link from 'next/link';
import { Check } from 'lucide-react';
import { Arrow, PageHero, SectionHead } from '@/components/marketing/shell';
import { MODES, PAYMENT_PROVIDERS } from '@/lib/marketing/site';
import { signUpHref, siteLanguage } from '@/server/marketing';

export async function generateMetadata() {
  const { t } = await siteLanguage();
  return {
    title: `${t('Pricing')} | Ensemus`,
    description: t(
      'Three ways to run Ensemus: on our cloud, with your own AI providers, or on your own infrastructure.',
    ),
  };
}

const INCLUDED = [
  'A named owner for every piece of work',
  'Approvals before anything consequential',
  'A track record for every assistant',
  'Your organization’s data kept apart from every other',
  'Rules for what each AI model may see',
  'Meetings that turn into suggested work',
  'Repeating work and alerts',
  'English, Uzbek and Russian',
];

export default async function PricingPage() {
  const { t } = await siteLanguage();
  const href = signUpHref();
  return (
    <>
      <PageHero eyebrow={t('Pricing')} title={t('Choose how you run Ensemus')}>
        <p>
          {t('On our cloud, with your own AI providers, or entirely on your own infrastructure.')}
        </p>
      </PageHero>
      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-plans">
            {MODES.map((mode) => {
              const featured = mode.id === 'cloud';
              return (
                <div key={mode.id} className={featured ? 'mk-plan mk-plan-dark' : 'mk-plan'}>
                  <div className="mk-plan-top">
                    <h2>{t(mode.name)}</h2>
                    {featured && <span className="mk-plan-flag">{t('Quickest to start')}</span>}
                  </div>
                  <p>{t(mode.summary)}</p>
                  <p className="mk-price">{t('Price to be announced')}</p>
                  <ul>
                    {mode.points.map((point) => (
                      <li key={point}>
                        <Check aria-hidden="true" />
                        {t(point)}
                      </li>
                    ))}
                  </ul>
                  {mode.id === 'sovereign' ? (
                    <Link className="mk-button mk-button-line mk-button-plain" href="/contact">
                      {t('Talk to us')}
                    </Link>
                  ) : (
                    <Link
                      className={featured ? 'mk-button' : 'mk-button mk-button-ink'}
                      href={href}
                    >
                      {t('Get started')}
                      <Arrow />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="mk-section">
        <div className="mk-wrap">
          <SectionHead
            kicker={t('Every plan')}
            title={t('The whole product, whichever way you run it')}
            center
          />
          <ul className="mk-checks">
            {INCLUDED.map((item) => (
              <li key={item}>
                <Check aria-hidden="true" />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="mk-section">
        <div className="mk-wrap">
          <div className="mk-band mk-pay">
            <div>
              <span className="mk-kicker">{t('Payments')}</span>
              <h2>{t('Pay the way that suits you')}</h2>
              <p>{t('Local payment in Uzbekistan, and cards from anywhere else.')}</p>
            </div>
            <ul className="mk-pay-list">
              {PAYMENT_PROVIDERS.map((provider) => (
                <li key={provider.name}>
                  <strong>{provider.name}</strong>
                  <span>{t(provider.where)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
