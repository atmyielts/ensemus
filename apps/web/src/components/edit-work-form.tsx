'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { useActionState, useEffect, useRef, useState } from 'react';
import { sameContent, type WorkDraft, type WorkFormState } from '@/lib/form-state';
import { updateWorkFormAction } from '@/server/work-actions';
import { useKept } from './kept-field';
import { SubmitButton } from './submit-button';
import { ErrorNotice } from './ui';
import { useText } from '@/components/words';

const INITIAL: WorkFormState = {};

const contentOf = ({ title, objective, dueAt }: WorkDraft): WorkDraft => ({
  title,
  objective,
  dueAt,
});

type Latest = WorkDraft & { version: number };

/**
 * Edits a Work Unit's details without ever discarding what someone typed. The saved version stays the
 * one this draft started from, so a change made meanwhile is refused, not overwritten. When the page
 * refreshes underneath, a status change just moves the draft on to the new version, and a change to
 * the same text is explained, with both versions in view, for the person to decide.
 *
 * Any other action on the page ends in a redirect, which starts this form again with its panel closed.
 * So the draft and the version it started from are also kept for this person (see lib/drafts), and the
 * panel opens again around them. A draft that matches what is saved has nothing left to keep.
 */
export function EditWorkForm({
  organizationId,
  workId,
  current,
}: {
  organizationId: string;
  workId: string;
  current: Latest;
}) {
  const t = useText('edit-work');
  const [state, action] = useActionState(updateWorkFormAction, INITIAL);
  const kept = useKept<{ draft: WorkDraft; base: Latest }>('edit-details');
  const [returned] = useState(() => kept.read());
  const [draft, setDraft] = useState<WorkDraft>(
    state.values ?? returned?.draft ?? contentOf(current),
  );
  const [base, setBase] = useState<Latest>(returned?.base ?? current);
  const [seen, setSeen] = useState<WorkFormState>(INITIAL);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (returned && !sameContent(returned.draft, current)) {
      form.current?.closest('details')?.setAttribute('open', '');
    }
    // Only for what came back when this form started. Typing keeps the panel open by itself.
  }, []);

  useEffect(() => {
    if (sameContent(draft, current)) kept.forget();
    else kept.write({ draft, base });
  }, [kept, draft, base, current]);

  // The server refused because of a newer version. Saving again now is a knowing choice.
  if (state !== seen) {
    setSeen(state);
    if (state.latest) setBase(state.latest);
  }

  if (current.version > base.version) {
    const moved = !sameContent(base, current);
    const edited = !sameContent(draft, base);
    if (!edited) {
      setBase(current);
      setDraft(contentOf(current));
    } else if (!moved || sameContent(draft, current)) {
      setBase(current);
    }
  }

  const changedUnderneath =
    current.version > base.version &&
    !sameContent(base, current) &&
    !sameContent(draft, base) &&
    !sameContent(draft, current);
  const conflict: WorkDraft | null = changedUnderneath
    ? current
    : state.code === 'VERSION_CONFLICT' && state.latest
      ? state.latest
      : null;

  const set = (name: keyof WorkDraft) => (event: { target: { value: string } }) =>
    setDraft((previous) => ({ ...previous, [name]: event.target.value }));

  return (
    <form ref={form} className="fields gap-above" action={action}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="id" value={workId} />
      <input type="hidden" name="version" value={base.version} />
      {state.code !== 'VERSION_CONFLICT' && (
        <ErrorNotice code={state.code} message={state.message} />
      )}
      {conflict && (
        <div className="notice warn" role="status">
          <p>
            {t(
              'This changed while you were editing. Your text is still below. Saving replaces what is there now:',
            )}
          </p>
          <dl>
            <dt>{t('Title')}</dt>
            <dd>{conflict.title}</dd>
            <dt>{t('Details')}</dt>
            <dd className="pre-wrap">{conflict.objective || t('None')}</dd>
            <dt>{t('Due date')}</dt>
            <dd>{conflict.dueAt || t('None')}</dd>
          </dl>
          {changedUnderneath && (
            <button className="secondary" type="button" onClick={() => setBase(current)}>
              {t('Keep my text')}
            </button>
          )}
        </div>
      )}
      <Label>
        {t('Title')}
        {state.field === 'title' && (
          <small className="field-error" id="edit-title-error">
            {t('Write what should be true when this is done.')}
          </small>
        )}
        <Input
          name="title"
          required
          maxLength={300}
          value={draft.title}
          onChange={set('title')}
          aria-invalid={state.field === 'title'}
          aria-describedby={state.field === 'title' ? 'edit-title-error' : undefined}
        />
      </Label>
      <Label>
        {t('Details')}
        <Textarea
          name="objective"
          maxLength={10000}
          value={draft.objective}
          onChange={set('objective')}
        />
      </Label>
      <Label>
        {t('Due date')}
        <small>{t('Optional.')}</small>
        {state.field === 'dueAt' && (
          <small className="field-error" id="edit-due-error">
            {t('That is not a date.')}
          </small>
        )}
        <Input
          name="dueAt"
          type="date"
          value={draft.dueAt}
          onChange={set('dueAt')}
          aria-invalid={state.field === 'dueAt'}
          aria-describedby={state.field === 'dueAt' ? 'edit-due-error' : undefined}
        />
      </Label>
      <div>
        <SubmitButton>{t('Save changes')}</SubmitButton>
      </div>
    </form>
  );
}
