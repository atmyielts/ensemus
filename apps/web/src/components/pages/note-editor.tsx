'use client';

import { PAGE_LIMITS } from '@ensemus/domain/pages';
import { useActionState, type ReactNode } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { Textarea } from '@/components/ui/textarea';
import { ErrorNotice } from '@/components/ui';
import { useText } from '@/components/words';
import type { NoteFormState } from '@/lib/form-state';

const INITIAL: NoteFormState = {};

/**
 * The text of one note, opened where the note is. An empty note is open already. A refused save comes back with
 * what was typed, and without JavaScript too.
 */
export function NoteEditor({
  action,
  text,
  children,
}: {
  action: (previous: NoteFormState, form: FormData) => Promise<NoteFormState>;
  text: string;
  /** Which note it is, as hidden fields. */
  children: ReactNode;
}) {
  const t = useText('page-note');
  const [answer, submit] = useActionState(action, INITIAL);
  // A refusal is about the text it was given. Once the note says something newer, it is over.
  const state = answer.was === text || answer.latest === text ? answer : INITIAL;
  return (
    // Saved text starts the editor afresh, closed.
    <details key={text} open={text === '' || Boolean(state.code)}>
      <summary className="min-h-11">{t('Edit')}</summary>
      <form className="grid gap-2" action={submit}>
        {children}
        <ErrorNotice code={state.code} message={state.message} />
        {state.latest !== undefined && (
          <p className="notice m-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{state.latest}</p>
        )}
        {/* What the person has seen: the note as it was, or as it was just shown to them above. */}
        <input type="hidden" name="was" value={state.latest ?? text} />
        <Textarea
          name="text"
          aria-label={t('Text')}
          rows={6}
          maxLength={PAGE_LIMITS.noteLength}
          defaultValue={state.text ?? text}
          placeholder={t('# Heading\n- List\n[ ] To do')}
        />
        <div>
          <SubmitButton className="secondary min-h-11">{t('Save')}</SubmitButton>
        </div>
      </form>
    </details>
  );
}
