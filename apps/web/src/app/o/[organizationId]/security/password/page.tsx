import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, PageHead } from '@/components/ui';
import { changePasswordAction } from '@/server/account-mail-actions';
import { requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';

export const generateMetadata = titled('Change your password');

const ERRORS: Record<string, string> = phrases({
  current: 'Your current password was not right.',
  match: 'The two new passwords were not the same. Type them again.',
  weak: 'Use a new password of at least 12 characters, and no more than 128.',
  rate: 'Too many attempts. Wait a minute, then try again.',
  failed:
    'We could not change your password. If you sign in through your company, change it there instead.',
});

export default async function ChangePasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  await requireTenant(organizationId);
  return (
    <>
      <BackLink href={`/o/${organizationId}/security`}>{t('Back to security')}</BackLink>
      <PageHead
        title={t('Change your password')}
        description={t(
          'Your password is the same in every company you belong to. Changing it signs you out everywhere else.',
        )}
      />
      {query.error && (
        <p className="notice error" role="alert">
          {t(ERRORS[query.error] ?? ERRORS.failed!)}
        </p>
      )}
      {query.notice === 'changed' && (
        <p className="notice good" role="status">
          {t(
            'Your password is changed. You’re still signed in here, and signed out everywhere else.',
          )}
        </p>
      )}
      <form
        className="card fields form-width"
        action={changePasswordAction.bind(null, organizationId)}
      >
        <Label>
          {t('Current password')}
          <Input name="current" type="password" autoComplete="current-password" required />
        </Label>
        <Label>
          {t('New password')}
          <Input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
          <small>{t('At least 12 characters. A short sentence is easy to remember.')}</small>
        </Label>
        <Label>
          {t('Type the new password again')}
          <Input
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </Label>
        <div>
          <SubmitButton working={t('Changing your password')}>{t('Change password')}</SubmitButton>
        </div>
      </form>
    </>
  );
}
