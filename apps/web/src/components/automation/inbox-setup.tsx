'use client';

// Setting up a shared inbox (ADR-054). The forwarding address is shown once, on the page that made it.
import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { createSharedInboxAction, type InboxFormState } from '@/server/shared-inbox-actions';

type Option = { id: string; name: string };

export function InboxSetup({
  organizationId,
  members,
  emailConnections,
}: {
  organizationId: string;
  members: readonly Option[];
  emailConnections: readonly Option[];
}) {
  const [state, action] = useActionState<InboxFormState, FormData>(
    createSharedInboxAction.bind(null, organizationId),
    {},
  );
  if (state.intakeToken)
    return (
      <div className="fields" role="status">
        <p>
          Saved. Have your mail service forward each message to this address as JSON. It is shown
          only now: keep it secret, like a password.
        </p>
        <p>
          <code>/api/inbox/{state.intakeToken}</code>
        </p>
        <p className="muted">
          The body is <code>{'{"from", "name", "subject", "text", "message_id"}'}</code>. The same
          message sent twice is kept once.
        </p>
      </div>
    );
  return (
    <form action={action} className="fields">
      <ErrorNotice code={state.code} />
      <Label htmlFor="inbox-name">Name</Label>
      <input id="inbox-name" name="name" maxLength={80} required placeholder="Support" />
      <Label htmlFor="inbox-address">Address people write to</Label>
      <input
        id="inbox-address"
        name="addressLabel"
        maxLength={254}
        required
        placeholder="support@your-company.uz"
      />
      <Label htmlFor="inbox-owner">Files work as</Label>
      <select id="inbox-owner" name="ownerMembershipId" required>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
      <Label htmlFor="inbox-approver">Approves replies (leave empty for no drafted replies)</Label>
      <select id="inbox-approver" name="approverMembershipId" defaultValue="">
        <option value="">No drafted replies</option>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
      <Label htmlFor="inbox-connection">Replies go out through</Label>
      <select id="inbox-connection" name="replyConnectionId" defaultValue="">
        <option value="">No drafted replies</option>
        {emailConnections.map((connection) => (
          <option key={connection.id} value={connection.id}>
            {connection.name}
          </option>
        ))}
      </select>
      <Label htmlFor="inbox-signature">Signature on replies</Label>
      <input id="inbox-signature" name="signature" maxLength={120} placeholder="Support team" />
      <div>
        <SubmitButton working="Saving">Set up inbox</SubmitButton>
      </div>
    </form>
  );
}
