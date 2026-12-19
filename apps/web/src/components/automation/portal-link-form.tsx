'use client';

// Making a client portal link (ADR-065). It is shown once, on the page that made it.
import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { createPortalLinkAction, type PortalLinkState } from '@/server/portal-actions';

export function PortalLinkForm({
  organizationId,
  clients,
}: {
  organizationId: string;
  clients: ReadonlyArray<{ id: string; name: string }>;
}) {
  const [state, action] = useActionState<PortalLinkState, FormData>(
    createPortalLinkAction.bind(null, organizationId),
    {},
  );
  if (state.token)
    return (
      <div className="fields" role="status">
        <p>Send this link to the contact. It is shown only now, and works for 90 days.</p>
        <p>
          <code>/portal/{state.token}</code>
        </p>
      </div>
    );
  return (
    <form action={action} className="fields">
      <ErrorNotice code={state.code} />
      <Label htmlFor="portal-client">Client</Label>
      <select id="portal-client" name="clientId" required>
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {client.name}
          </option>
        ))}
      </select>
      <Label htmlFor="portal-contact">Contact’s name</Label>
      <input id="portal-contact" name="contactName" maxLength={120} required />
      <div>
        <SubmitButton working="Making">Make link</SubmitButton>
      </div>
    </form>
  );
}
