import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';
import { ENGLISH, type Text } from '@/lib/text';
export function CodeFields({ t = ENGLISH, backup = true }: { t?: Text; backup?: boolean }) {
  return (
    <>
      {backup ? (
        <Label>
          {t('Code type')}
          <NativeSelect name="kind" defaultValue="totp">
            <option value="totp">{t('Authenticator app')}</option>
            <option value="backup_code">{t('Recovery code')}</option>
          </NativeSelect>
        </Label>
      ) : (
        <input type="hidden" name="kind" value="totp" />
      )}
      <Label>
        {t('Verification code')}
        <Input
          name="code"
          type="text"
          autoComplete="one-time-code"
          inputMode={backup ? 'text' : 'numeric'}
          pattern={backup ? '[0-9A-Za-z-]{6,32}' : '[0-9]{6}'}
          maxLength={backup ? 32 : 6}
          minLength={6}
          required
          spellCheck={false}
          autoCapitalize="none"
        />
      </Label>
    </>
  );
}
export function FactorError({ code, t = ENGLISH }: { code?: string | undefined; t?: Text }) {
  if (!code) return null;
  const message =
    code === 'rate'
      ? t('Too many attempts. Wait before trying a new code.')
      : code === 'setup'
        ? t(
            'An authenticator setup is already waiting. Finish with the key you saved. If you lost that key, ask whoever set up Ensemus for your company to reset it before starting again.',
          )
        : code === 'already'
          ? t('Your authenticator app is already set up. Reload this page to manage it.')
          : code === 'enroll'
            ? t('Set up an authenticator app first.')
            : code === 'primary'
              ? t(
                  'Sign in again, then restart setup. If you sign in through your company, sign in there again first. If that still does not work, ask whoever set up Ensemus for your company.',
                )
              : code === 'unavailable'
                ? t('We could not check that just now. Try again with a new code.')
                : t('Those details could not be used. Check them, or wait for the next app code.');
  return (
    <p className="notice error" role="alert">
      {message}
    </p>
  );
}
