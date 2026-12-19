import Link from 'next/link';
import type { ReactNode } from 'react';
import { siteLanguage } from '@/server/marketing';
import { Brand } from './brand';
import { InstantTheme } from './instant-theme';
import { LanguageMenu } from './language-menu';
import { Vignette } from './vignettes';
import './marketing.css';

/**
 * The marketing look around the sign-in, sign-up, two-step, invitation and password pages. It only frames
 * them: each page still renders its own main, form, action and messages, unchanged, beside this panel.
 */
export async function AuthFrame({ children }: { children: ReactNode }) {
  const { language, t } = await siteLanguage();
  return (
    <div className="mk-auth">
      <InstantTheme />
      <aside className="mk-auth-art" aria-label={t('About Ensemus')}>
        <div className="mk-auth-top">
          <Brand />
          <div className="mk-auth-links">
            <Link href="/product">{t('Product')}</Link>
            <LanguageMenu current={language} label={t('Language')} />
          </div>
        </div>
        <div className="mk-auth-scene">
          <Vignette id="approve" />
        </div>
        <blockquote>
          {t('AI assistants that work beside your people.')}
          <span>
            {t(
              'Every task has an owner, consequential actions wait for a person’s approval, and your organization’s data stays its own.',
            )}
          </span>
        </blockquote>
      </aside>
      <div className="mk-auth-form">{children}</div>
    </div>
  );
}
