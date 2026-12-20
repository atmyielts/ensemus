'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NativeSelect } from '@/components/ui/native-select';

import { useActionState, useEffect, useId, useRef } from 'react';
import type { OutcomeDraftView } from '@ensemus/application/outcomes';
import Link from 'next/link';
import { reviseOutcomeAction } from '@/server/experience-actions';
import { SubmitButton } from '../submit-button';
import { ErrorNotice } from '../ui';
import { useText } from '@/components/words';
import { phrases } from '@/lib/text';
const LEVELS = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
});
export function PreviewForm({
  organizationId,
  draft,
  people,
  dependencies,
  processes,
  nextDependenciesHref,
}: {
  organizationId: string;
  draft: OutcomeDraftView;
  people: { id: string; name: string }[];
  dependencies: { id: string; title: string }[];
  processes: { key: string; name: string }[];
  nextDependenciesHref: string | null;
}) {
  const t = useText('outcome');
  const [state, action] = useActionState(reviseOutcomeAction, {}),
    prefix = useId(),
    notice = useRef<HTMLDivElement>(null),
    p = draft.preview;
  useEffect(() => {
    if (state.code) notice.current?.focus();
  }, [state]);
  const value = (key: string, initial = '') =>
    typeof state.values?.[key] === 'string' ? (state.values[key] as string) : initial;
  const selected = Array.isArray(state.values?.dependency)
    ? state.values.dependency
    : p.dependencyWorkUnitIds;
  const criteria = [
    ...p.successCriteria,
    ...(p.successCriteria.length < 20 ? [{ kind: 'none' as const, label: '' }] : []),
  ];
  return (
    <form action={action} className="card fields" key={state.revision ?? 0}>
      <h2>{t('Edit the preview')}</h2>
      <div ref={notice} tabIndex={-1}>
        <ErrorNotice code={state.code} message={state.message} />
      </div>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="draftId" value={draft.id} />
      <input type="hidden" name="version" value={draft.version} />
      <Label htmlFor={`${prefix}-title`}>{t('Work title')}</Label>
      <Input
        id={`${prefix}-title`}
        name="title"
        required
        maxLength={200}
        defaultValue={value('title', p.title)}
      />
      <Label htmlFor={`${prefix}-objective`}>{t('Outcome')}</Label>
      <Textarea
        id={`${prefix}-objective`}
        name="objective"
        required
        maxLength={2000}
        rows={4}
        defaultValue={value('objective', p.objective)}
      />
      <Label htmlFor={`${prefix}-due`}>{t('Due date (optional)')}</Label>
      <Input
        id={`${prefix}-due`}
        name="dueAt"
        type="date"
        defaultValue={value('dueAt', p.dueAt ?? '')}
        aria-describedby={`${prefix}-due-help`}
      />
      <p id={`${prefix}-due-help`} className="muted">
        {t('A date without a time. Unclear dates stay empty until you choose one.')}
      </p>
      <Label htmlFor={`${prefix}-owner`}>{t('Accountable owner')}</Label>
      <NativeSelect
        id={`${prefix}-owner`}
        name="ownerMembershipId"
        required
        defaultValue={value('ownerMembershipId', p.ownerMembershipId)}
      >
        {!people.some((person) => person.id === p.ownerMembershipId) && (
          <option value={p.ownerMembershipId}>
            {t('Previously selected person is no longer active')}
          </option>
        )}
        {people.map((person) => (
          <option value={person.id} key={person.id}>
            {person.name}
          </option>
        ))}
      </NativeSelect>
      <Label htmlFor={`${prefix}-class`}>{t('Who can see this')}</Label>
      <NativeSelect
        id={`${prefix}-class`}
        name="classification"
        defaultValue={value('classification', p.classification)}
      >
        {Object.entries(LEVELS).map(([c, label]) => (
          <option key={c} value={c}>
            {t(label)}
          </option>
        ))}
      </NativeSelect>
      <Label htmlFor={`${prefix}-process`}>{t('Related workflow suggestion (optional)')}</Label>
      <NativeSelect
        id={`${prefix}-process`}
        name="suggestedProcessKey"
        defaultValue={value('suggestedProcessKey', p.suggestedProcessKey ?? '')}
        aria-describedby={`${prefix}-process-help`}
      >
        <option value="">{t('No workflow suggestion')}</option>
        {processes.map((process) => (
          <option value={process.key} key={process.key}>
            {process.name}
          </option>
        ))}
      </NativeSelect>
      <p id={`${prefix}-process-help`} className="muted">
        {t(
          'A suggestion for later. Confirming this preview creates ordinary Work and does not start this workflow.',
        )}
      </p>
      <fieldset className="group">
        <legend>{t('Success requirements')}</legend>
        <p className="muted">
          {t(
            'File attached; a person checks the requested name and content. Approval is required only if you select reviewer approval. A manual check adds no automatic completion test.',
          )}
        </p>
        {criteria.map((c, i) => (
          <div key={i} className="fields">
            <Label htmlFor={`${prefix}-criterion-${i}`}>
              {i < p.successCriteria.length
                ? t('Requirement {number}', { number: i + 1 })
                : t('Add a requirement (optional)')}
            </Label>
            <Input
              id={`${prefix}-criterion-${i}`}
              name={`criterion_${i}_label`}
              maxLength={200}
              defaultValue={value(`criterion_${i}_label`, c.label)}
            />
            <Label htmlFor={`${prefix}-kind-${i}`}>
              {t('How requirement {number} is checked', { number: i + 1 })}
            </Label>
            <NativeSelect
              id={`${prefix}-kind-${i}`}
              name={`criterion_${i}_kind`}
              defaultValue={value(`criterion_${i}_kind`, c.kind)}
            >
              <option value="none">{t('A person checks it')}</option>
              <option value="artifact_named">{t('A file is attached; a person checks it')}</option>
              <option value="reviewer_approved">{t('A reviewer approves the work')}</option>
            </NativeSelect>
            {i < p.successCriteria.length && (
              <Label className="check">
                <input
                  type="checkbox"
                  name={`criterion_${i}_keep`}
                  value="yes"
                  defaultChecked={state.values ? value(`criterion_${i}_keep`) === 'yes' : true}
                />
                {t('Keep requirement {number}', { number: i + 1 })}
              </Label>
            )}
          </div>
        ))}
      </fieldset>
      <fieldset className="group">
        <legend>{t('Work that must finish first')}</legend>
        <p className="muted">
          {t(
            'Browse 50 readable items at a time. Saved selections remain shown on every page. Save changes before browsing; access is checked again when you save and confirm.',
          )}
        </p>
        {dependencies.length ? (
          dependencies.map((work) => (
            <Label className="check" key={work.id}>
              <input
                type="checkbox"
                name="dependency"
                value={work.id}
                defaultChecked={selected.includes(work.id)}
              />
              {work.title}
            </Label>
          ))
        ) : (
          <p>{t('No readable Work is available to select.')}</p>
        )}
        {nextDependenciesHref && (
          <Link href={nextDependenciesHref}>
            {t('Browse the next prerequisites (save changes first)')}
          </Link>
        )}
      </fieldset>
      <div>
        <SubmitButton working={t('Saving the preview')}>
          {t('Save changes and review again')}
        </SubmitButton>
      </div>
    </form>
  );
}
