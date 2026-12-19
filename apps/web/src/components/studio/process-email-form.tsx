'use client';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

import { useActionState, useEffect, useId, useRef } from 'react';
import { proposeWorkflowEmailAction } from '@/server/process-run-actions';
import type { ProcessRunFormState } from '@/lib/process-run-input';
import { ErrorNotice } from '../ui';
import { SubmitButton } from '../submit-button';
import { useText } from '../words';
export function ProcessEmailForm({
  organizationId,
  runId,
  stepKey,
  requestKey,
}: {
  organizationId: string;
  runId: string;
  stepKey: string;
  requestKey: string;
}) {
  const t = useText('workflow-email');
  const [state, action] = useActionState<ProcessRunFormState, FormData>(
      proposeWorkflowEmailAction,
      {},
    ),
    prefix = useId(),
    error = useRef<HTMLDivElement>(null),
    values = state.values;
  useEffect(() => {
    if (state.code) error.current?.focus();
  }, [state]);
  return (
    <form
      action={action}
      className="fields"
      aria-label={t('Propose this step email for approval')}
      key={state.revision ?? 0}
    >
      <div ref={error} tabIndex={-1}>
        <ErrorNotice code={state.code} message={state.message} />
      </div>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="runId" value={runId} />
      <input type="hidden" name="stepKey" value={stepKey} />
      <input type="hidden" name="requestKey" value={values?.requestKey ?? requestKey} />
      <Label htmlFor={`${prefix}-to`}>{t('Recipients')}</Label>
      <Textarea
        id={`${prefix}-to`}
        name="to"
        rows={2}
        maxLength={13000}
        required
        defaultValue={values?.to ?? ''}
        aria-describedby={`${prefix}-to-help`}
      />
      <p className="muted" id={`${prefix}-to-help`}>
        {t(
          'Enter up to 50 email addresses, separated by commas or new lines. These exact recipients are shown to the approver.',
        )}
      </p>
      <Label htmlFor={`${prefix}-subject`}>{t('Email subject')}</Label>
      <Input
        id={`${prefix}-subject`}
        name="subject"
        maxLength={200}
        required
        defaultValue={values?.subject ?? ''}
      />
      <Label htmlFor={`${prefix}-body`}>{t('Email message')}</Label>
      <Textarea
        id={`${prefix}-body`}
        name="textBody"
        rows={8}
        maxLength={200000}
        required
        defaultValue={values?.textBody ?? ''}
      />
      <p className="notice">
        {t(
          'This saves the exact email for someone else to approve. Nothing is sent yet. Afterwards, follow its approval and delivery from the step’s outside action.',
        )}
      </p>
      <div>
        <SubmitButton working={t('Saving the proposal')}>
          {t('Propose email for approval')}
        </SubmitButton>
      </div>
    </form>
  );
}
