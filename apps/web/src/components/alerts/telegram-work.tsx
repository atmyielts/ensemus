// Working from Telegram (ADR-052). A section of its own, below everything else on the alerts page.
import type { TelegramWorkView } from '@ensemus/application/telegram-work';
import { SubmitButton } from '@/components/submit-button';
import { setTelegramCommandsAction, setWorkInTelegramAction } from '@/server/telegram-work-actions';
import type { Text } from '@/lib/text';

export function TelegramWork({
  t,
  organizationId,
  view,
}: {
  t: Text;
  organizationId: string;
  view: TelegramWorkView;
}) {
  return (
    <section className="card fields" aria-labelledby="telegram-work-heading">
      <h2 id="telegram-work-heading">{t('Working from Telegram')}</h2>
      <p className="muted">
        {t(
          'With this on, you can send the bot commands from a chat you linked above: add work, see what waits for you, comment, and approve or reject simple steps. To do that, the bot sends work titles and step names to the chat, and Telegram keeps them. Steps that send something outside, use a connection, or concern confidential work are still decided in Ensemus.',
        )}
      </p>
      {view.canManage && (
        <form action={setWorkInTelegramAction.bind(null, organizationId)} className="fields">
          <input type="hidden" name="on" value={view.workInTelegram ? 'no' : 'yes'} />
          <p>
            {t.parts('For the whole company: {detail}.', {
              detail: view.workInTelegram ? t('allowed') : t('not allowed'),
            })}
          </p>
          <div>
            <SubmitButton className="secondary" working={t('Saving')}>
              {view.workInTelegram ? t('Stop work in Telegram') : t('Allow work in Telegram')}
            </SubmitButton>
          </div>
        </form>
      )}
      {!view.workInTelegram && !view.canManage && (
        <p className="muted">{t('Your company has not allowed work in Telegram.')}</p>
      )}
      {view.workInTelegram && view.chats.length === 0 && (
        <p className="muted">{t('Link a Telegram chat above first.')}</p>
      )}
      {view.workInTelegram &&
        view.chats.map((chat) => (
          <form
            key={chat.channelId}
            action={setTelegramCommandsAction.bind(null, organizationId)}
            className="form-section fields"
          >
            <input type="hidden" name="channelId" value={chat.channelId} />
            <input type="hidden" name="on" value={chat.commandsOn ? 'no' : 'yes'} />
            <h3>{chat.label}</h3>
            <p className="muted">
              {t.parts('{detail} A chat takes commands for one company at a time.', {
                detail: chat.commandsOn ? t('Takes your commands.') : t('Alerts only.'),
              })}
            </p>
            <div>
              <SubmitButton className="secondary" working={t('Saving')}>
                {chat.commandsOn ? t('Stop taking commands') : t('Take commands here')}
              </SubmitButton>
            </div>
          </form>
        ))}
      {view.workInTelegram && (
        <div className="form-section">
          <h3>{t('Commands')}</h3>
          <ul>
            <li>{t.parts('{code} and a title: new work for you', { code: <code>/new</code> })}</li>
            <li>
              {t.parts('{code}: what waits for you, each with a code for a day', {
                code: <code>/list</code>,
              })}
            </li>
            <li>
              {t.parts('{code}, a code and your text: a comment on that work', {
                code: <code>/reply</code>,
              })}
            </li>
            <li>
              {t.parts('{code} and a code, or {code2}, a code and why', {
                code: <code>/approve</code>,
                code2: <code>/reject</code>,
              })}
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}
