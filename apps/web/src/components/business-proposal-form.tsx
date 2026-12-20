'use client';
import { Card } from '@/components/ui/card';

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';

import { useActionState, useEffect, useRef } from 'react';
import { requestBusinessRecordReview } from '@/server/business-record-actions';
import { ErrorNotice } from './ui';
import { SubmitButton } from './submit-button';
import { useText } from '@/components/words';
import { phrase, phrases } from '@/lib/text';
import type { BusinessProposalFormState } from '@/lib/business-proposal-form';
type Props = {
  organizationId: string;
  recordId: string;
  requestKey: string;
  kind: 'update' | 'note' | 'invoice';
  title: string;
  sourceVersion: string | null;
  fields: readonly string[];
  reviewers: readonly { membershipId: string; name: string | null }[];
  customer?: string;
  currency?: string;
};
const labels: Record<string, string> = phrases({
  status: phrase('Status'),
  stage: 'Stage',
  next_step: 'Next step',
  job_title: 'Job title',
  close_on: 'Close date',
  priority: 'Priority',
  assignee_ref: 'Assigned person reference',
  due_on: 'Due date',
  memo: 'Memo',
  reference: 'Reference',
});
export function BusinessProposalForm(props: Props) {
  const t = useText('source-change');
  const [state, action] = useActionState(
    requestBusinessRecordReview,
    {} as BusinessProposalFormState,
    `/o/${props.organizationId}/records/${props.recordId}?proposal=${props.kind}`,
  );
  const errorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.code) errorRef.current?.focus();
  }, [state.code, state.revision]);
  const value = (name: string, fallback = '') => state.values?.[name] ?? fallback;
  const prefix = 'business-' + props.kind;
  return (
    <Card asChild>
      <section className="card stack" aria-labelledby={prefix + '-heading'}>
        <h2 id={prefix + '-heading'}>
          {props.kind === 'update'
            ? t('Propose a field change')
            : props.kind === 'note'
              ? t('Propose an internal ticket note')
              : t('Propose an invoice draft')}
        </h2>
        <p>
          {t(
            'Creates Work and shares it with the reviewer you choose. After approval, Ensemus attempts exactly the proposed change.',
          )}
        </p>
        {props.kind === 'invoice' && (
          <p>{t('A draft posts and pays nothing. Someone reviews it in the accounting system.')}</p>
        )}
        <div ref={errorRef} tabIndex={-1}>
          {state.code && <ErrorNotice code={state.code} message={state.message} />}
        </div>
        <form action={action} className="fields" key={state.revision ?? 0}>
          <input type="hidden" name="organizationId" value={props.organizationId} />
          <input type="hidden" name="recordId" value={props.recordId} />
          <input type="hidden" name="requestKey" value={props.requestKey} />
          <input type="hidden" name="kind" value={props.kind} />
          <input type="hidden" name="sourceVersion" value={JSON.stringify(props.sourceVersion)} />
          <Label htmlFor={prefix + '-title'}>{t('Work title')}</Label>
          <Input
            id={prefix + '-title'}
            name="title"
            required
            maxLength={200}
            defaultValue={value('title', props.title)}
          />
          {props.kind === 'update' && (
            <>
              <Label htmlFor={prefix + '-field'}>{t('Field to change')}</Label>
              <NativeSelect
                id={prefix + '-field'}
                name="field"
                defaultValue={value('field', props.fields[0] ?? '')}
                required
              >
                {props.fields.map((name) => (
                  <option key={name} value={name}>
                    {t(labels[name] ?? name)}
                  </option>
                ))}
              </NativeSelect>
              <Label htmlFor={prefix + '-value'}>{t('New value')}</Label>
              <Input
                id={prefix + '-value'}
                name="value"
                maxLength={8000}
                defaultValue={value('value')}
              />
              <Label className="row">
                <input
                  type="checkbox"
                  name="clearValue"
                  defaultChecked={value('clearValue') === 'on'}
                />
                {t('Clear this field')}
              </Label>
              <p className="muted">{t('For a date, use YYYY-MM-DD.')}</p>
            </>
          )}
          {props.kind === 'note' && (
            <>
              <Label htmlFor={prefix + '-body'}>{t('Internal note')}</Label>
              <Textarea
                id={prefix + '-body'}
                name="body"
                required
                maxLength={8000}
                rows={5}
                defaultValue={value('body')}
              />
              <p className="muted">
                {t(
                  'Only an internal note can be proposed here. This does not send a reply to the customer.',
                )}
              </p>
            </>
          )}
          {props.kind === 'invoice' && (
            <>
              <Label htmlFor={prefix + '-customer'}>{t('Customer reference')}</Label>
              <Input
                id={prefix + '-customer'}
                name="customer"
                required
                maxLength={200}
                defaultValue={value('customer', props.customer)}
              />
              <Label htmlFor={prefix + '-currency'}>{t('Currency (three-letter code)')}</Label>
              <Input
                id={prefix + '-currency'}
                name="currency"
                required
                pattern="[A-Z]{3}"
                maxLength={3}
                defaultValue={value('currency', props.currency)}
              />
              <Label htmlFor={prefix + '-description'}>{t('Line description')}</Label>
              <Input
                id={prefix + '-description'}
                name="description"
                required
                maxLength={500}
                defaultValue={value('description')}
              />
              <Label htmlFor={prefix + '-quantity'}>{t('Quantity')}</Label>
              <Input
                id={prefix + '-quantity'}
                name="quantity"
                required
                inputMode="decimal"
                defaultValue={value('quantity', '1')}
              />
              <Label htmlFor={prefix + '-price'}>{t('Unit price')}</Label>
              <Input
                id={prefix + '-price'}
                name="unitPrice"
                required
                inputMode="decimal"
                defaultValue={value('unitPrice')}
              />
              <Label htmlFor={prefix + '-memo'}>{t('Memo (optional)')}</Label>
              <Textarea
                id={prefix + '-memo'}
                name="memo"
                maxLength={1000}
                rows={3}
                defaultValue={value('memo')}
              />
            </>
          )}
          <Label htmlFor={prefix + '-reviewer'}>{t('Independent reviewer')}</Label>
          <NativeSelect
            id={prefix + '-reviewer'}
            name="reviewer"
            required
            defaultValue={value('reviewer')}
          >
            <option value="" disabled>
              {t('Choose someone with source access')}
            </option>
            {props.reviewers.map((person) => (
              <option key={person.membershipId} value={person.membershipId}>
                {person.name ?? t('Unnamed person')}
              </option>
            ))}
          </NativeSelect>
          <SubmitButton>{t('Request review')}</SubmitButton>
        </form>
      </section>
    </Card>
  );
}
