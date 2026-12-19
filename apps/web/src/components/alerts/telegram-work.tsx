// Working from Telegram (ADR-052). A section of its own, below everything else on the alerts page.
import type { TelegramWorkView } from '@ensemus/application/telegram-work';
import { SubmitButton } from '@/components/submit-button';
import { setTelegramCommandsAction, setWorkInTelegramAction } from '@/server/telegram-work-actions';

export function TelegramWork({
  organizationId,
  view,
}: {
  organizationId: string;
  view: TelegramWorkView;
}) {
  return (
    <section className="card fields" aria-labelledby="telegram-work-heading">
      <h2 id="telegram-work-heading">Working from Telegram</h2>
      <p className="muted">
        With this on, you can send the bot commands from a chat you linked above: add work, see what
        waits for you, comment, and approve or reject simple steps. To do that, the bot sends work
        titles and step names to the chat, and Telegram keeps them. Steps that send something
        outside, use a connection, or concern confidential work are still decided in Ensemus.
      </p>
      {view.canManage && (
        <form action={setWorkInTelegramAction.bind(null, organizationId)} className="fields">
          <input type="hidden" name="on" value={view.workInTelegram ? 'no' : 'yes'} />
          <p>For the whole company: {view.workInTelegram ? 'allowed' : 'not allowed'}.</p>
          <div>
            <SubmitButton className="secondary" working="Saving">
              {view.workInTelegram ? 'Stop work in Telegram' : 'Allow work in Telegram'}
            </SubmitButton>
          </div>
        </form>
      )}
      {!view.workInTelegram && !view.canManage && (
        <p className="muted">Your company has not allowed work in Telegram.</p>
      )}
      {view.workInTelegram && view.chats.length === 0 && (
        <p className="muted">Link a Telegram chat above first.</p>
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
              {chat.commandsOn ? 'Takes your commands.' : 'Alerts only.'} A chat takes commands for
              one company at a time.
            </p>
            <div>
              <SubmitButton className="secondary" working="Saving">
                {chat.commandsOn ? 'Stop taking commands' : 'Take commands here'}
              </SubmitButton>
            </div>
          </form>
        ))}
      {view.workInTelegram && (
        <div className="form-section">
          <h3>Commands</h3>
          <ul>
            <li>
              <code>/new</code> and a title: new work for you
            </li>
            <li>
              <code>/list</code>: what waits for you, each with a code for a day
            </li>
            <li>
              <code>/reply</code>, a code and your text: a comment on that work
            </li>
            <li>
              <code>/approve</code> and a code, or <code>/reject</code>, a code and why
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}
