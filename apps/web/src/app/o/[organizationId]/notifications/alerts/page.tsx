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
import { messageFor } from '@/lib/messages';
import { getText, titled } from '@/server/language';
import { phrase, phrases, type Text } from '@/lib/text';
import { ClientWords } from '@/components/client-words';

export const generateMetadata = titled('Telegram and phone alerts');

const TOPIC_NAMES: Readonly<Record<NotificationTopic, string>> = phrases({
  approvals: 'Approvals and reviews',
  answers: 'Answers and mentions',
  billing: 'Billing',
  support: 'Support',
  activity: 'Other activity',
});

const STOPPED: Readonly<Record<string, string>> = phrases({
  BOT_BLOCKED: 'It stopped because the Ensemus bot was blocked in Telegram.',
  CHAT_NOT_FOUND: 'It stopped because Telegram could no longer find the chat.',
  SUBSCRIPTION_GONE: 'It stopped because this device no longer accepts alerts from Ensemus.',
  ENDPOINT_REFUSED: 'It stopped because the device named a service Ensemus does not send to.',
});

function describe(channel: AlertChannelView, t: Text): string {
  if (channel.status === 'active')
    return channel.kind === 'telegram' ? t('Telegram chat') : t('Device with alerts on');
  if (channel.status === 'pending')
    return channel.linkExpiresAt && channel.linkExpiresAt > new Date()
      ? t('Waiting for you to press Start in Telegram')
      : t('The link ran out before it was used');
  return channel.revokeCode
    ? t(STOPPED[channel.revokeCode] ?? phrase('It stopped.'))
    : t('Removed');
}

export default async function AlertsPage({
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
  const channels = await orNotFound(listMyAlertChannels(database, context));
  const telegramWork = await getTelegramWork(database, context);
  const { telegramBot, pushPublicKey } = getRuntime().config.alerts;
  const live = channels.filter((channel) => channel.status !== 'revoked');
  const stopped = channels.filter((channel) => channel.status === 'revoked' && channel.revokeCode);
  return (
    <>
      <BackLink href={`/o/${organizationId}/notifications`}>{t('Email notifications')}</BackLink>
      <PageHead
        title={t('Telegram and phone alerts')}
        description={t(
          'A short alert when something needs you, sent as it happens. It says only what kind of thing is waiting and links to your inbox. Nothing about the work itself is sent.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      {query.notice === 'removed' && (
        <p className="notice good" role="status">
          {t('Removed. Nothing more is sent there.')}
        </p>
      )}
      {!telegramBot && !pushPublicKey && (
        <p className="notice" role="status">
          {t('Alerts aren’t set up here yet, so everything comes to your inbox and by email.')}
        </p>
      )}
      <div className="stack">
        {live.length > 0 && (
          <section className="card fields" aria-labelledby="alert-channels-heading">
            <h2 id="alert-channels-heading">{t('Where you get alerts')}</h2>
            <p className="muted">
              {t(
                'Alerts come for the topics you get by email as they happen, and only those ticked here. A few about your company’s access always come.',
              )}
            </p>
            {live.map((channel) => (
              <div key={channel.id} className="form-section fields">
                <h3>{channel.label}</h3>
                <p className="muted">
                  {describe(channel, t)}
                  {channel.activatedAt && (
                    <>
                      {' '}
                      {t.parts('since {when}', {
                        when: formatDateTime(channel.activatedAt, t.language),
                      })}
                    </>
                  )}
                </p>
                {channel.status === 'active' && (
                  <form action={changeAlertChannelAction.bind(null, organizationId)}>
                    <input type="hidden" name="id" value={channel.id} />
                    <fieldset className="group">
                      <legend>{t('Alert me about')}</legend>
                      <div className="choice-list">
                        {NOTIFICATION_TOPICS.map((topic) => (
                          <Label key={topic} className="choice">
                            <input
                              type="checkbox"
                              name="topics"
                              value={topic}
                              defaultChecked={channel.topics.includes(topic)}
                            />
                            <strong>{t(TOPIC_NAMES[topic])}</strong>
                          </Label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="gap-above-small">
                      <SubmitButton className="secondary" working={t('Saving')}>
                        {t('Save topics')}
                      </SubmitButton>
                    </div>
                  </form>
                )}
                <ConfirmForm
                  action={removeAlertChannelAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="id" value={channel.id} />}
                  summary={t('Remove')}
                  summaryLabel={t('Remove {label}', { label: channel.label })}
                  consequence={t(
                    'Nothing more is sent there. To get alerts there again, connect it again.',
                  )}
                  confirmLabel={t('Remove it')}
                />
              </div>
            ))}
          </section>
        )}
        {telegramBot && (
          <section className="card fields" aria-labelledby="telegram-heading">
            <h2 id="telegram-heading">{t('Telegram')}</h2>
            <p className="muted">
              {t.parts(
                'Alerts come from the bot @{telegramBot}. Telegram keeps what it is sent, which is why an alert never says more than what kind of thing is waiting.',
                { telegramBot },
              )}
            </p>
            <ClientWords t={t} areas={['alerts']}>
              <TelegramConnect organizationId={organizationId} />
            </ClientWords>
          </section>
        )}
        {pushPublicKey && (
          <section className="card fields" aria-labelledby="phone-heading">
            <h2 id="phone-heading">{t('This phone or computer')}</h2>
            <p className="muted">
              {t(
                'Your browser shows the alert, even when Ensemus isn’t open. Turn it on separately on each device you use.',
              )}
            </p>
            <ClientWords t={t} areas={['alerts']}>
              <PhoneAlerts
                organizationId={organizationId}
                publicKey={pushPublicKey}
                {...(t.language !== 'en' && { failed: t(messageFor('INVALID_INPUT')) })}
              />
            </ClientWords>
          </section>
        )}
        {stopped.length > 0 && (
          <section className="card fields" aria-labelledby="stopped-heading">
            <h2 id="stopped-heading">{t('Stopped')}</h2>
            <ul>
              {stopped.slice(0, 10).map((channel) => (
                <li key={channel.id}>
                  {channel.label}: {describe(channel, t)}
                </li>
              ))}
            </ul>
          </section>
        )}
        {telegramBot && <TelegramWork t={t} organizationId={organizationId} view={telegramWork} />}
      </div>
    </>
  );
}
