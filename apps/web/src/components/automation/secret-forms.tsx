'use client';

// Making an API key or a webhook (ADR-057). Its secret is shown once, on the page that made it.
import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { useText } from '@/components/words';
import {
  createApiKeyAction,
  createWebhookAction,
  type SecretState,
} from '@/server/developer-actions';

function Shown({ secret, children }: { secret: string; children: string }) {
  return (
    <div className="fields" role="status">
      <p>{children}</p>
      <p>
        <code>{secret}</code>
      </p>
    </div>
  );
}

export function ApiKeyForm({
  organizationId,
  members,
}: {
  organizationId: string;
  members: ReadonlyArray<{ id: string; name: string }>;
}) {
  const t = useText('api-access');
  const [state, action] = useActionState<SecretState, FormData>(
    createApiKeyAction.bind(null, organizationId),
    {},
  );
  if (state.secret)
    return (
      <Shown secret={state.secret}>
        {t(
          'Saved. This is the API key. It is shown only now: copy it and keep it like a password.',
        )}
      </Shown>
    );
  return (
    <form action={action} className="fields group/key">
      <ErrorNotice code={state.code} message={state.message} />
      <Label htmlFor="key-name">{t('Name')}</Label>
      <input id="key-name" name="name" maxLength={80} required placeholder={t('Order system')} />
      {/* A key that writes is yours, so the list goes away, by CSS alone. The server decides either way. */}
      <div className="contents group-has-[[name=canWrite]:checked]/key:hidden">
        <Label htmlFor="key-person">{t('Reads work as')}</Label>
        <select id="key-person" name="membershipId" required aria-describedby="key-shows">
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <p id="key-shows" className="muted">
          {t('For someone else, the key shows only work that both of you can open.')}
        </p>
      </div>
      <Label className="choice">
        <input type="checkbox" name="canWrite" value="yes" aria-describedby="key-writes" />
        {t('It may also make work and comments, as me')}
      </Label>
      <p id="key-writes" className="muted">
        {t('A key that does this always acts as you, never as anyone else.')}
      </p>
      <Label htmlFor="key-days">{t('Stops working after (days, leave empty for never)')}</Label>
      <input id="key-days" name="expiresInDays" inputMode="numeric" pattern="[0-9]*" />
      <div>
        <SubmitButton working={t('Making')}>{t('Make API key')}</SubmitButton>
      </div>
    </form>
  );
}

export function WebhookForm({
  organizationId,
  events,
}: {
  organizationId: string;
  /** What it can be told about, already in the person's language. */
  events: ReadonlyArray<{ value: string; label: string }>;
}) {
  const t = useText('api-access');
  const [state, action] = useActionState<SecretState, FormData>(
    createWebhookAction.bind(null, organizationId),
    {},
  );
  if (state.secret)
    return (
      <Shown secret={state.secret}>
        {t(
          'Saved. This is the signing secret. It is shown only now: copy it and keep it like a password.',
        )}
      </Shown>
    );
  return (
    <form action={action} className="fields">
      <ErrorNotice code={state.code} message={state.message} />
      <Label htmlFor="hook-name">{t('Name')}</Label>
      <input id="hook-name" name="name" maxLength={80} required />
      <Label htmlFor="hook-url">{t('Address (https)')}</Label>
      <input id="hook-url" name="url" type="url" maxLength={500} required placeholder="https://" />
      <fieldset className="group">
        <legend>{t('Tell it when')}</legend>
        <div className="choice-list">
          {events.map(({ value, label }) => (
            <Label key={value} className="choice">
              <input type="checkbox" name="eventTypes" value={value} defaultChecked />
              {label}
            </Label>
          ))}
        </div>
      </fieldset>
      <div>
        <SubmitButton working={t('Saving')}>{t('Add webhook')}</SubmitButton>
      </div>
    </form>
  );
}
