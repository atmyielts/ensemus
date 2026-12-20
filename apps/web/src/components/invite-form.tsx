'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

import { useActionState, useState, useSyncExternalStore } from 'react';
import type { InviteFormState } from '@/lib/form-state';
import { inviteAction } from '@/server/work-actions';
import { SubmitButton } from './submit-button';
import { ErrorNotice } from './ui';
import { useText } from '@/components/words';

const INITIAL: InviteFormState = {};

const subscribe = () => () => {};
/** The copy button exists only where it can work: in a browser with a clipboard, never on the server. */
const clipboardReady = () => typeof navigator !== 'undefined' && Boolean(navigator.clipboard);

/** Copies the link. Without JavaScript the button is not there, and the field can be selected and copied. */
function CopyLink({ link }: { link: string }) {
  const t = useText('invite');
  const ready = useSyncExternalStore(subscribe, clipboardReady, () => false);
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  if (!ready) return null;
  return (
    <>
      <button
        type="button"
        className="secondary"
        onClick={() => {
          navigator.clipboard.writeText(link).then(
            () => setCopied('yes'),
            () => setCopied('no'),
          );
        }}
      >
        {t('Copy link')}
      </button>
      {/* Inside the notice, which is already announced as it changes. */}
      <span className="pending">
        {copied === 'yes'
          ? t('Copied', undefined, 'done')
          : copied === 'no'
            ? t('Could not copy. Select the link and copy it yourself.')
            : ''}
      </span>
    </>
  );
}

/**
 * Creates an invitation, and shows its link here and nowhere else. The link lives in this render's
 * memory: leave the page or reload it, and it is gone, so it has to be copied now.
 */
export function InviteForm({ organizationId }: { organizationId: string }) {
  const t = useText('invite');
  const [state, action] = useActionState(inviteAction, INITIAL);
  return (
    <>
      <ErrorNotice code={state.code} message={state.message} />
      {state.link && (
        <div className="notice good invite-link" role="status">
          <strong>{t('Your invitation is ready')}</strong>
          <div className="invite-link-field">
            <Label>
              {t('Invitation link')}
              <Input readOnly value={state.link} />
            </Label>
            <CopyLink key={state.link} link={state.link} />
          </div>
          <p>
            {t(
              'Copy it now and send it to them privately: it is shown only this once. It works once, for the email address you invited, and expires in 7 days, or as soon as you lose the right to invite people. If their address has not been proven, you confirm them here before they can join.',
            )}
          </p>
        </div>
      )}
      <form className="inline-form" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <Label>
          {t('Email address')}
          <Input
            name="email"
            type="email"
            required
            autoComplete="off"
            defaultValue={state.values?.email ?? ''}
          />
        </Label>
        <Label className="field-short">
          {t('Access', undefined, 'role')}
          {/* The key brings a refused choice back: React only reads defaultValue on a new select. */}
          <NativeSelect
            key={state.values?.role}
            name="role"
            defaultValue={state.values?.role ?? 'member'}
          >
            <option value="member">{t('Member')}</option>
            <option value="admin">{t('Admin')}</option>
          </NativeSelect>
        </Label>
        <SubmitButton>{t('Create invitation')}</SubmitButton>
      </form>
    </>
  );
}
