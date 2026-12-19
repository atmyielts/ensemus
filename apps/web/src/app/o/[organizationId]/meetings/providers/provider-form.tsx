'use client';
import { useActionState } from 'react';
import { ErrorNotice } from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { ZonedTimeField } from '@/components/zoned-time-field';
import { SubmitButton } from '@/components/submit-button';
import { useText } from '@/components/words';
import { saveProvider } from './actions';

export function ProviderForm({
  organizationId,
  kind,
  requestKey,
  options,
  zones,
}: {
  organizationId: string;
  kind: 'model' | 'source';
  requestKey: string;
  options: readonly { id: string; name: string }[];
  zones: readonly string[];
}) {
  const t = useText('meeting-provider');
  const path = '/o/' + organizationId + '/meetings/providers';
  const [state, action] = useActionState(saveProvider.bind(null, organizationId, kind), {}, path);
  const draft = state.draft;
  return (
    <details className="group" open={state.code ? true : undefined}>
      <summary>{kind === 'model' ? t('Approve a model') : t('Approve a notes connection')}</summary>
      <form className="fields form-width" action={action} key={state.revision ?? 0}>
        <input type="hidden" name="requestKey" value={requestKey} />
        <ErrorNotice code={state.code} message={state.message} />
        <Label>
          {kind === 'model' ? t('Model profile') : t('Notes connection')}
          <NativeSelect name="target" defaultValue={draft?.target ?? ''} required>
            <option value="" disabled>
              {t('Choose a provider')}
            </option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </NativeSelect>
        </Label>
        {kind === 'model' && (
          <fieldset className="fields">
            <legend>{t('Allowed purposes')}</legend>
            <Label className="check">
              <input
                type="checkbox"
                name="purpose"
                value="summarize"
                defaultChecked={draft?.purposes.includes('summarize')}
              />
              {t('Summarize notes')}
            </Label>
            <Label className="check">
              <input
                type="checkbox"
                name="purpose"
                value="extract_items"
                defaultChecked={draft?.purposes.includes('extract_items')}
              />
              {t('Suggest work and decisions')}
            </Label>
          </fieldset>
        )}
        <Label>
          {t('Highest classification')}
          <NativeSelect name="maxClass" defaultValue={draft?.maxClass ?? 'internal'}>
            <option value="public">{t('Public')}</option>
            <option value="internal">{t('Internal')}</option>
            <option value="confidential">{t('Confidential')}</option>
          </NativeSelect>
        </Label>
        <Label>
          {t('Terms reference')}
          <Input name="terms" defaultValue={draft?.terms} maxLength={200} required />
        </Label>
        <ZonedTimeField
          name="expiry"
          label={t('Approval ends')}
          zones={zones}
          draft={draft?.expiry}
        />
        <div>
          <SubmitButton>{t('Approve provider')}</SubmitButton>
        </div>
      </form>
    </details>
  );
}
