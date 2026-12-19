'use client';
import Link from 'next/link';
import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { useText } from '@/components/words';
import { zoneLabel } from '@/lib/local-moment';
import { phrases } from '@/lib/text';
import { WEEKDAY_NAMES, type ScheduleDraft, type ScheduleFormState } from '@/lib/schedule-words';
import { createScheduleFormAction } from '@/server/work-schedule-actions';
import { WHO_CAN_SEE } from '../new-work-form';
import { SubmitButton } from '../submit-button';
import { ErrorNotice } from '../ui';
import { WhoCanSeeWords } from './who-can-see-words';

const INITIAL: ScheduleFormState = {};
const COUNTED_IN: Record<string, string> = phrases({
  daily: '1 means every one, and 2 means every second one, counted in days.',
  weekly: '1 means every one, and 2 means every second one, counted in weeks.',
  monthly: '1 means every one, and 2 means every second one, counted in months.',
});
const subscribe = () => () => {};
const readersZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || '';
const unknownZone = () => '';
const inBrowser = () => true;
const onServer = () => false;

/**
 * New repeating work. Without JavaScript every box shows, each saying when it counts. With it, only the
 * ones for the chosen pattern do. A refused save comes back with everything typed. With `copied`, it starts
 * filled in from a saved one, and saving ends that one.
 */
