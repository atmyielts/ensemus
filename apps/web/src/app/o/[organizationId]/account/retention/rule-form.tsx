'use client';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';

import { useActionState } from 'react';

import { setRetentionRuleFormAction } from '@/server/lifecycle-actions';
import { AccountActionNotice } from '@/components/account-action-notice';
import { SubmitButton } from '@/components/submit-button';
import { useText } from '@/components/words';
export type RetentionRuleFormState = {
  values: { dataCategory: string; classification: string; retainDays: string; basisRef: string };
  code?: string;
  message?: string;
  saved?: boolean;
};
type Choice = { value: string; label: string };
export function RetentionRuleForm({
  organizationId,
  categories,
  classifications,
}: {
  organizationId: string;
  categories: readonly Choice[];
  classifications: readonly Choice[];
}) {
  const t = useText('retention-rule');
  const [state, action] = useActionState(
    setRetentionRuleFormAction,
    { values: { dataCategory: 'raw_files', classification: '*', retainDays: '', basisRef: '' } },
    `/o/${organizationId}/account/retention`,
  );
  const values = state.values;
  return (
    <form className="fields form-width" action={action}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <AccountActionNotice
        code={state.code}
        message={state.message}
        organizationId={organizationId}
        returnTo={`/o/${organizationId}/account/retention`}
      />
      {state.saved && (
        <p className="notice good" role="status">
          {t(
            'Retention rule saved. It replaces the previous rule for this category and classification.',
          )}
        </p>
      )}
      <Label>
        {t('Data category')}
        <NativeSelect name="dataCategory" defaultValue={values.dataCategory}>
          {categories.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </NativeSelect>
      </Label>
      <Label>
        {t('Classification')}
        <NativeSelect name="classification" defaultValue={values.classification}>
          <option value="*">{t('All classifications without their own rule')}</option>
          {classifications.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </NativeSelect>
      </Label>
      <Label>
        {t('Retention period in days')} <small>{t('Optional')}</small>
        <Input
          type="number"
          name="retainDays"
          min={1}
          max={36500}
          step={1}
          defaultValue={values.retainDays}
          aria-describedby="retention-days-help"
        />
        <small id="retention-days-help">
          {t(
            'Leave empty to retain indefinitely. Enter only a period approved for this data. Audit logs and transaction records are retained by their own mechanism.',
          )}
        </small>
      </Label>
      <Label>
        {t('Sign-off reference')}
        <Input
          name="basisRef"
          required
          maxLength={200}
          defaultValue={values.basisRef}
          aria-describedby="retention-basis-help"
        />
        <small id="retention-basis-help">
          {t('Reference the approved policy or agreement. Do not paste its contents.')}
        </small>
      </Label>
      <div>
        <SubmitButton working={t('Saving rule')}>{t('Save retention rule')}</SubmitButton>
      </div>
    </form>
  );
}
