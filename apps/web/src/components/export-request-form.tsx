'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

import { useActionState } from 'react';
import {
  requestExportAction,
  requestAccountExportAction,
  type RequestExportState,
} from '@/server/sovereign-actions';
import { SubmitButton } from './submit-button';
import { ErrorNotice } from './ui';
import { useText } from '@/components/words';

const INITIAL: RequestExportState = {};

/**
 * Asks for a public key, and only that. The field is never kept as a draft and never given back after a
 * refusal, because the wrong half of a key pair may be what someone pasted.
 */
export function ExportRequestForm({
  organizationId,
  account = false,
}: {
  organizationId: string;
  account?: boolean;
}) {
  const t = useText('export-request');
  const [state, action] = useActionState(
    account ? requestAccountExportAction : requestExportAction,
    INITIAL,
  );
  return (
    <>
      <ErrorNotice code={state.code} message={state.message} />
      {state.privateKeyRefused && (
        <p className="notice error" role="alert">
          {t(
            'That looks like a private key, so it was not used or kept. Paste the public key. The private key stays with you, and if it has been anywhere else, make a new pair.',
          )}
        </p>
      )}
      {state.requested && (
        <p className="notice good" role="status">
          {t(
            'Your export has been asked for. It runs in the background, and this page shows how it stands. You will get a notification when it is ready.',
          )}
        </p>
      )}
      <form className="fields" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <Label>
          {t('Public key')}
          <Input
            name="recipientPublicKey"
            className="mono"
            required
            maxLength={512}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="export-key-hint"
          />
        </Label>
        <small id="export-key-hint">
          {t(
            'Make a key pair on your own machine with the recipient-key tool, and paste its public key here. The matching private key stays with you, and only that key can open the archive.',
          )}
        </small>
        <div>
          <SubmitButton working={t('Asking for an export')}>{t('Ask for an export')}</SubmitButton>
        </div>
      </form>
    </>
  );
}
