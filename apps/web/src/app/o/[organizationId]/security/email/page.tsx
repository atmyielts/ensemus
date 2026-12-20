import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, PageHead } from '@/components/ui';
import { changeEmailAction, resendVerificationAction } from '@/server/account-mail-actions';
import { getRuntime } from '@/server/runtime';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';

export const generateMetadata = titled('Your email address');

const ERRORS: Record<string, string> = phrases({
  password: 'Your password was not right.',
  address: 'That doesn’t look like an email address.',
  same: 'That is already your email address.',
  rate: 'Too many attempts. Wait a few minutes, then try again.',
  failed: 'We could not start the change. Try again in a few minutes.',
});

const NOTICES: Record<string, string> = phrases({
  sent: 'We’ve sent you a new link. Open it to confirm your address.',
  approve:
    'Check your current inbox. Approve the change there, and we’ll send a last link to the new address. Open that one where you’re signed in.',
  verify:
    'Check the new address’s inbox, and open the link where you’re signed in to finish the change.',
});

export default async function EmailAddressPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { actor } = await requireTenant(organizationId);
  const { mailEnabled } = getRuntime().config;
  const notice = query.notice ? NOTICES[query.notice] : undefined;
  return (
    <>
      <BackLink href={`/o/${organizationId}/security`}>{t('Back to security')}</BackLink>
      <PageHead
        title={t('Your email address')}
        description={t(
          'You sign in with this address, and it is where we send your notifications and password resets.',
        )}
      />
      {query.error && (
        <p className="notice error" role="alert">
          {t(ERRORS[query.error] ?? ERRORS.failed!)}
        </p>
      )}
      {notice && (
        <p className="notice good" role="status">
          {t(notice)}
        </p>
      )}
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="current-address">
            <div className="spread">
              <h2 id="current-address">{actor.email}</h2>
              <span className={`badge ${actor.emailVerified ? 'done' : 'attention'}`}>
                {actor.emailVerified ? t('Confirmed') : t('Not confirmed yet')}
              </span>
            </div>
            {!actor.emailVerified && (
              <>
                <p className="gap-above-small">
                  {t('Confirm it, and we can tell you by email when something needs you.')}
                </p>
                {mailEnabled && (
                  <form
                    className="gap-above"
                    action={resendVerificationAction.bind(null, organizationId)}
                  >
                    <SubmitButton working={t('Sending')}>{t('Send me a link')}</SubmitButton>
                  </form>
                )}
              </>
            )}
          </section>
        </Card>
        <Card asChild>
          <section className="card" aria-labelledby="change-address">
            <h2 id="change-address">{t('Change your email address')}</h2>
            {mailEnabled ? (
              <form
                className="fields gap-above"
                action={changeEmailAction.bind(null, organizationId)}
              >
                <p className="muted">
                  {actor.emailVerified
                    ? t(
                        'Nothing changes until you follow the links we email you, first at this address, then at the new one. Then you’re signed out everywhere else, and we tell this address that it changed.',
                      )
                    : t(
                        'Nothing changes until you follow the links we email you. Then you’re signed out everywhere else, and we tell this address that it changed.',
                      )}
                </p>
                <Label>
                  {t('New email address')}
                  <Input name="email" type="email" autoComplete="email" maxLength={254} required />
                </Label>
                <Label>
                  {t('Your password')}
                  <Input name="password" type="password" autoComplete="current-password" required />
                  <small>{t('We ask again to make sure it’s really you.')}</small>
                </Label>
                <div>
                  <SubmitButton working={t('Sending')}>{t('Email me a link')}</SubmitButton>
                </div>
              </form>
            ) : (
              <p className="muted gap-above-small">
                {t(
                  'Changing your address needs email, which isn’t set up here. Ask whoever looks after Ensemus at your company.',
                )}
              </p>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
