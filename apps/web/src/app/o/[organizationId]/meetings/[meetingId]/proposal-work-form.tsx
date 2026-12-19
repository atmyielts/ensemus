'use client';

import { useActionState, useId } from 'react';
import { ErrorNotice } from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { SubmitButton } from '@/components/submit-button';
import { useText } from '@/components/words';
import { createWorkFromProposal } from './proposal-actions';

export function ProposalWorkForm({
  target,
  initial,
  people,
  requestKey,
}: {
  target: { organizationId: string; meetingId: string; itemId: string; version: number };
  initial: { title: string; objective: string; owner: string; due: string };
  people: readonly { id: string; name: string }[];
  requestKey: string;
}) {
  const t = useText('meeting-work');
  const [state, action, pending] = useActionState(createWorkFromProposal.bind(null, target), {});
  const ownerId = useId();
  const draft = state.draft ?? initial;
  return (
    <details className="group" open={state.code ? true : undefined}>
      <summary>{t('Create work from suggestion')}</summary>
      <form action={action} key={state.revision ?? 0} className="form-width">
        <input type="hidden" name="requestKey" value={requestKey} />
        <ErrorNotice code={state.code} message={state.message} />
        <fieldset className="fields min-w-0" disabled={pending}>
          <Label>
            {t('Title')}
            <Input name="title" maxLength={300} defaultValue={draft.title} required />
          </Label>
          <Label>
            {t('Objective')}
            <Textarea name="objective" maxLength={10000} defaultValue={draft.objective} />
          </Label>
          <div className="grid gap-2">
            <Label htmlFor={ownerId}>{t('Owner', undefined, 'responsible')}</Label>
            <NativeSelect id={ownerId} name="owner" defaultValue={draft.owner} required>
              <option value="" disabled>
                {t('Choose an owner')}
              </option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </NativeSelect>
          </div>
          <Label>
            {t('Due date')}
            <small>{t('Optional. The work is late once this day is over.')}</small>
            <Input name="due" type="date" defaultValue={draft.due} />
          </Label>
          <div>
            <SubmitButton working={t('Creating work')}>{t('Create work')}</SubmitButton>
          </div>
        </fieldset>
      </form>
    </details>
  );
}
