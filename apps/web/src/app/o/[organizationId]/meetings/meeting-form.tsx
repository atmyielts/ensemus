'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ErrorNotice } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { ZonedTimeField } from '@/components/zoned-time-field';
import { useText } from '@/components/words';
import { stepUpPath } from '@/lib/step-up';
import { saveMeetingAction } from './actions';
import type { MeetingFormKind, MeetingFormState } from './form-state';
export function MeetingForm({
  kind,
  organizationId,
  meetingId,
  version,
  requestKey,
  noticeRef,
  enabled,
  people = [],
  sources = [],
  zones = [],
  initialText,
  summary,
  disclosureClassName,
}: {
  summary?: string;
  disclosureClassName?: string;
  initialText?: string;
  kind: MeetingFormKind;
  organizationId: string;
  meetingId?: string;
  version?: number;
  requestKey?: string;
  noticeRef?: string | null;
  enabled?: boolean;
  people?: readonly { membershipId: string; name: string }[];
  zones?: readonly string[];
  sources?: readonly { resourceId: string; title: string | null; connectionName: string }[];
}) {
  const t = useText('meeting');
  const [state, action, pending] = useActionState<MeetingFormState, FormData>(
    saveMeetingAction,
    {},
  );
  const [draft, setDraft] = useState<Record<string, string>>({});
  const values = state.values ?? {};
  const field = (name: string, fallback = '') => draft[name] ?? values[name] ?? fallback;
  const change = (name: string, value: string) =>
    setDraft((previous) => ({ ...values, ...previous, [name]: value }));
  const content = (
    <>
      <ErrorNotice code={state.code} message={state.message} />
      {state.code === 'VERSION_CONFLICT' && (
        <p>
          {t.parts('Your entries are kept. {link} before trying again.', {
            link: (
              <a
                href={
                  meetingId
                    ? `/o/${organizationId}/meetings/${meetingId}`
                    : `/o/${organizationId}/meetings`
                }
              >
                {t('Reload the current meeting')}
              </a>
            ),
          })}
        </p>
      )}
      {state.code === 'MFA_REQUIRED' && (
        <p>
          {t.parts('{link} before changing these settings.', {
            link: (
              <Link href={stepUpPath(organizationId, `/o/${organizationId}/meetings`)}>
                {t('Confirm your identity', undefined, 'first')}
              </Link>
            ),
          })}
        </p>
      )}
      {state.saved && (
        <p className="notice good" role="status">
          {kind === 'notes'
            ? t('Notes stored.')
            : kind === 'participant'
              ? t('Participant added.')
              : t('Meeting settings saved.')}
        </p>
      )}
      <form className="fields" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="kind" value={kind} />
        {meetingId && <input type="hidden" name="meetingId" value={meetingId} />}
        {version !== undefined && <input type="hidden" name="version" value={version} />}
        {requestKey && <input type="hidden" name="requestKey" value={requestKey} />}
        {kind === 'settings' && (
          <>
            <Label>
              <input
                type="checkbox"
                name="enabled"
                value="yes"
                checked={field('enabled', enabled ? 'yes' : '') === 'yes'}
                onChange={(e) => change('enabled', e.target.checked ? 'yes' : '')}
                disabled={pending}
              />{' '}
              {t('Allow new meetings')}
            </Label>
            <Label>
              {t('Name of your privacy notice')}
              <small>
                {t(
                  'The document people read before you keep notes about them. Write its name or version. Ensemus does not write it for you.',
                )}
              </small>
              <Input
                name="noticeRef"
                maxLength={200}
                value={field('noticeRef', noticeRef ?? '')}
                onChange={(e) => change('noticeRef', e.target.value)}
                disabled={pending}
              />
            </Label>
            <p className="muted">
              {t(
                'Switching this off stops new meetings and notes. Participants can still withdraw. Keep the notice reference available for them.',
              )}
            </p>
          </>
        )}
        {kind === 'create' && (
          <>
            {sources.length > 0 && (
              <Label>
                {t('Notes source')}
                <NativeSelect
                  name="resourceId"
                  value={field('resourceId')}
                  onChange={(e) => change('resourceId', e.target.value)}
                  disabled={pending}
                >
                  <option value="">{t('Add notes manually')}</option>
                  {sources.map((source) => (
                    <option key={source.resourceId} value={source.resourceId}>
                      {source.title ?? t('Untitled note')} · {source.connectionName}
                    </option>
                  ))}
                </NativeSelect>
              </Label>
            )}
            <Label>
              {t('Meeting title')}
              <Input
                name="title"
                required
                maxLength={300}
                value={field('title')}
                onChange={(e) => change('title', e.target.value)}
                disabled={pending}
              />
            </Label>
            <ZonedTimeField
              key={state.revision ?? 0}
              name="occurredAt"
              label={t('When it took place')}
              zones={zones}
              draft={{
                local: values.occurredAt ?? '',
                zone: values.occurredAtZone ?? '',
                repeat: values.occurredAtRepeat ?? '',
              }}
              disabled={pending}
            />
            <Label>
              {t('Classification')}
              <select
                key={state.revision ?? 0}
                name="classification"
                defaultValue={field('classification', 'confidential')}
                onChange={(e) => change('classification', e.target.value)}
                disabled={pending}
              >
                <option value="public">{t('Public')}</option>
                <option value="internal">{t('Internal')}</option>
                <option value="confidential">{t('Confidential')}</option>
                <option value="restricted">{t('Restricted')}</option>
              </select>
            </Label>
            <p className="muted">
              {t(
                'The organizer is listed automatically. No notes are stored until everyone listed agrees.',
              )}
            </p>
          </>
        )}
        {kind === 'participant' && (
          <>
            <Label>
              {t('Participant type')}
              <select
                name="participantKind"
                value={field('participantKind', 'member')}
                disabled={pending}
                onChange={(e) => change('participantKind', e.target.value)}
              >
                <option value="member">{t('Company member')}</option>
                <option value="external">{t('Someone outside the company')}</option>
              </select>
            </Label>
            <Label>
              {t('Company member')}
              <select
                name="membershipId"
                value={field('membershipId')}
                onChange={(e) => change('membershipId', e.target.value)}
                disabled={pending}
              >
                <option value="">{t('Choose a person')}</option>
                {people.map((p) => (
                  <option key={p.membershipId} value={p.membershipId}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Label>
            <Label>
              {t('Outside participant name')}
              <small>
                {t(
                  'For someone outside the company, enter their name instead. The organizer records their answer as an attestation.',
                )}
              </small>
              <Input
                name="label"
                maxLength={200}
                value={field('label')}
                onChange={(e) => change('label', e.target.value)}
                disabled={pending}
              />
            </Label>
          </>
        )}
        {kind === 'notes' && (
          <>
            <Label>
              {t('Meeting notes')}
              <Textarea
                name="text"
                required
                rows={12}
                maxLength={524288}
                value={field('text', initialText ?? '')}
                onChange={(e) => change('text', e.target.value)}
                disabled={pending}
              />
            </Label>
            <p className="muted">
              {t(
                'Stored as a new version. Only the organizer and listed participants can read it. No model or outside provider is called.',
              )}
            </p>
          </>
        )}
        <div>
          <SubmitButton working={t('Saving')}>
            {kind === 'settings'
              ? t('Save meeting settings')
              : kind === 'create'
                ? t('Create meeting')
                : kind === 'participant'
                  ? t('Add participant')
                  : t('Store notes')}
          </SubmitButton>
        </div>
      </form>
    </>
  );
  return summary ? (
    <details className={disclosureClassName} open={state.code || state.saved ? true : undefined}>
      <summary>{summary}</summary>
      {content}
    </details>
  ) : (
    content
  );
}
