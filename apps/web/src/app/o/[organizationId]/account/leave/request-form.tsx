'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

import { useActionState } from 'react';
import { requestOffboardingFormAction } from '@/server/offboarding-actions';
import { AccountActionNotice } from '@/components/account-action-notice';
import { SubmitButton } from '@/components/submit-button';
import { useText } from '@/components/words';
export type OffboardingFormState = {
  values: { confirmName: string };
  code?: string;
  message?: string;
  requested?: boolean;
};
export function OffboardingRequestForm({
  organizationId,
  organizationName,
}: {
  organizationId: string;
  organizationName: string;
}) {
  const t = useText('leave-request');
  const [state, action] = useActionState(
    requestOffboardingFormAction,
    { values: { confirmName: '' } },
    `/o/${organizationId}/account/leave`,
  );
  return (
    <form className="fields form-width" action={action}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <AccountActionNotice
        code={state.code}
        message={state.message}
        organizationId={organizationId}
        returnTo={`/o/${organizationId}/account/leave`}
      />
      {state.requested && (
        <p className="notice" role="status">
          {t('Your offboarding request is recorded. Review its current status above.')}
        </p>
      )}
      <Label>
        {t('Organization name')}
        <Input
          name="confirmName"
          required
          maxLength={120}
          autoComplete="off"
          defaultValue={state.values.confirmName}
          aria-describedby="leave-name-help"
        />
      </Label>
      <small id="leave-name-help">
        {t('Type {name} exactly to confirm.', { name: organizationName })}
      </small>
      <Label className="check">
        <input type="checkbox" name="confirm" value="yes" required />
        {t(
          'I understand that new work will stop and offboarding will begin. This request does not erase data automatically.',
        )}
      </Label>
      <div>
        <SubmitButton className="danger" working={t('Requesting offboarding')}>
          {t('Request offboarding')}
        </SubmitButton>
      </div>
    </form>
  );
}
