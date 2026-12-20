'use client';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import { useActionState } from 'react';
import { installSignedDocumentAction, type InstallDocumentState } from '@/server/sovereign-actions';
import { SubmitButton } from './submit-button';
import { useText } from '@/components/words';
import { phrases } from '@/lib/text';
import { ErrorNotice } from './ui';

const INITIAL: InstallDocumentState = {};

const INSTALLED = phrases({
  license: 'The license was checked and installed.',
  maintenance: 'The maintenance statement was checked and installed.',
  advisory: 'The advisory was checked and installed.',
  support_policy: 'The support policy was checked and installed.',
} as const);
const ALREADY_INSTALLED = phrases({
  license: 'This license was already installed, so nothing changed.',
  maintenance: 'This maintenance statement was already installed, so nothing changed.',
  advisory: 'This advisory was already installed, so nothing changed.',
  support_policy: 'This support policy was already installed, so nothing changed.',
} as const);

/** Takes a signed file, uploaded or pasted. What it says is checked by the server, and only a signature counts. */
export function LicenseInstallForm({ organizationId }: { organizationId: string }) {
  const t = useText('license-install');
  const [state, action] = useActionState(installSignedDocumentAction, INITIAL);
  const { installed } = state;
  return (
    <>
      <ErrorNotice code={state.code} message={state.message} />
      {installed && (
        <p className="notice good" role="status">
          {t((installed.created ? INSTALLED : ALREADY_INSTALLED)[installed.type])}
          {installed.testKey && ` ${t('It was signed with a generated test key.')}`}
        </p>
      )}
      <form className="fields" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <Label>
          {t('Signed file')}
          <input name="file" type="file" accept=".json,.dsse,application/json" />
        </Label>
        <Label>
          {t('Or paste what the file holds')}
          <Textarea name="envelope" className="mono" autoComplete="off" spellCheck={false} />
        </Label>
        <div>
          <SubmitButton working={t('Checking the file')}>{t('Check and install')}</SubmitButton>
        </div>
      </form>
    </>
  );
}