export function ScheduleForm({
  organizationId,
  projects,
  assistants = [],
  zones,
  weekdays = WEEKDAY_NAMES,
  today,
  requestKey,
  copied,
}: {
  organizationId: string;
  projects: Array<{ id: string; name: string; clientName: string | null }>;
  /** Published assistants this person may start (ADR-043). The choice is left out when there are none. */
  assistants?: ReadonlyArray<{ versionId: string; name: string; versionNumber: number }>;
  /** From the server, so the page and the browser list the same zones. */
  zones: readonly string[];
  /** The days from Monday, in the person's language. */
  weekdays?: readonly string[];
  today: string;
  /** One rendered form makes one schedule, however many times it is sent. */
  requestKey: string;
  copied?: { id: string; draft: ScheduleDraft };
}) {
  const t = useText('repeating-work');
  const [state, action] = useActionState(createScheduleFormAction, INITIAL);
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const detected = useSyncExternalStore(subscribe, readersZone, unknownZone);
  const scripted = useSyncExternalStore(subscribe, inBrowser, onServer);
  const [chosen, setChosen] = useState<string | null>(null);
  const values = state.values ?? copied?.draft;
  // Something it has that can no longer be chosen is still shown, so it is never dropped without a word.
  const lostProject = values?.projectId && !projects.some((one) => one.id === values.projectId);
  const lostAssistant =
    values?.agentVersionId && !assistants.some((one) => one.versionId === values.agentVersionId);
  const frequency = chosen ?? (values?.frequency || 'weekly');
  const shows = (pattern: string) => !scripted || frequency === pattern;
  const zone = values?.timeZone || detected;
  // The button is at the bottom and the problem is usually at the top, so go to where it is.
  useEffect(() => {
    if (!state.code) return;
    const field = state.field === 'title' ? form.current?.elements.namedItem('title') : null;
    if (field instanceof HTMLElement) field.focus();
    else notice.current?.scrollIntoView();
  }, [state]);

  return (
    <>
      <div className="form-width" ref={notice}>
        <ErrorNotice code={state.code} message={state.message} />
      </div>
      <form key={state.revision ?? 0} ref={form} className="card fields" action={action}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="requestKey" value={requestKey} />
        {copied && <input type="hidden" name="replaces" value={copied.id} />}
        <Label>
          {t('What should be true each time?')}
          <small>{t('Every piece of work it creates gets this title.')}</small>
          {state.field === 'title' && (
            <small className="field-error" id="title-error">
              {t('Write what should be true when this is done. It cannot be only spaces.')}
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
        {(projects.length > 0 || lostProject) && (
          <Label>
            {t('Project')}
            <small>{t('Optional.')}</small>
            <NativeSelect name="projectId" defaultValue={values?.projectId ?? ''}>
              <option value="">{t('No project')}</option>
              {lostProject && (
                <option value={values?.projectId}>
                  {t('The project it had, which takes no new work from you')}
                </option>
              )}
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.clientName ? `${project.name} (${project.clientName})` : project.name}
                </option>
              ))}
            </NativeSelect>
          </Label>
        )}
        {(assistants.length > 0 || lostAssistant) && (
          <Label>
            {t('Assistant to start on it')}
            <small>
              {t(
                'Optional. Each time, it starts as you, with what you may do that day. If it cannot start, the work is still made and this pauses until you look.',
              )}
            </small>
            <NativeSelect name="agentVersionId" defaultValue={values?.agentVersionId ?? ''}>
              <option value="">{t('No assistant')}</option>
              {lostAssistant && (
                <option value={values?.agentVersionId}>
                  {t('The assistant it had, which cannot be started now')}
                </option>
              )}
              {assistants.map((agent) => (
                <option key={agent.versionId} value={agent.versionId}>
                  {t('{name} (version {number})', {
                    name: agent.name,
                    number: agent.versionNumber,
                  })}
                </option>
              ))}
            </NativeSelect>
          </Label>
        )}
        <div className="form-section">
          <h2 id="repeats-heading">{t('When it repeats')}</h2>
          <fieldset className="group fields" aria-labelledby="repeats-heading">
            <Label>
              {t('Pattern')}
              <NativeSelect
                name="frequency"
                defaultValue={frequency}
                onChange={(event) => setChosen(event.target.value)}
              >
                <option value="daily">{t('By day')}</option>
                <option value="weekly">{t('By week')}</option>
                <option value="monthly">{t('By month')}</option>
              </NativeSelect>
            </Label>
            <Label>
              {t('How often')}
              <small>
                {t(
                  scripted
                    ? (COUNTED_IN[frequency] ?? COUNTED_IN.weekly ?? '')
                    : '1 means every one, and 2 means every second one.',
                )}
              </small>
              <Input
                name="every"
                type="number"
                inputMode="numeric"
                required
                min={1}
                max={!scripted || frequency === 'daily' ? 30 : 12}
                defaultValue={values?.every || '1'}
              />
            </Label>
            {shows('weekly') && (
              <fieldset
                className="group"
                aria-describedby={state.field === 'weekdays' ? 'weekdays-error' : undefined}
              >
                <legend>
                  {t(scripted ? 'On these days' : 'On these days, when it repeats by week')}
                </legend>
                {state.field === 'weekdays' && (
                  <small className="field-error" id="weekdays-error">
                    {t('Choose at least one day.')}
                  </small>
                )}
                {weekdays.map((name, index) => (
                  <Label key={name} className="check">
                    <input
                      type="checkbox"
                      name="weekdays"
                      value={index + 1}
                      defaultChecked={
                        values ? values.weekdays.includes(`${index + 1}`) : index === 0
                      }
                    />
                    {name}
                  </Label>
                ))}
              </fieldset>
            )}
            {shows('monthly') && (
              <Label>
                {t(scripted ? 'Day of the month' : 'Day of the month, when it repeats by month')}
                <small>{t('A shorter month uses its last day.')}</small>
                <Input
                  name="monthDay"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={31}
                  required
                  defaultValue={values?.monthDay || '1'}
                />
              </Label>
            )}
            <Label>
              {t('Time')}
              <small>{t('The work appears within about 15 minutes of this.')}</small>
              <Input name="at" type="time" required defaultValue={values?.at || '09:00'} />
            </Label>
            <Label>
              {t('Time zone')}
              <small>{t('The place whose clock shows that time.')}</small>
              {/* Once the browser knows the zone, the list starts again from it. */}
              <NativeSelect key={zone} name="timeZone" required defaultValue={zone}>
                <option value="" disabled>
                  {t('Choose a time zone')}
                </option>
                {[...(zone && !zones.includes(zone) ? [zone] : []), ...zones].map((one) => (
                  <option key={one} value={one}>
                    {zoneLabel(one)}
                  </option>
                ))}
              </NativeSelect>
            </Label>
            <Label>
              {t('Starts on')}
              <small>{t('It never falls before this date.')}</small>
              <Input
                name="startsOn"
                type="date"
                required
                defaultValue={values?.startsOn || today}
              />
            </Label>
            <Label>
              {t('Days until it is due')}
              <small>{t('Optional. 0 is the day it appears.')}</small>
              <Input
                name="dueInDays"
                type="number"
                inputMode="numeric"
                min={0}
                max={365}
                defaultValue={values?.dueInDays ?? ''}
              />
            </Label>
          </fieldset>
        </div>
        <div className="form-section">
          <h2 id="who-can-see-heading">{t('Who can see it')}</h2>
          <fieldset className="group" aria-labelledby="who-can-see-heading">
            <div className="choice-list">
              {WHO_CAN_SEE.map((option) => (
                <Label key={option.value} className="choice">
                  <input
                    type="radio"
                    name="classification"
                    value={option.value}
                    required
                    defaultChecked={(values?.classification || 'internal') === option.value}
                  />
                  <WhoCanSeeWords label={option.label} who={option.who} />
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
                'It cannot be marked done until what you tick is true. Tick nothing, and you confirm it yourself.',
              )}
            </small>
            <Label className="check">
              <input
                type="checkbox"
                name="criteria"
                value="artifact_exists"
                defaultChecked={values?.criteria.includes('artifact_exists') ?? false}
              />
              {t('Someone attaches a file')}
            </Label>
            <Label className="check">
              <input
                type="checkbox"
                name="criteria"
                value="reviewer_approved"
                defaultChecked={values?.criteria.includes('reviewer_approved') ?? false}
              />
              {t('A reviewer approves')}
            </Label>
          </fieldset>
        </div>
        <div className="row">
          <SubmitButton>
            {copied ? t('Save and end the old one') : t('Save repeating work')}
          </SubmitButton>
          <Link
            className="button secondary"
            href={`/o/${organizationId}/work/repeating${copied ? `/${copied.id}` : ''}`}
          >
            {t('Cancel')}
          </Link>
        </div>
      </form>
    </>
  );
}
