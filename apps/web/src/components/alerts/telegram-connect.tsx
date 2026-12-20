'use client';

import { useActionState } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, ErrorNotice } from '@/components/ui';
import { startTelegramLinkAction, type TelegramLinkState } from '@/server/alert-actions';
import { useText } from '@/components/words';

/** Asks for a one-time link to the bot. Works without JavaScript: the page comes back with the link. */
export function TelegramConnect({ organizationId }: { organizationId: string }) {
  const t = useText('alerts');
  const [state, action] = useActionState<TelegramLinkState>(
    startTelegramLinkAction.bind(null, organizationId),
    {},
  );
  if (state.link)
    return (
      <div className="fields" role="status">
        <p>
          {t.parts(
            'Open the link in Telegram and press {strong}. It works once, for 15 minutes. This page shows the chat once it is connected.',
            { strong: <strong>Start</strong> },
          )}
        </p>
        <div>
          <ActionLink href={state.link} target="_blank">
            {t('Open Telegram')}
          </ActionLink>
        </div>
      </div>
    );
  return (
    <form action={action} className="fields">
      <ErrorNotice code={state.code} message={state.message} />
      <div>
        <SubmitButton working={t('Making a link')}>{t('Connect Telegram')}</SubmitButton>
      </div>
    </form>
  );
}
