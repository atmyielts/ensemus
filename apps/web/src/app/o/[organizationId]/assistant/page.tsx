import { AppError, getWorkDetail, idSchema } from '@ensemus/application';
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
  searchParams: Promise<{ error?: string; saved?: string; about?: string }>;
}) {
  const t = await getText();
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const assistant = await getMyAssistant(database, context);
  const conversations = await listMyConversations(database, context, 100);
  // Work somebody came from to ask for help with. Read with their own access, and only its ID is in the address.
  const aboutId = idSchema.safeParse(query.about);
  const about = aboutId.success
    ? await getWorkDetail(database, context, aboutId.data).catch((failure: unknown) => {
        if (!(failure instanceof AppError)) throw failure;
        return null;
      })
    : null;
  return (
    <>
      <PageHead
        title={assistant.name ?? t('My assistant')}
        description={t(
          'Ask in your own words for an answer, a draft or a reply. You check it, and nothing is sent until someone approves it.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.saved && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      <RefreshOnNews />
      <div className="stack">
        <AskForm
          t={t}
          organizationId={organizationId}
          from="assistant"
          voice={assistant.voiceTyping}
          answers={!assistant.unavailable}
          about={
            about && about.work.classification !== 'restricted'
              ? {
                  message: [
                    t('Help me with this task: {title}', { title: about.work.title }),
                    about.work.objective,
                  ]
                    .filter(Boolean)
                    .join('\n\n')
                    .slice(0, 4000),
                  isPrivate: about.work.classification === 'confidential',
                }
              : undefined
          }
        />
        {assistant.unavailable && (
          <AssistantNotReady t={t} organizationId={organizationId} why={assistant.unavailable}>
            <p>{t('Until then, what you write here is saved as a task for you.')}</p>
          </AssistantNotReady>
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
        <details open={query.saved !== undefined}>
          <summary>{t('Make it yours')}</summary>
          <form className="fields gap-above" action={saveMyAssistantAction}>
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
