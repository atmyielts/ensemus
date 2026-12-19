'use client';

import { useActionState } from 'react';
import { ErrorNotice, formatDateTime } from '@/components/ui';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { SubmitButton } from '@/components/submit-button';
import { ConfirmForm } from '@/components/confirm-form';
import { useText } from '@/components/words';
import { phrases } from '@/lib/text';
import type { GrantTerms } from '@ensemus/domain/federation';
import {
  previewAction,
  proposeAction,
  updateCollaboration,
  type InvitationState,
  type ProposalState,
} from './actions';
import { storedClass } from './words';

// Written here and not shared with the server's pages, because a form in the browser is handed only the words in it.
const kinds = phrases({
  work_summary: 'Work summary',
  artifact: 'File',
  status_update: 'Status update',
} as const);
const levels = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
} as const);

export function GrantScope({ terms }: { terms: GrantTerms }) {
  const t = useText('collaboration');
  return (
    <dl className="grid gap-2 text-sm">
      <div>
        <dt className="text-muted-foreground">{t('Purpose')}</dt>
        <dd>{terms.purpose === 'delegated_work' ? t('Delegated work') : t('Document review')}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">{t('Highest classification')}</dt>
        <dd className={storedClass(t)}>
          {t.language === 'en' ? terms.max_classification : t(levels[terms.max_classification])}
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground">{t('Sharing side may send')}</dt>
        <dd>{terms.forward_kinds.map((kind) => t(kinds[kind])).join(', ')}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">{t('Receiving side may send')}</dt>
        <dd>{terms.return_kinds.map((kind) => t(kinds[kind])).join(', ')}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">{t('Grant expires')}</dt>
        <dd>{formatDateTime(new Date(terms.expires_at), t.language)}</dd>
      </div>
      {terms.note && (
        <div className="min-w-0">
          <dt className="text-muted-foreground">{t('Note')}</dt>
          <dd className="wrap-anywhere">{terms.note}</dd>
        </div>
      )}
    </dl>
  );
}

export function InvitationForms({
  org,
  requestKey,
  acceptanceKey,
}: {
  org: string;
  requestKey: string;
  acceptanceKey: string;
}) {
  const t = useText('collaboration');
  const [offer, propose] = useActionState<ProposalState, FormData>(proposeAction, {});
  const [invitation, preview] = useActionState<InvitationState, FormData>(previewAction, {});
  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <Card asChild>
        <section className="card min-w-0" aria-labelledby="propose-grant">
          <h2 id="propose-grant">{t('Create invitation')}</h2>
          <ErrorNotice code={offer.error} message={offer.message} />
          {offer.token ? (
            <div className="grid min-w-0 gap-2" role="status">
              <Label htmlFor="new-invitation">{t('Invitation token')}</Label>
              <Input
                id="new-invitation"
                value={offer.token}
                readOnly
                autoComplete="off"
                className="font-mono"
              />
              <p className="m-0 text-sm text-muted-foreground">
                {t(
                  'Copy this token now and give it directly to the other organization. You can retrieve it only from this screen.',
                )}
              </p>
            </div>
          ) : (
            <form action={propose} className="grid min-w-0 gap-3">
              <input type="hidden" name="organizationId" value={org} />
              <input type="hidden" name="requestKey" value={requestKey} />
              <Label>
                {t('Purpose')}
                <NativeSelect name="purpose">
                  <option value="delegated_work">{t('Delegated work')}</option>
                  <option value="document_review">{t('Document review')}</option>
                </NativeSelect>
              </Label>
              <Label>
                {t('Highest classification')}
                <NativeSelect name="classification" defaultValue="internal">
                  <option value="public">{t('Public')}</option>
                  <option value="internal">{t('Internal')}</option>
                  <option value="confidential">{t('Confidential')}</option>
                </NativeSelect>
              </Label>
              <div className="grid gap-3 sm:grid-cols-2">
                <Label>
                  {t('Grant days')}
                  <Input
                    name="grantDays"
                    type="number"
                    min={1}
                    max={365}
                    defaultValue={30}
                    required
                  />
                </Label>
                <Label>
                  {t('Invitation days')}
                  <Input
                    name="invitationDays"
                    type="number"
                    min={1}
                    max={14}
                    defaultValue={7}
                    required
                  />
                </Label>
              </div>
              <Label>
                {t('Note (optional)')}
                <Textarea name="note" maxLength={2000} />
              </Label>
              <div>
                <SubmitButton working={t('Creating invitation')}>
                  {t('Create invitation')}
                </SubmitButton>
              </div>
            </form>
          )}
        </section>
      </Card>
      <Card asChild>
        <section className="card min-w-0" aria-labelledby="redeem-grant">
          <h2 id="redeem-grant">{t('Review invitation')}</h2>
          <ErrorNotice code={invitation.error} message={invitation.message} />
          <form action={preview} className="grid min-w-0 gap-3">
            <input type="hidden" name="organizationId" value={org} />
            <Label>
              {t('Token from the other organization')}
              <Input
                name="invitation"
                type="password"
                minLength={16}
                maxLength={256}
                autoComplete="off"
                required
              />
            </Label>
            <div>
              <SubmitButton className="secondary" working={t('Opening invitation')}>
                {t('Review invitation')}
              </SubmitButton>
            </div>
          </form>
          {invitation.preview && (
            <div className="mt-4 grid min-w-0 gap-3">
              <div className="grid min-w-0 gap-1">
                <h3 className="m-0 wrap-anywhere">{invitation.preview.sharing_display_name}</h3>
                <p className="m-0 text-sm text-muted-foreground">
                  {t('Compare this fingerprint with the other organization.')}
                </p>
                <code className="wrap-anywhere text-sm">
                  {invitation.preview.sharing_fingerprint}
                </code>
              </div>
              <GrantScope terms={invitation.preview.terms} />
              <p className="m-0 text-sm text-muted-foreground">
                {t.parts('Invitation expires {date}', {
                  date: formatDateTime(
                    new Date(invitation.preview.invitation_expires_at),
                    t.language,
                  ),
                })}
              </p>
              <ConfirmForm
                action={updateCollaboration.bind(null, org)}
                fields={
                  <>
                    <input type="hidden" name="requestKey" value={acceptanceKey} />
                    <input type="hidden" name="operation" value="accept" />
                    <input type="hidden" name="invitation" value={invitation.token} />
                    <input type="hidden" name="termsHash" value={invitation.preview.terms_hash} />
                  </>
                }
                summary={t('Accept invitation')}
                confirmLabel={t('Accept invitation')}
                consequence={t(
                  'I have reviewed this scope. The sharing owner must still confirm the recipient.',
                )}
              />
            </div>
          )}
        </section>
      </Card>
    </div>
  );
}
