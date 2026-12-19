import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { ACCOUNT_REASON_CHOICES } from '@/lib/account-reasons';
import { ENGLISH, type Text } from '@/lib/text';

export function AccountReasonSelect({
  t = ENGLISH,
  forAction,
}: {
  t?: Text;
  forAction: keyof typeof ACCOUNT_REASON_CHOICES;
}) {
  return (
    <Label>
      {forAction === 'cancel_offboarding'
        ? t('Reason for cancelling')
        : t('Reason for releasing this hold')}
      <NativeSelect name="reasonCode" required defaultValue="">
        <option value="">{t('Choose a reason')}</option>
        {ACCOUNT_REASON_CHOICES[forAction].map((choice) => (
          <option key={choice.code} value={choice.code}>
            {t(choice.label)}
          </option>
        ))}
      </NativeSelect>
    </Label>
  );
}
