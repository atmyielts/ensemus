'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { useText } from '@/components/words';
import {
  createWebhookEndpointFormAction,
  type WebhookFormState,
} from '@/server/external-action-actions';

const INITIAL: WebhookFormState = {};

/**
 * Makes a callback address, and shows it and its secret here and nowhere else. They live in this render's
 * memory: leave the page or reload it, and they are gone, so they have to be copied now.
 */
export function WebhookForm({
  organizationId,
  connectionId,
  connectionName,
}: {
  organizationId: string;
  connectionId: string;
  connectionName: string;
}) {
  const t = useText('connection');
  const [state, action] = useActionState(createWebhookEndpointFormAction, INITIAL);
  return (
    <>
      <ErrorNotice code={state.code} message={state.message} />
      {state.created && (
        <div className="notice good" role="status">
          <Label>
            {t('Callback address')}
            <Input readOnly value={state.created.url} />
          </Label>
          <Label className="gap-above">
            {t('Signing secret')}
            <Input readOnly value={state.created.signingSecret} />
          </Label>
          <p className="gap-above">
            {t(
              'These are shown once, so copy them now and keep them private. Only a hash of the address and a sealed copy of the secret are kept, so nobody can show you them again. If they are lost, make a new address.',
            )}
          </p>
          <p>
            {t(
              'Sign each request with {method}. An unsigned or wrongly signed request is answered the same as a good one, and shows up under Recent callbacks, so look there when setting this up.',
              { method: state.created.scheme },
            )}
          </p>
        </div>
      )}
      <form action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="connectionId" value={connectionId} />
        <SubmitButton
          className="quiet"
          label={t('Make a callback address for {name}', { name: connectionName })}
        >
          {t('Make a callback address')}
        </SubmitButton>
      </form>
    </>
  );
}
