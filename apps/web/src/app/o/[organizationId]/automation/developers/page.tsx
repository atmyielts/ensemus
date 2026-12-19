import { listRuleMembers } from '@ensemus/application/automation-rules';
import { listApiKeys, listWebhookSubscriptions } from '@ensemus/application/api-keys-and-webhooks';
import { ApiKeyForm, WebhookForm } from '@/components/automation/secret-forms';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import {
  removeWebhookAction,
  revokeApiKeyAction,
  setWebhookActiveAction,
} from '@/server/developer-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'API keys and webhooks | Ensemus' };

const PAUSED: Readonly<Record<string, string>> = {
  KEEPS_FAILING: 'Paused because deliveries kept failing.',
  RESTORED:
    'Paused because Ensemus was restored from a backup. Turn it on again if you still want it.',
  SECRET_UNREADABLE:
    'Paused because its signing secret can no longer be opened. Remove it and add it again.',
};
const NEW_SECRET =
  'Paused because it needs a new signing secret. Remove it and add it again, then give the new secret to the other system.';

const DELIVERY: Readonly<Record<string, string>> = {
  pending: 'waiting',
  sent: 'delivered',
  failed: 'given up',
};

export default async function DevelopersPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const keys = await orNotFound(listApiKeys(database, context));
  const hooks = await listWebhookSubscriptions(database, context);
  const members = (await listRuleMembers(database, context)).map((m) => ({
    id: m.membershipId,
    name: m.name,
  }));
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? 'a former member';
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation`}>Automation</BackLink>
      <PageHead
        title="API keys and webhooks"
        description="An API key lets another system read work as the member you choose. Only if you say so, it can also make work and comments, and then it acts as you. A webhook tells another system when work changes; it sends IDs only, never titles or content."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          Saved.
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="keys-heading">
          <h2 id="keys-heading">API keys</h2>
          <p className="muted">
            Send it as <code>Authorization: Bearer ens_…</code> to{' '}
            <code>/api/v1/key/organizations/{organizationId}/work-units</code> for a list, and add{' '}
            <code>/&lt;id&gt;</code> for one piece of work. What a key may do is fixed when it is
            made. To change it, make another key and revoke the old one.
          </p>
          {keys.length === 0 && <p className="muted">No API keys yet.</p>}
          <ul>
            {keys.map((key) => (
              <li key={key.id}>
                {key.name}:{' '}
                {key.canWrite ? 'reads work, and makes work and comments,' : 'only reads work,'} as{' '}
                {nameOf(key.membershipId)}.{' '}
                {key.revokedAt ? (
                  <>Revoked {formatDateTime(key.revokedAt)}.</>
                ) : key.personLeft ? (
                  'Does not work, because the person it reads as or the person who made it is no longer active here.'
                ) : key.expiresAt ? (
                  <>Works until {formatDateTime(key.expiresAt)}.</>
                ) : (
                  'Works until revoked.'
                )}
                {!key.revokedAt && (
                  <ConfirmForm
                    action={revokeApiKeyAction.bind(null, organizationId)}
                    fields={<input type="hidden" name="id" value={key.id} />}
                    summary="Revoke"
                    summaryLabel={`Revoke ${key.name}`}
                    consequence="The key stops working at once, and cannot be turned back on."
                    confirmLabel="Revoke it"
                  />
                )}
              </li>
            ))}
          </ul>
          <h3>New API key</h3>
          <ApiKeyForm organizationId={organizationId} members={members} />
        </section>
        <section className="card fields" aria-labelledby="hooks-heading">
          <h2 id="hooks-heading">Webhooks</h2>
          <p className="muted">
            Each delivery is signed in the <code>X-Ensemus-Signature</code> header with the signing
            secret. Ensemus sends only once your operator has turned outgoing webhooks on; until
            then deliveries wait.
          </p>
          {hooks.length === 0 && <p className="muted">No webhooks yet.</p>}
          {hooks.map((hook) => (
            <div key={hook.id} className="form-section fields">
              <h3>{hook.name}</h3>
              <p className="muted">
                {hook.url}.{' '}
                {hook.status === 'active'
                  ? 'On.'
                  : hook.needsNewSecret
                    ? NEW_SECRET
                    : (PAUSED[hook.stopCode ?? ''] ?? 'Paused.')}
              </p>
              {hook.recent.length > 0 && (
                <ul>
                  {hook.recent.map((delivery, i) => (
                    <li key={i}>
                      {formatDateTime(delivery.createdAt)}: {delivery.eventType},{' '}
                      {DELIVERY[delivery.status] ?? delivery.status}
                      {delivery.attempts > 1 ? ` after ${delivery.attempts} tries` : ''}
                    </li>
                  ))}
                </ul>
              )}
              {!hook.needsNewSecret && (
                <form action={setWebhookActiveAction.bind(null, organizationId)}>
                  <input type="hidden" name="id" value={hook.id} />
                  <input type="hidden" name="version" value={hook.version} />
                  <input
                    type="hidden"
                    name="active"
                    value={hook.status === 'active' ? 'no' : 'yes'}
                  />
                  <SubmitButton className="secondary" working="Saving">
                    {hook.status === 'active' ? 'Pause' : 'Turn on'}
                  </SubmitButton>
                </form>
              )}
              <ConfirmForm
                action={removeWebhookAction.bind(null, organizationId)}
                fields={<input type="hidden" name="id" value={hook.id} />}
                summary="Remove"
                summaryLabel={`Remove ${hook.name}`}
                consequence="Nothing more is sent there, and its delivery log is deleted."
                confirmLabel="Remove it"
              />
            </div>
          ))}
          <h3>New webhook</h3>
          <WebhookForm organizationId={organizationId} />
        </section>
      </div>
    </>
  );
}
