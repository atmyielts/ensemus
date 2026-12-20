'use client';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';

import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { useText } from '@/components/words';
import {
  createConnectionFormAction,
  type ConnectionFormState,
} from '@/server/external-action-actions';

const INITIAL: ConnectionFormState = {};

/**
 * Adds a connection. A refused form comes back with what was typed, except the credential, which never
 * returns to the page. There is no field for a host: an operator sets where connectors may connect.
 */
export function NewConnectionForm({
  organizationId,
  connectors,
  requestKey,
}: {
  organizationId: string;
  connectors: ReadonlyArray<{ type: string; label: string }>;
  requestKey: string;
}) {
  const t = useText('connection');
  const [state, action] = useActionState(createConnectionFormAction, INITIAL);
  const values = state.values;
  return (
    <>
      <ErrorNotice code={state.code} message={state.message} />
      {state.created && (
        <p className="notice good" role="status">
          {t('Connection added. Any credential you gave is sealed, and cannot be read back.')}
        </p>
      )}
      <form className="fields" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="requestKey" value={requestKey} />
        <Label>
          {t('Kind', undefined, 'connection')}
          <NativeSelect
            key={values?.connectorType ?? ''}
            name="connectorType"
            required
            defaultValue={values?.connectorType ?? ''}
          >
            <option value="" disabled>
              {t('Choose a kind')}
            </option>
            {connectors.map((connector) => (
              <option key={connector.type} value={connector.type}>
                {connector.label}
              </option>
            ))}
          </NativeSelect>
        </Label>
        <Label>
          {t('Name')}
          <small>{t('What people choose from. For example, the team or the purpose.')}</small>
          <Input
            name="displayName"
            required
            maxLength={120}
            autoComplete="off"
            defaultValue={values?.displayName ?? ''}
          />
        </Label>
        <fieldset className="group">
          <legend>{t('For email')}</legend>
          <Label>
            {t('Sends as')}
            <small>{t('The one address this connection may send from.')}</small>
            <Input
              name="fromAddress"
              type="email"
              autoComplete="off"
              defaultValue={values?.fromAddress ?? ''}
            />
          </Label>
          <Label>
            {t('Sender name')}
            <small>{t('Optional.')}</small>
            <Input
              name="fromName"
              maxLength={120}
              autoComplete="off"
              defaultValue={values?.fromName ?? ''}
            />
          </Label>
        </fieldset>
        <fieldset className="group">
          <legend>{t('For email and meeting notes')}</legend>
          <Label>
            {t('Name on the server certificate')}
            <small>{t('Use the certificate name your operator gave you.')}</small>
            <Input
              name="tlsServerName"
              maxLength={253}
              autoComplete="off"
              defaultValue={values?.tlsServerName ?? ''}
            />
          </Label>
          <Label>
            {t('Credential')}
            <small>
              {t('Sealed as soon as it arrives. Nobody can read it back, including you.')}
            </small>
            <Input name="credential" type="password" maxLength={4096} autoComplete="off" />
          </Label>
        </fieldset>
        {connectors.some(({ type }) => type === 'mcp_server') && (
          <fieldset className="group">
            <legend>{t('For tools from another system')}</legend>
            <Label>
              {t('Where its tools are')}
              <small>
                {t(
                  'The last part of its address, starting with a slash. Leave it empty for /mcp. Whoever set up Ensemus for your company chose which system this is.',
                )}
              </small>
              <Input
                name="toolPath"
                maxLength={256}
                placeholder="/mcp"
                autoComplete="off"
                defaultValue={values?.toolPath ?? ''}
              />
            </Label>
          </fieldset>
        )}
        <div>
          <SubmitButton>{t('Add connection')}</SubmitButton>
        </div>
      </form>
    </>
  );
}
