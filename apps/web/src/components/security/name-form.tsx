'use client';
import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { NameState } from './security-types';

const ERRORS: Record<NonNullable<NameState['error']>, string> = {
  name: 'Type a name of up to 100 characters, with at least one letter or number.',
  rate: 'Too many changes. Wait a minute, then try again.',
  failed: 'We could not save your name. Try again in a few minutes.',
};

export function NameForm({
  action,
  name,
}: {
  action: (state: NameState, form: FormData) => Promise<NameState>;
  name: string;
}) {
  const [state, submit] = useActionState(action, {});
  return (
    <form className="card fields form-width" action={submit}>
      <Label>
        Name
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
          {ERRORS[state.error]}
        </p>
      )}
      <p className="muted">Past records show your new name too.</p>
      <div>
        <SubmitButton working="Saving">Save name</SubmitButton>
      </div>
    </form>
  );
}
