import { getMyAssistant, listMyConversations } from '@ensemus/application/personal-assistant';
import { ASSISTANT_NAME_MAX, ASSISTANT_NOTES_MAX } from '@ensemus/domain/personal-assistant';
import { AskForm } from '@/components/assistant/ask-form';
import { ConversationRows } from '@/components/assistant/conversation-rows';
import { AssistantNotReady } from '@/components/assistant/unavailable';
import { RefreshOnNews } from '@/components/live-workspace';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice, PageHead } from '@/components/ui';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getText, titled } from '@/server/language';
import { saveMyAssistantAction } from '@/server/my-assistant-actions';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('My assistant');

export default async function MyAssistantPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const t = await getText();
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const assistant = await getMyAssistant(database, context);
  const conversations = await listMyConversations(database, context, 100);
  return (
    <>
      <PageHead title={assistant.name ?? t('My assistant')} />
      <ErrorNotice code={query.error} t={t} />
      {query.saved && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      <RefreshOnNews />
      <div className="stack">
        {assistant.unavailable ? (
          <AssistantNotReady t={t} base={base} role={context.role} why={assistant.unavailable} />
        ) : (
          <AskForm
            t={t}
            organizationId={organizationId}
            from="assistant"
            voice={assistant.voiceTyping}
          />
        )}
        {conversations.length > 0 && (
          <section aria-labelledby="conversations-heading">
            <h2 id="conversations-heading">{t('Conversations')}</h2>
            <ConversationRows
              t={t}
              href={(workUnitId) => `${base}/assistant/${workUnitId}`}
              conversations={conversations}
            />
          </section>
        )}
        <details className="confirm" open={query.saved !== undefined}>
          <summary>{t('Make it yours')}</summary>
          <form className="fields" action={saveMyAssistantAction}>
            <input type="hidden" name="organizationId" value={organizationId} />
            <Label>
              {t('What you call it')}
              <Input
                name="name"
                maxLength={ASSISTANT_NAME_MAX}
                defaultValue={assistant.name ?? ''}
              />
            </Label>
            <Label>
              {t('How you like it to work')}
              <small>{t('For example: short answers, in Uzbek, signed with my first name.')}</small>
              <Textarea
                name="notes"
                maxLength={ASSISTANT_NOTES_MAX}
                rows={4}
                defaultValue={assistant.notes ?? ''}
              />
            </Label>
            <div>
              <SubmitButton working={t('Saving')}>{t('Save')}</SubmitButton>
            </div>
          </form>
        </details>
      </div>
    </>
  );
}
