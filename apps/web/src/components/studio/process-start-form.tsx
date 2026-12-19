'use client';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';

import { useActionState, useEffect, useId, useRef } from 'react';
import { startWorkflowRunAction } from '@/server/process-run-actions';
import type { ProcessRunFormState } from '@/lib/process-run-input';
import { ErrorNotice } from '../ui';
import { SubmitButton } from '../submit-button';
import { useText } from '../words';
export function ProcessStartForm({
  organizationId,
  specs,
  requestKey,
  selectedSpecId,
}: {
  organizationId: string;
  specs: readonly { id: string; name: string; versionNumber: number; classification: string }[];
  requestKey: string;
  selectedSpecId?: string;
}) {
  const t = useText('start-workflow');
  const [state, action] = useActionState<ProcessRunFormState, FormData>(startWorkflowRunAction, {}),
    prefix = useId(),
    error = useRef<HTMLDivElement>(null),
    values = state.values;
  useEffect(() => {
    if (state.code) error.current?.focus();
  }, [state]);
  const selected = values?.specId ?? selectedSpecId ?? '',
    missing = selected && !specs.some((spec) => spec.id === selected);
  return (
    <form
      action={action}
      className="card fields"
      aria-label={t('Start an approved workflow')}
      key={state.revision ?? 0}
    >
      <div ref={error} tabIndex={-1}>
        <ErrorNotice code={state.code} message={state.message} />
      </div>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="requestKey" value={values?.requestKey ?? requestKey} />
      <Label htmlFor={`${prefix}-spec`}>{t('Workflow')}</Label>
      <NativeSelect
        id={`${prefix}-spec`}
        name="specId"
        defaultValue={selected}
        required
        aria-describedby={`${prefix}-definition-help`}
      >
        <option value="">{t('Choose a saved workflow')}</option>
        {missing && (
          <option value={selected}>
            {t('Previously selected workflow is not currently available')}
          </option>
        )}
        {specs.map((spec) => (
          <option key={spec.id} value={spec.id}>
            {t('{name} · Version {version} · {visibility}', {
              name: spec.name,
              version: spec.versionNumber,
              visibility: t(
                spec.classification === 'restricted'
                  ? 'Restricted'
                  : spec.classification === 'confidential'
                    ? 'Confidential'
                    : spec.classification === 'public'
                      ? 'Public'
                      : 'Internal',
              ),
            })}
          </option>
        ))}
      </NativeSelect>
      <small id={`${prefix}-definition-help`}>
        {t(
          'The work keeps this version even if the workflow changes later. Access, connections and budget are checked again at each step.',
        )}
      </small>
      <Label htmlFor={`${prefix}-title`}>{t('Name this work')}</Label>
      <Input
        id={`${prefix}-title`}
        name="title"
        maxLength={200}
        required
        defaultValue={values?.title ?? ''}
        autoComplete="off"
      />
      <Label htmlFor={`${prefix}-due`}>{t('Due date (optional)')}</Label>
      <Input id={`${prefix}-due`} name="dueAt" type="date" defaultValue={values?.dueAt ?? ''} />
      <p className="notice">
        {t(
          'Starting creates real work for the people in this workflow. They still confirm their own steps, and any email waits for someone to approve the exact message before it is sent.',
        )}
      </p>
      <div>
        <SubmitButton working={t('Requesting the workflow')}>
          {t('Start this workflow')}
        </SubmitButton>
      </div>
    </form>
  );
}
