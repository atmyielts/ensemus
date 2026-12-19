'use client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useActionState } from 'react';
import type { RenameFormState } from '@/lib/form-state';
import { SubmitButton } from './submit-button';
import { ErrorNotice } from './ui';
import { useText } from '@/components/words';

const INITIAL: RenameFormState = {};

/**
 * One name and a button, folded away until it is wanted. A refused save comes back open, with the reason
 * and what was typed, and without JavaScript too.
 */
export function RenameForm({
  action,
  organizationId,
  id,
  version,
  name,
  label,
  maxLength = 200,
}: {
  action: (previous: RenameFormState, form: FormData) => Promise<RenameFormState>;
  organizationId: string;
  id: string;
  /** What the page showed, so a change someone else made in between is not overwritten. */
  version: string | number;
  name: string;
  label: string;
  maxLength?: number;
}) {
  const t = useText('rename');
  const [state, submit] = useActionState(action, INITIAL);
  return (
    <details className="gap-above-small" open={Boolean(state.code)}>
      <summary>{t('Rename')}</summary>
      <form className="fields gap-above" action={submit}>
        <ErrorNotice code={state.code} message={state.message} />
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="version" value={version} />
        <Label>
          {label}
          <Input
            name="name"
            required
            maxLength={maxLength}
            autoComplete="off"
            defaultValue={state.value ?? name}
            aria-invalid={state.code === 'INVALID_INPUT'}
          />
        </Label>
        <div>
          <SubmitButton className="secondary">{t('Save name')}</SubmitButton>
        </div>
      </form>
    </details>
  );
}
