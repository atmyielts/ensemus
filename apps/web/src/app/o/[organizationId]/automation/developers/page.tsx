import { listRuleMembers } from '@ensemus/application/automation-rules';
import { listApiKeys, listWebhookSubscriptions } from '@ensemus/application/api-keys-and-webhooks';
import { ApiKeyForm, WebhookForm } from '@/components/automation/secret-forms';
import { ClientWords } from '@/components/client-words';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import {
  removeWebhookAction,
  revokeApiKeyAction,
  setWebhookActiveAction,
} from '@/server/developer-actions';
import { phrase, phrases, type Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('API keys and webhooks');

const PAUSED: Readonly<Record<string, string>> = phrases({
  KEEPS_FAILING: 'Paused because deliveries kept failing.',
  RESTORED:
    'Paused because Ensemus was restored from a backup. Turn it on again if you still want it.',
  SECRET_UNREADABLE:
    'Paused because its signing secret can no longer be opened. Remove it and add it again.',
});
const NEW_SECRET = phrase(
  'Paused because it needs a new signing secret. Remove it and add it again, then give the new secret to the other system.',
);

/** What became of a delivery. The second sentence is for one that took more than one try. */
const DELIVERY: Readonly<Record<string, readonly [string, string]>> = phrases({
  pending: ['{event}, waiting', '{event}, waiting after {count} tries'],
  sent: ['{event}, delivered', '{event}, delivered after {count} tries'],
  failed: ['{event}, given up', '{event}, given up after {count} tries'],
});

/** What a webhook can be told about. */
const EVENTS = phrases([
  { value: 'work.created', label: 'Work is made' },
  { value: 'work.transitioned', label: 'Work changes status' },
  { value: 'work.owner_changed', label: 'Work gets a new owner' },
  { value: 'approval.resolved', label: 'An approval is decided' },
  { value: 'approval.requested', label: 'An approval is asked for' },
  { value: 'work.assigned', label: 'Someone is put on work' },
  { value: 'work.comment_added', label: 'Someone comments on work' },
  { value: 'work.artifact_added', label: 'A file is added to work' },
]);

/** English names the event by its code, as it is sent. The other languages say what happened. */
function eventWords(type: string, t: Text) {
  const known = EVENTS.find((event) => event.value === type);
  return t.language === 'en' || !known ? type : t(known.label);
}

function deliveryWords(
  { eventType, status, attempts }: { eventType: string; status: string; attempts: number },
  t: Text,
) {
  const event = eventWords(eventType, t);
  const [once, again] = DELIVERY[status] ?? [`{event}, ${status}`, `{event}, ${status}`];
  return attempts > 1 ? t(again, { event, count: attempts }) : t(once, { event });
}

export default async function DevelopersPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const keys = await orNotFound(listApiKeys(database, context));
  const hooks = await listWebhookSubscriptions(database, context);
  const members = (await listRuleMembers(database, context)).map((m) => ({
    id: m.membershipId,
    name: m.name,
  }));
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? t('a former member');
  return (
    <>
      <BackLink href={`/o/${organizationId}/settings`}>{t('Administration')}</BackLink>
      <PageHead
        title={t('API keys and webhooks')}
        description={t(
          'An API key lets another system read work as the member you choose. Only if you say so, it can also make work and comments, and then it acts as you. A webhook tells another system when work changes; it sends IDs only, never titles or content.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="keys-heading">
          <h2 id="keys-heading">{t('API keys')}</h2>
          <p className="muted">
            {t.parts(
              'Send it as {header} to {address} for a list, and add {id} for one piece of work. What a key may do is fixed when it is made. To change it, make another key and revoke the old one.',
              {
                header: <code>Authorization: Bearer ens_…</code>,
                address: <code>/api/v1/key/organizations/{organizationId}/work-units</code>,
                id: <code>/&lt;id&gt;</code>,
              },
            )}
          </p>
          {keys.length === 0 && <p className="muted">{t('No API keys yet.')}</p>}
          <ul>
            {keys.map((key) => (
              <li key={key.id}>
                {t(
                  key.canWrite
                    ? '{key}: reads work, and makes work and comments, as {person}.'
                    : '{key}: only reads work, as {person}.',
                  { key: key.name, person: nameOf(key.membershipId) },
                )}{' '}
                {key.revokedAt
                  ? t.parts('Revoked {time}.', { time: formatDateTime(key.revokedAt, t.language) })
                  : key.personLeft
                    ? t(
                        'Does not work, because the person it reads as or the person who made it is no longer active here.',
                      )
                    : key.expiresAt
                      ? t.parts('Works until {time}.', {
                          time: formatDateTime(key.expiresAt, t.language),
                        })
                      : t('Works until revoked.')}
                {!key.revokedAt && (
                  <ConfirmForm
                    action={revokeApiKeyAction.bind(null, organizationId)}
                    fields={<input type="hidden" name="id" value={key.id} />}
                    summary={t('Revoke', undefined, 'access')}
                    summaryLabel={t('Revoke {name}', { name: key.name }, 'access')}
                    consequence={t('The key stops working at once, and cannot be turned back on.')}
                    confirmLabel={t('Revoke it')}
                  />
                )}
              </li>
            ))}
          </ul>
          <h3>{t('New API key')}</h3>
          <ClientWords t={t} areas={['api-access']}>
            <ApiKeyForm organizationId={organizationId} members={members} />
          </ClientWords>
        </section>
        <section className="card fields" aria-labelledby="hooks-heading">
          <h2 id="hooks-heading">{t('Webhooks')}</h2>
          <p className="muted">
            {t.parts(
              'Each delivery is signed in the {header} header with the signing secret. Ensemus sends only once your operator has turned outgoing webhooks on; until then deliveries wait.',
              { header: <code>X-Ensemus-Signature</code> },
            )}
          </p>
          {hooks.length === 0 && <p className="muted">{t('No webhooks yet.')}</p>}
          {hooks.map((hook) => (
            <div key={hook.id} className="form-section fields">
              <h3>{hook.name}</h3>
              <p className="muted">
                {hook.url}.{' '}
                {hook.status === 'active'
                  ? t('On.')
                  : t(
                      hook.needsNewSecret ? NEW_SECRET : (PAUSED[hook.stopCode ?? ''] ?? 'Paused.'),
                    )}
              </p>
              {hook.recent.length > 0 && (
                <ul>
                  {hook.recent.map((delivery, i) => (
                    <li key={i}>
                      {formatDateTime(delivery.createdAt, t.language)}: {deliveryWords(delivery, t)}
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
                  <SubmitButton className="secondary" working={t('Saving')}>
                    {hook.status === 'active' ? t('Pause') : t('Turn on')}
                  </SubmitButton>
                </form>
              )}
              <ConfirmForm
                action={removeWebhookAction.bind(null, organizationId)}
                fields={<input type="hidden" name="id" value={hook.id} />}
                summary={t('Remove')}
                summaryLabel={t('Remove {name}', { name: hook.name })}
                consequence={t('Nothing more is sent there, and its delivery log is deleted.')}
                confirmLabel={t('Remove it')}
              />
            </div>
          ))}
          <h3>{t('New webhook')}</h3>
          <ClientWords t={t} areas={['api-access']}>
            <WebhookForm
              organizationId={organizationId}
              events={EVENTS.map(({ value, label }) => ({ value, label: t(label) }))}
            />
          </ClientWords>
        </section>
      </div>
    </>
  );
}
