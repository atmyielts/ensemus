'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

import { useActionState } from 'react';
import { placeLegalHoldFormAction } from '@/server/lifecycle-actions';
import { AccountActionNotice } from '@/components/account-action-notice';
import { SubmitButton } from '@/components/submit-button';
import { useText } from '@/components/words';
export type LegalHoldFormState = {
  values: { matterRef: string; scopeTokens: string[] };
  code?: string;
  message?: string;
  saved?: boolean;
};
export function LegalHoldForm({
  organizationId,
  targets,
}: {
  organizationId: string;
  targets: readonly {
    type: string;
    label: string;
    items: readonly { id: string; label: string }[];
  }[];
}) {
  const t = useText('legal-hold');
  const [state, action] = useActionState(
    placeLegalHoldFormAction,
    { values: { matterRef: '', scopeTokens: [] } },
    `/o/${organizationId}/account/legal-holds`,
  );
  return (
    <form className="fields form-width" action={action}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <AccountActionNotice
        code={state.code}
        message={state.message}
        organizationId={organizationId}
        returnTo={`/o/${organizationId}/account/legal-holds`}
      />
      {state.saved && (
        <p className="notice good" role="status">
          {t('Legal hold placed. Records within its scope must be preserved until it is released.')}
        </p>
      )}
      <Label>
        {t('Matter reference')}
        <Input
          name="matterRef"
          required
          maxLength={120}
          defaultValue={state.values.matterRef}
          aria-describedby="hold-matter-help"
        />
        <small id="hold-matter-help">
          {t('Use a reference only. Do not enter details of the matter.')}
        </small>
      </Label>
      <Label>
        {t('Records to preserve')}
        <NativeSelect
          name="scopes"
          multiple
          required
          size={8}
          defaultValue={state.values.scopeTokens}
          aria-describedby="hold-scope-help"
        >
          <option value="organization:">{t('Entire organization')}</option>
          {targets.map((group) => (
            <optgroup key={group.type} label={group.label}>
              {group.items.map((item) => (
                <option key={item.id} value={`${group.type}:${item.id}`}>
                  {item.label}
                </option>
              ))}
            </optgroup>
          ))}
        </NativeSelect>
        <small id="hold-scope-help">
          {t(
            'Select one or more records. A client or project also preserves its related files. This list shows up to 100 records per category; the entire-organization option covers all records.',
          )}
        </small>
      </Label>
      <div>
        <SubmitButton working={t('Placing hold')}>{t('Place legal hold')}</SubmitButton>
      </div>
    </form>
  );
}
