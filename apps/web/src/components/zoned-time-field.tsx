'use client';
import { useId, useState, useSyncExternalStore } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { useText } from '@/components/words';
import { momentsAt, zoneLabel, type MomentDraft } from '@/lib/local-moment';

const subscribe = () => () => {};
const readersZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || '';
const unknownZone = () => '';

/**
 * A date and time with its time zone named beside it. The browser fills in the reader's own zone, and
 * without JavaScript the person chooses it. The server works out the moment from the same three fields,
 * so nothing here is trusted. Give it a `key` that changes after each refusal: a submitted form clears
 * its fields, and a fresh one starts from the draft that came back.
 */
export function ZonedTimeField({
  name,
  label,
  zones,
  draft,
  disabled,
}: {
  name: string;
  label: string;
  /** From the server, so the page and the browser list the same zones. */
  zones: readonly string[];
  draft?: Partial<MomentDraft> | undefined;
  disabled?: boolean;
}) {
  const t = useText('zoned-time');
  const id = useId();
  const detected = useSyncExternalStore(subscribe, readersZone, unknownZone);
  const [local, setLocal] = useState(draft?.local ?? '');
  const [chosen, setChosen] = useState<string | null>(draft?.zone || null);
  const zone = chosen ?? detected;
  const found = local && zone ? momentsAt(local, zone) : null;
  const extra = [zone, detected].filter((one) => one && !zones.includes(one));
  const clock = local.slice(11, 16);
  return (
    <fieldset className="fields min-w-0" disabled={disabled}>
      <Label htmlFor={`${id}-time`}>
        {label}
        <Input
          id={`${id}-time`}
          name={name}
          type="datetime-local"
          required
          defaultValue={draft?.local ?? ''}
          onChange={(event) => setLocal(event.target.value)}
          aria-invalid={found?.length === 0 || undefined}
          aria-describedby={found?.length === 0 ? `${id}-skipped` : undefined}
        />
      </Label>
      {found?.length === 0 && (
        <small className="field-error" id={`${id}-skipped`} role="alert">
          {t(
            'The clocks go forward that day, so {clock} never happens in {zone}. Choose an earlier or later time.',
            { clock, zone: zoneLabel(zone) },
          )}
        </small>
      )}
      <Label htmlFor={`${id}-zone`}>
        <span id={`${id}-zone-label`}>{t('Time zone')}</span>
        <small id={`${id}-zone-help`}>
          {detected && zone === detected
            ? t('This is the one your device uses. Change it if the time above is somewhere else.')
            : t('Choose the place whose clock shows the time above.')}
        </small>
        <NativeSelect
          // Once the browser knows the zone, the list starts again from it.
          key={draft?.zone || detected}
          id={`${id}-zone`}
          name={`${name}Zone`}
          aria-labelledby={`${id}-zone-label`}
          aria-describedby={`${id}-zone-help`}
          required
          defaultValue={draft?.zone || detected}
          onChange={(event) => setChosen(event.target.value)}
        >
          <option value="" disabled>
            {t('Choose a time zone')}
          </option>
          {[...new Set(extra), ...zones].map((one) => (
            <option key={one} value={one}>
              {zoneLabel(one)}
            </option>
          ))}
        </NativeSelect>
      </Label>
      {found?.length === 2 && (
        <fieldset className="choice-list">
          <legend>
            {t('The clocks go back that day, so {clock} happens twice. Which one do you mean?', {
              clock,
            })}
          </legend>
          <Label className="choice">
            <input
              type="radio"
              name={`${name}Repeat`}
              value="first"
              defaultChecked={draft?.repeat === 'first'}
              required
            />
            <strong>{t('The first {clock}', { clock })}</strong>
            <small>{t('Before the clocks go back.')}</small>
          </Label>
          <Label className="choice">
            <input
              type="radio"
              name={`${name}Repeat`}
              value="second"
              defaultChecked={draft?.repeat === 'second'}
              required
            />
            <strong>{t('The second {clock}', { clock })}</strong>
            <small>{t('An hour later, after the clocks go back.')}</small>
          </Label>
        </fieldset>
      )}
    </fieldset>
  );
}
