'use client';

// Making an API key or a webhook (ADR-057). Its secret is shown once, on the page that made it.
import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Label } from '@/components/ui/label';
import {
  createApiKeyAction,
  createWebhookAction,
  type SecretState,
} from '@/server/developer-actions';

const EVENTS = [
  ['work.created', 'Work is made'],
  ['work.transitioned', 'Work changes status'],
  ['work.owner_changed', 'Work gets a new owner'],
  ['approval.resolved', 'An approval is decided'],
  ['approval.requested', 'An approval is asked for'],
  ['work.assigned', 'Someone is put on work'],
  ['work.comment_added', 'Someone comments on work'],
  ['work.artifact_added', 'A file is added to work'],
] as const;

function Shown({ secret, what }: { secret: string; what: string }) {
  return (
    <div className="fields" role="status">
      <p>Saved. This is the {what}. It is shown only now: copy it and keep it like a password.</p>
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
  const [state, action] = useActionState<SecretState, FormData>(
    createApiKeyAction.bind(null, organizationId),
    {},
  );
  if (state.secret) return <Shown secret={state.secret} what="API key" />;
  return (
    <form action={action} className="fields group/key">
      <ErrorNotice code={state.code} />
      <Label htmlFor="key-name">Name</Label>
      <input id="key-name" name="name" maxLength={80} required placeholder="Order system" />
      {/* A key that writes is yours, so the list goes away, by CSS alone. The server decides either way. */}
      <div className="contents group-has-[[name=canWrite]:checked]/key:hidden">
        <Label htmlFor="key-person">Reads work as</Label>
        <select id="key-person" name="membershipId" required aria-describedby="key-shows">
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <p id="key-shows" className="muted">
          For someone else, the key shows only work that both of you can open.
        </p>
      </div>
      <Label className="choice">
        <input type="checkbox" name="canWrite" value="yes" aria-describedby="key-writes" />
        It may also make work and comments, as me
      </Label>
      <p id="key-writes" className="muted">
        A key that does this always acts as you, never as anyone else.
      </p>
      <Label htmlFor="key-days">Stops working after (days, leave empty for never)</Label>
      <input id="key-days" name="expiresInDays" inputMode="numeric" pattern="[0-9]*" />
      <div>
        <SubmitButton working="Making">Make API key</SubmitButton>
      </div>
    </form>
  );
}

export function WebhookForm({ organizationId }: { organizationId: string }) {
  const [state, action] = useActionState<SecretState, FormData>(
    createWebhookAction.bind(null, organizationId),
    {},
  );
  if (state.secret) return <Shown secret={state.secret} what="signing secret" />;
  return (
    <form action={action} className="fields">
      <ErrorNotice code={state.code} />
      <Label htmlFor="hook-name">Name</Label>
      <input id="hook-name" name="name" maxLength={80} required />
      <Label htmlFor="hook-url">Address (https)</Label>
      <input id="hook-url" name="url" type="url" maxLength={500} required placeholder="https://" />
      <fieldset className="group">
        <legend>Tell it when</legend>
        <div className="choice-list">
          {EVENTS.map(([value, label]) => (
            <Label key={value} className="choice">
              <input type="checkbox" name="eventTypes" value={value} defaultChecked />
              {label}
            </Label>
          ))}
        </div>
      </fieldset>
      <div>
        <SubmitButton working="Saving">Add webhook</SubmitButton>
      </div>
    </form>
  );
}
