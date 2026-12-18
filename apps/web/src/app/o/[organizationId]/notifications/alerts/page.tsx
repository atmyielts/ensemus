import { listMyAlertChannels, type AlertChannelView } from '@ensemus/application/alert-channels';
import { getTelegramWork } from '@ensemus/application/telegram-work';
import { NOTIFICATION_TOPICS, type NotificationTopic } from '@ensemus/domain/mail';
import { PhoneAlerts } from '@/components/alerts/phone-alerts';
import { TelegramConnect } from '@/components/alerts/telegram-connect';
import { TelegramWork } from '@/components/alerts/telegram-work';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { changeAlertChannelAction, removeAlertChannelAction } from '@/server/alert-actions';
import { getRuntime } from '@/server/runtime';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Telegram and phone alerts | Ensemus' };

const TOPIC_NAMES: Readonly<Record<NotificationTopic, string>> = {
  approvals: 'Approvals and reviews',
  answers: 'Answers and mentions',
  billing: 'Billing',
  support: 'Support',
  activity: 'Other activity',
};

const STOPPED: Readonly<Record<string, string>> = {
  BOT_BLOCKED: 'It stopped because the Ensemus bot was blocked in Telegram.',
  CHAT_NOT_FOUND: 'It stopped because Telegram could no longer find the chat.',
  SUBSCRIPTION_GONE: 'It stopped because this device no longer accepts alerts from Ensemus.',
  ENDPOINT_REFUSED: 'It stopped because the device named a service Ensemus does not send to.',
};

function describe(channel: AlertChannelView): string {
  if (channel.status === 'active')
    return channel.kind === 'telegram' ? 'Telegram chat' : 'Device with alerts on';
  if (channel.status === 'pending')
    return channel.linkExpiresAt && channel.linkExpiresAt > new Date()
      ? 'Waiting for you to press Start in Telegram'
      : 'The link ran out before it was used';
  return channel.revokeCode ? (STOPPED[channel.revokeCode] ?? 'It stopped.') : 'Removed';
}

export default async function AlertsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const channels = await orNotFound(listMyAlertChannels(database, context));
  const telegramWork = await getTelegramWork(database, context);
  const { telegramBot, pushPublicKey } = getRuntime().config.alerts;
  const live = channels.filter((channel) => channel.status !== 'revoked');
  const stopped = channels.filter((channel) => channel.status === 'revoked' && channel.revokeCode);
  return (
    <>
      <BackLink href={`/o/${organizationId}/notifications`}>Email notifications</BackLink>
      <PageHead
        title="Telegram and phone alerts"
        description="A short alert when something needs you, sent as it happens. It says only what kind of thing is waiting and links to your inbox. Nothing about the work itself is sent."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          Saved.
        </p>
      )}
      {query.notice === 'removed' && (
        <p className="notice good" role="status">
          Removed. Nothing more is sent there.
        </p>
      )}
      {!telegramBot && !pushPublicKey && (
        <p className="notice" role="status">
          Alerts aren’t set up here yet, so everything comes to your inbox and by email.
        </p>
      )}
      <div className="stack">
        {live.length > 0 && (
          <section className="card fields" aria-labelledby="alert-channels-heading">
            <h2 id="alert-channels-heading">Where you get alerts</h2>
            <p className="muted">
              Alerts come for the topics you get by email as they happen, and only those ticked
              here. A few about your company’s access always come.
            </p>
            {live.map((channel) => (
              <div key={channel.id} className="form-section fields">
                <h3>{channel.label}</h3>
                <p className="muted">
                  {describe(channel)}
                  {channel.activatedAt && <> since {formatDateTime(channel.activatedAt)}</>}
                </p>
                {channel.status === 'active' && (
                  <form action={changeAlertChannelAction.bind(null, organizationId)}>
                    <input type="hidden" name="id" value={channel.id} />
                    <fieldset className="group">
                      <legend>Alert me about</legend>
                      <div className="choice-list">
                        {NOTIFICATION_TOPICS.map((topic) => (
                          <Label key={topic} className="choice">
                            <input
                              type="checkbox"
                              name="topics"
                              value={topic}
                              defaultChecked={channel.topics.includes(topic)}
                            />
                            <strong>{TOPIC_NAMES[topic]}</strong>
                          </Label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="gap-above-small">
                      <SubmitButton className="secondary" working="Saving">
                        Save topics
                      </SubmitButton>
                    </div>
                  </form>
                )}
                <ConfirmForm
                  action={removeAlertChannelAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="id" value={channel.id} />}
                  summary="Remove"
                  summaryLabel={`Remove ${channel.label}`}
                  consequence="Nothing more is sent there. To get alerts there again, connect it again."
                  confirmLabel="Remove it"
                />
              </div>
            ))}
          </section>
        )}
        {telegramBot && (
          <section className="card fields" aria-labelledby="telegram-heading">
            <h2 id="telegram-heading">Telegram</h2>
            <p className="muted">
              Alerts come from the bot @{telegramBot}. Telegram keeps what it is sent, which is why
              an alert never says more than what kind of thing is waiting.
            </p>
            <TelegramConnect organizationId={organizationId} />
          </section>
        )}
        {pushPublicKey && (
          <section className="card fields" aria-labelledby="phone-heading">
            <h2 id="phone-heading">This phone or computer</h2>
            <p className="muted">
              Your browser shows the alert, even when Ensemus isn’t open. Turn it on separately on
              each device you use.
            </p>
            <PhoneAlerts organizationId={organizationId} publicKey={pushPublicKey} />
          </section>
        )}
        {stopped.length > 0 && (
          <section className="card fields" aria-labelledby="stopped-heading">
            <h2 id="stopped-heading">Stopped</h2>
            <ul>
              {stopped.slice(0, 10).map((channel) => (
                <li key={channel.id}>
                  {channel.label}: {describe(channel)}
                </li>
              ))}
            </ul>
          </section>
        )}
        {telegramBot && <TelegramWork organizationId={organizationId} view={telegramWork} />}
      </div>
    </>
  );
}
