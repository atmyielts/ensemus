import { emailSendPayloadSchema } from '@ensemus/contracts/external-actions';
import type { ConversationAction } from '@ensemus/application/assistant-conversations';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { ExactEmail } from '@/components/receipt-email';
import { ReceiptStatusBadge } from '@/components/receipt-status';
import { SubmitButton } from '@/components/submit-button';
import { formatDateTime } from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Text } from '@/lib/text';
import { decideDraftAction, editDraftAction } from '@/server/my-assistant-actions';

/**
 * What an assistant wants to send, whole, with the three things to do about it. Once decided, the same card is
 * the receipt: what was sent, who approved it and when. Only the person asked can decide, and only the person
 * whose assistant it is can change the words.
 */
export function DraftCard({
  t,
  organizationId,
  workUnitId,
  action,
  me,
  mine,
}: {
  t: Text;
  organizationId: string;
  workUnitId: string;
  action: ConversationAction;
  /** Whoever is looking. */
  me: string;
  /** Whether this is their own assistant's draft. */
  mine: boolean;
}) {
  const base = `/o/${organizationId}`;
  const email = action.toolName === 'email.send';
  const waiting = action.status === 'awaiting_approval' && action.approvalStatus === 'pending';
  const asked = waiting && action.approverMembershipId === me;
  const parsed = email ? emailSendPayloadSchema.safeParse(action.payload) : null;
  const fields = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="workUnitId" value={workUnitId} />
    </>
  );
  const decision = (value: 'approve' | 'deny') => (
    <>
      {fields}
      <input type="hidden" name="approvalId" value={action.approvalId ?? ''} />
      <input type="hidden" name="shownHash" value={action.approvalHash ?? ''} />
      <input type="hidden" name="decision" value={value} />
    </>
  );
  return (
    <div className="grid gap-4 rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>
          {waiting ? t('Ready to send') : email ? t('Email') : t('An outside change')}
        </strong>
        {!waiting && <ReceiptStatusBadge t={t} status={action.status} statusReason={null} />}
      </div>
      {email ? (
        <ExactEmail t={t} payload={action.payload} />
      ) : (
        <p className="muted">
          <Link
            href={
              waiting && action.approvalId
                ? `${base}/approvals/${action.approvalId}`
                : `${base}/external-actions/${action.externalActionId}`
            }
          >
            {t('See exactly what changes')}
          </Link>
        </p>
      )}
      {asked && email && (
        <div className="flex flex-wrap items-start gap-3">
          <form action={decideDraftAction}>
            {decision('approve')}
            <SubmitButton working={t('Sending')}>{t('Approve and send')}</SubmitButton>
          </form>
          <ConfirmForm
            action={decideDraftAction}
            fields={decision('deny')}
            summary={t('Reject')}
            consequence={t('Do not send it, and end this conversation.')}
            confirmLabel={t('Reject')}
          />
        </div>
      )}
      {waiting && mine && parsed?.success && (
        <details className="confirm">
          <summary>{t('Edit')}</summary>
          <form className="fields" action={editDraftAction}>
            {fields}
            <input type="hidden" name="externalActionId" value={action.externalActionId} />
            <input type="hidden" name="version" value={action.version} />
            <Label>
              {t('To')}
              <Input name="to" required defaultValue={parsed.data.to.join(', ')} />
            </Label>
            <Label>
              {t('Subject')}
              <Input name="subject" required maxLength={200} defaultValue={parsed.data.subject} />
            </Label>
            <Label>
              {t('Message')}
              <Textarea
                name="body"
                required
                maxLength={50_000}
                rows={10}
                defaultValue={parsed.data.text_body}
              />
            </Label>
            <div>
              <SubmitButton className="secondary" working={t('Saving')}>
                {t('Save changes')}
              </SubmitButton>
            </div>
          </form>
        </details>
      )}
      {waiting && !asked && (
        <p className="muted">
          {action.approverName
            ? t('Waiting for {name} to approve it.', { name: action.approverName })
            : t('Waiting for someone to approve')}
        </p>
      )}
      {!waiting && action.approvalStatus === 'approved' && action.decidedAt && (
        <p className="muted">
          {t.parts('Approved by {name}, {when}. {link}', {
            name: action.approverName ?? t('Someone no longer here'),
            when: formatDateTime(action.decidedAt, t.language),
            link: (
              <Link href={`${base}/external-actions/${action.externalActionId}`}>
                {t('See the receipt')}
              </Link>
            ),
          })}
        </p>
      )}
    </div>
  );
}
