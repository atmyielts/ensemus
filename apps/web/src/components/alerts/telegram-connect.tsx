'use client';

import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, ErrorNotice } from '@/components/ui';
import { startTelegramLinkAction, type TelegramLinkState } from '@/server/alert-actions';

/** Asks for a one-time link to the bot. Works without JavaScript: the page comes back with the link. */
export function TelegramConnect({ organizationId }: { organizationId: string }) {
  const [state, action] = useActionState<TelegramLinkState>(
    startTelegramLinkAction.bind(null, organizationId),
    {},
  );
  if (state.link)
    return (
      <div className="fields" role="status">
        <p>
          Open the link in Telegram and press <strong>Start</strong>. It works once, for 15 minutes.
          This page shows the chat once it is connected.
        </p>
        <div>
          <ActionLink href={state.link} target="_blank">
            Open Telegram
          </ActionLink>
        </div>
      </div>
    );
  return (
    <form action={action} className="fields">
      <ErrorNotice code={state.code} />
      <div>
        <SubmitButton working="Making a link">Connect Telegram</SubmitButton>
      </div>
    </form>
  );
}
