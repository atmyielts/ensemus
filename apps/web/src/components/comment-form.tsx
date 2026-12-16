'use client';
import { useActionState, useEffect, useId, useState } from 'react';
import { MAX_COMMENT_LENGTH } from '@ensemus/domain/work-comment';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CommentFormState } from '@/lib/form-state';
import { saveCommentFormAction } from '@/server/comment-actions';
import { useKept } from './kept-field';
import { SubmitButton } from './submit-button';
import { ErrorNotice } from './ui';

const INITIAL: CommentFormState = {};

/**
 * Writes or changes one comment. A refusal leaves the words and the people picked in place and says why.
 * The words are also kept across the other forms on the page, which each end in a redirect. Without
 * JavaScript it is an ordinary form, and the server hands the same words back.
 */
export function CommentForm({
  organizationId,
  workId,
  requestKey,
  people,
  editing,
}: {
  organizationId: string;
  workId: string;
  requestKey?: string;
  /** Who can be mentioned: active people who can see this work, other than the writer. */
  people: readonly { id: string; label: string }[];
  editing?: { id: string; version: number; body: string; mentioned: readonly string[] };
}) {
  const [state, action] = useActionState(saveCommentFormAction, INITIAL);
  const kept = useKept<string>(editing ? `comment-${editing.id}` : 'comment-new');
  const [body, setBody] = useState(() => state.values?.body ?? kept.read() ?? editing?.body ?? '');
  const [seen, setSeen] = useState(state);
  const errorId = useId();

  // Posted: the box is ready for the next one. A refusal changes nothing that was typed.
  if (state !== seen) {
    setSeen(state);
    if (state.saved && !editing) setBody('');
  }
  useEffect(() => {
    if (body && body !== editing?.body) kept.write(body);
    else kept.forget();
  }, [kept, body, editing?.body]);

  const picked = new Set(state.values?.mentions ?? editing?.mentioned ?? []);
  const fieldProblem =
    state.field === 'empty'
      ? 'Write something first.'
      : state.field === 'long'
        ? `Keep it to ${MAX_COMMENT_LENGTH} characters, or attach a file instead.`
        : null;

  return (
    <form className="fields gap-above" action={action}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="workUnitId" value={workId} />
      {requestKey && <input type="hidden" name="requestKey" value={requestKey} />}
      {editing && (
        <>
          <input type="hidden" name="commentId" value={editing.id} />
          <input type="hidden" name="version" value={editing.version} />
        </>
      )}
      {!fieldProblem && <ErrorNotice code={state.code} />}
      <Label>
        {editing ? 'Change your comment' : 'Write a comment'}
        {fieldProblem && (
          <small className="field-error" id={errorId}>
            {fieldProblem}
          </small>
        )}
        <Textarea
          name="body"
          required
          maxLength={MAX_COMMENT_LENGTH}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          aria-invalid={Boolean(fieldProblem)}
          aria-describedby={fieldProblem ? errorId : undefined}
        />
      </Label>
      {people.length > 0 && (
        <details>
          <summary>Mention someone</summary>
          <fieldset className="group gap-above-small">
            <legend>Who should hear about this?</legend>
            <p className="muted">
              They get a notice in their inbox, and an email if they have asked for one. You can
              also write @ and their full name in the comment.
            </p>
            <div className="option-grid max-h-60 overflow-y-auto">
              {people.map((person) => (
                <Label key={person.id} className="check">
                  <input
                    type="checkbox"
                    name="mentions"
                    value={person.id}
                    defaultChecked={picked.has(person.id)}
                  />
                  {person.label}
                </Label>
              ))}
            </div>
          </fieldset>
        </details>
      )}
      <div>
        <SubmitButton className={editing ? 'secondary' : undefined} working="Saving your comment">
          {editing ? 'Save comment' : 'Add comment'}
        </SubmitButton>
      </div>
      {/* Said politely, because the words appear above where a screen reader would not look. */}
      <p className="visually-hidden" role="status">
        {state.saved ? 'Your comment was added.' : ''}
      </p>
    </form>
  );
}
