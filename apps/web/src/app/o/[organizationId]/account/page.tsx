import { Card } from '@/components/ui/card';
import { getTenantStanding } from '@ensemus/application/saas/standing';
import { DestinationList, PageHead, formatDateTime } from '@/components/ui';
import { accountDestinations } from '@/lib/account-destinations';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { SubmitButton } from '@/components/submit-button';
import { LANGUAGES, LANGUAGE_NAMES } from '@/lib/i18n';
import { getLanguage } from '@/server/language';
import { setLanguageAction } from '@/server/language-actions';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';

export const generateMetadata = titled('Account');
const standingText: Record<string, { title: string; detail: string }> = phrases({
  active: {
    title: 'Your organization is active',
    detail: 'Everything is available. Your plan and each person’s access decide what they can do.',
  },
  read_only: {
    title: 'Your organization is read-only',
    detail:
      'You can read existing work. Changes are paused while the account issue is resolved. Your data is kept.',
  },
  suspended: {
    title: 'Your organization is suspended',
    detail:
      'Work and agent activity are paused. Your data is kept. The account options below remain available according to your role.',
  },
  offboarding: {
    title: 'Your organization is leaving',
    detail:
      'Work is paused during the transition. The account options available to your role appear below.',
  },
});
export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ language?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const saved = (await searchParams).language === 'saved';
  const language = await getLanguage();
  const tenant = await requireAccountTenant(organizationId);
  const status = await orNotFound(getTenantStanding(tenant.database, tenant.context));
  const words = standingText[status.lifecycle]!;
  const destinations = accountDestinations(organizationId, tenant.context.role).map((item) => ({
    ...item,
    label: t(item.label),
    description: t(item.description),
  }));
  return (
    <div className="stack">
      <PageHead
        title={t('Account')}
        description={t('Your organization’s plan and standing, help from support, and your data.')}
      />
      <Card asChild>
        <section className="card" aria-labelledby="account-standing">
          <div className="spread">
            <h2 id="account-standing">{t(words.title)}</h2>
            <span className={`badge ${status.lifecycle === 'active' ? 'done' : 'attention'}`}>
              {status.lifecycle === 'active' ? t('Active') : t('Needs attention')}
            </span>
          </div>
          <p className="gap-above-small">{t(words.detail)}</p>
          {status.reasonCode && (
            <p className="muted">
              {t.parts('Reason: {value}.', {
                value: status.reasonCode.toLowerCase().replaceAll('_', ' '),
              })}
              {status.changedAt && (
                <>
                  {' '}
                  {t.parts('Changed {when}.', {
                    when: formatDateTime(status.changedAt, t.language),
                  })}
                </>
              )}
            </p>
          )}
        </section>
      </Card>
      <nav aria-label={t('Account settings')}>
        <DestinationList items={destinations} label={t('Account destinations')} />
      </nav>
      <Card asChild>
        <section className="card" aria-labelledby="account-language">
          <h2 id="account-language">{t('Language')}</h2>
          {saved && (
            <p className="notice good" role="status">
              {t('Saved for this browser.')}
            </p>
          )}
          <form className="fields" action={setLanguageAction}>
            <input type="hidden" name="organizationId" value={organizationId} />
            <Label>
              {t('Language for menus and pages')}
              <NativeSelect name="language" defaultValue={language}>
                {LANGUAGES.map((code) => (
                  <option key={code} value={code} lang={code}>
                    {LANGUAGE_NAMES[code]}
                  </option>
                ))}
              </NativeSelect>
            </Label>
            <p className="muted">
              {t(
                'Ózbekça and Русский cover the menus and the pages people use most; the rest stay in English. This browser remembers your choice.',
              )}
            </p>
            <div>
              <SubmitButton working={t('Saving')}>{t('Save language')}</SubmitButton>
            </div>
          </form>
        </section>
      </Card>
    </div>
  );
}
