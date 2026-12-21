'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NativeSelect } from '@/components/ui/native-select';

import Link from 'next/link';
import { useActionState, useEffect, useRef } from 'react';
import type { NewWorkFormState } from '@/lib/form-state';
import { createWorkFormAction } from '@/server/work-actions';
import { SubmitButton } from './submit-button';
import { ErrorNotice } from './ui';
import { useText } from '@/components/words';
import { phrases } from '@/lib/text';

// Each sentence states what the permission rules in @ensemus/domain/policy actually do.
export const WHO_CAN_SEE = phrases([
  {
    value: 'public',
    label: 'Public',
    who: 'Everyone in your organization. Nothing in it is secret.',
  },
  { value: 'internal', label: 'Internal', who: 'Everyone in your organization.' },
  {
    value: 'confidential',
    label: 'Confidential',
    who: 'Only the people on this work, plus your organization’s owners and admins.',
  },
  {
    value: 'restricted',
    label: 'Restricted',
    who: 'Only the people on this work. Owners and admins cannot see it unless they are on it.',
  },
]);

const INITIAL: NewWorkFormState = {};

/** The new work form. A refused save comes back with everything typed, and names the field at fault. */
export function NewWorkForm({
  organizationId,
  projects,
  people,
  requestKey,
  canAskForReceipt = false,
  chosenProjectId = '',
}: {
  organizationId: string;
  /** One rendered form makes one piece of work, however many times it is sent. */
  requestKey: string;
  projects: Array<{ id: string; name: string; clientName: string | null }>;
  /** Everybody else it could be given to. */
  people: Array<{ id: string; label: string }>;
  /** Whether this organization has a connection that could give an outside system's receipt. */
  canAskForReceipt?: boolean;
  /** The project someone came from, as a starting choice they can change. */
  chosenProjectId?: string;
}) {
  const t = useText('new-work');
  const [state, action] = useActionState(createWorkFormAction, INITIAL);
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  // The button is at the bottom and the problem is usually at the top, so go to where it is.
  useEffect(() => {
    if (!state.code) return;
    const field = state.field ? form.current?.elements.namedItem(state.field) : null;
    if (field instanceof HTMLElement) field.focus();
    else notice.current?.scrollIntoView();
  }, [state]);
  const values = state.values;
  const ticked = (kind: string) => values?.criteria.includes(kind) ?? false;
  // The usual answers are already chosen. Anything else someone chose is never folded away from them.
  const chosenOtherwise = Boolean(
    values &&
    (values.classification !== 'internal' || values.criteria.length > 0 || values.executionPlan),
  );

  return (
    <>
      <div className="form-width" ref={notice}>
        <ErrorNotice code={state.code} message={state.message} />
      </div>
      <form ref={form} className="card fields" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="requestKey" value={requestKey} />
        <Label>
          {t('What needs to be done?')}
          <small>{t('A short title, such as “Print the spring brochure”.')}</small>
          {state.field === 'title' && (
            <small className="field-error" id="title-error">
              {t('Write what needs to be done. It cannot be only spaces.')}
            </small>
          )}
          <Input
            name="title"
            required
            maxLength={300}
            autoComplete="off"
            defaultValue={values?.title ?? ''}
            aria-invalid={state.field === 'title'}
            aria-describedby={state.field === 'title' ? 'title-error' : undefined}
          />
        </Label>
        <Label>
          {t('Details')}
          <small>{t('Optional. Anything someone needs to know to do this well.')}</small>
          <Textarea name="objective" maxLength={10000} defaultValue={values?.objective ?? ''} />
        </Label>
        <Label>
          {t('Due date')}
          <small>{t('Optional.')}</small>
          {state.field === 'dueAt' && (
            <small className="field-error" id="due-error">
              {t('That is not a date.')}
            </small>
          )}
          <Input
            name="dueAt"
            type="date"
            defaultValue={values?.dueAt ?? ''}
            aria-invalid={state.field === 'dueAt'}
            aria-describedby={state.field === 'dueAt' ? 'due-error' : undefined}
          />
        </Label>
        {people.length > 0 && (
          <Label>
            {t('Who does it?')}
            <small>{t('They are told at once, and answer for it. You can still follow it.')}</small>
            <NativeSelect
              key={values?.ownerMembershipId ?? ''}
              name="ownerMembershipId"
              defaultValue={values?.ownerMembershipId ?? ''}
            >
              <option value="">{t('I do')}</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.label}
                </option>
              ))}
            </NativeSelect>
          </Label>
        )}
        {projects.length > 0 && (
          <Label>
            {t('Project')}
            <small>{t('Optional.')}</small>
            {/* The key brings a refused choice back: React only reads defaultValue on a new select. */}
            <NativeSelect
              key={values?.projectId ?? chosenProjectId}
              name="projectId"
              defaultValue={values?.projectId ?? chosenProjectId}
            >
              <option value="">{t('No project')}</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.clientName ? `${project.name} (${project.clientName})` : project.name}
                </option>
              ))}
            </NativeSelect>
          </Label>
        )}
        <details open={chosenOtherwise || undefined}>
          <summary>{t('Who can see it, and when it counts as done')}</summary>
          <p className="mt-2 text-sm text-muted-foreground">
            {t(
              'Unless you change this, everyone in your company can see it, and whoever does it says when it is done.',
            )}
          </p>
          <div className="form-section">
            <h2 id="who-can-see-heading">{t('Who can see this')}</h2>
            <fieldset
              className="group"
              aria-labelledby="who-can-see-heading"
              aria-describedby="who-can-see-help"
            >
              <small id="who-can-see-help">
                {t('This covers the work and its files, and it cannot be changed afterwards.')}
              </small>
              <div className="choice-list">
                {WHO_CAN_SEE.map((option) => (
                  <Label key={option.value} className="choice">
                    <input
                      type="radio"
                      name="classification"
                      value={option.value}
                      required
                      defaultChecked={(values?.classification ?? 'internal') === option.value}
                    />
                    <strong>{t(option.label)}</strong>
                    <small>{t(option.who)}</small>
                  </Label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="form-section">
            <h2 id="done-when-heading">{t('Done when')}</h2>
            <fieldset
              className="group"
              aria-labelledby="done-when-heading"
              aria-describedby="done-when-help"
            >
              <small id="done-when-help">
                {t(
                  'It cannot be marked done until what you tick is true. Tick nothing, and its owner confirms it themselves.',
                )}
              </small>
              <Label className="check">
                <input
                  type="checkbox"
                  name="criteria"
                  value="artifact_exists"
                  defaultChecked={ticked('artifact_exists')}
                />
                {t('Someone attaches a file')}
              </Label>
              <Label className="check">
                <input
                  type="checkbox"
                  name="criteria"
                  value="reviewer_approved"
                  defaultChecked={ticked('reviewer_approved')}
                />
                {t('A reviewer approves')}
              </Label>
              {/* Only with a connection that can act. With none, nothing could ever satisfy it. */}
              {canAskForReceipt && (
                <Label className="check">
                  <input
                    type="checkbox"
                    name="criteria"
                    value="external_receipt"
                    defaultChecked={ticked('external_receipt')}
                  />
                  {t('The outside system confirms it happened')}
                </Label>
              )}
            </fieldset>
          </div>
          <div className="form-section">
            <h2 id="plan-heading">{t('How it gets done')}</h2>
            <fieldset className="group" aria-labelledby="plan-heading" aria-describedby="plan-help">
              <Label className="check">
                <input
                  type="checkbox"
                  name="executionPlan"
                  value="checklist"
                  defaultChecked={values?.executionPlan ?? false}
                />
                {t('Add a checklist and arrange the checking for me')}
              </Label>
              <small id="plan-help">
                {t(
                  'For work with set steps. Once someone presses Run the plan, Ensemus adds a checklist, asks for any review and sends the work for checking. People still do the work, and a person marks it done.',
                )}
              </small>
            </fieldset>
          </div>
        </details>
        <div className="row">
          <SubmitButton>{t('Create work')}</SubmitButton>
          <Link className="button secondary" href={`/o/${organizationId}/work`}>
            {t('Cancel')}
          </Link>
        </div>
      </form>
    </>
  );
}
