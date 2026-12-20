'use client';
import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { NameState } from './security-types';
import { useText } from '@/components/words';
import { phrase, phrases } from '@/lib/text';

const ERRORS: Record<NonNullable<NameState['error']>, string> = phrases({
  name: phrase('Type a name of up to 100 characters, with at least one letter or number.'),
  rate: 'Too many changes. Wait a minute, then try again.',
  failed: 'We could not save your name. Try again in a few minutes.',
});

export function NameForm({
  action,
  name,
}: {
  action: (state: NameState, form: FormData) => Promise<NameState>;
  name: string;
}) {
  const t = useText('security');
  const [state, submit] = useActionState(action, {});
  return (
    <form className="card fields form-width" action={submit}>
      <Label>
        {t('Name', undefined, 'person')}
        <Input
          name="name"
          autoComplete="name"
          maxLength={100}
          required
          defaultValue={state.name ?? name}
          aria-invalid={state.error === 'name' || undefined}
          aria-describedby={state.error ? 'name-error' : undefined}
        />
      </Label>
      {state.error && (
        <p className="field-error" id="name-error" role="alert">
          {t(ERRORS[state.error])}
        </p>
      )}
      <p className="muted">{t('Past records show your new name too.')}</p>
      <div>
        <SubmitButton working={t('Saving')}>{t('Save name', undefined, 'person')}</SubmitButton>
      </div>
    </form>
  );
}
