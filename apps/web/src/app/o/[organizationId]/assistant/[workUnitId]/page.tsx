import { getWorkDetail } from '@ensemus/application';
import { getMyConversation } from '@ensemus/application/assistant-conversations';
import { getMyAssistant, listMyConversations } from '@ensemus/application/personal-assistant';
import { ReplyForm } from '@/components/assistant/ask-form';
import { Chats } from '@/components/assistant/chats';
import { Conversation } from '@/components/assistant/conversation';
import { KeepLatest } from '@/components/assistant/keep-latest';
import { AssistantNotReady } from '@/components/assistant/unavailable';
import { LiveStatus } from '@/components/live-status';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, BackLink, ErrorNotice, PageHead } from '@/components/ui';
import { getText, titled } from '@/server/language';
import { finishConversationAction } from '@/server/my-assistant-actions';
import { orNotFound, requireTenant } from '@/server/tenant';
import { isLiveStatus } from '../../work/[workUnitId]/run/run-view';

export const generateMetadata = titled('Conversation');

export default async function ConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const [{ organizationId, workUnitId }, { error }] = await Promise.all([params, searchParams]);
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const view = await orNotFound(getMyConversation(database, context, workUnitId));
  const assistant = await getMyAssistant(database, context);
  const conversations = await listMyConversations(database, context, 100);
  const work = await orNotFound(getWorkDetail(database, context, view.work.id));
  const live = view.turns.some((turn) => isLiveStatus(turn.status));
  const ended = view.work.status === 'cancelled';
  return (
    <>
      <LiveStatus
        url={`/api/v1/organizations/${organizationId}/work-units/${view.work.id}/events?include=evidence`}
        version={work.work.version}
        evidence={work.evidenceStamp}
      />
      <Chats t={t} base={base} conversations={conversations} current={view.work.id}>
        <div className="grid min-h-[calc(100dvh-12rem)] grid-rows-[auto_1fr_auto]">
          <div>
            <BackLink href={`${base}/assistant`}>{assistant.name ?? t('My assistant')}</BackLink>
            <PageHead
              title={view.work.title}
              actions={
                <>
                  <ActionLink href={`${base}/work/${view.work.id}`} variant="quiet">
                    {t('Open the work')}
                  </ActionLink>
                  {!live && view.work.status === 'verifying' && (
                    <form action={finishConversationAction}>
                      <input type="hidden" name="organizationId" value={organizationId} />
                      <input type="hidden" name="workUnitId" value={view.work.id} />
                      <SubmitButton className="secondary">{t('Mark as done')}</SubmitButton>
                    </form>
                  )}
                </>
              }
            />
            <ErrorNotice code={error} t={t} />
          </div>
          <div className="py-6">
            <Conversation
              t={t}
              organizationId={organizationId}
              database={database}
              context={context}
              view={view}
              assistantName={assistant.name ?? t('My assistant')}
            />
          </div>
          <div className="sticky bottom-0 bg-card pt-2 pb-3 max-[767px]:-bottom-4">
            {ended ? (
              <p className="muted">{t('This conversation has ended.')}</p>
            ) : live ? (
              <p className="m-0 text-center text-muted-foreground">
                {t('You can write again when it has answered.')}
              </p>
            ) : assistant.unavailable ? (
              <AssistantNotReady
                t={t}
                organizationId={organizationId}
                why={assistant.unavailable}
              />
            ) : (
              <ReplyForm
                t={t}
                organizationId={organizationId}
                workUnitId={view.work.id}
                voice={assistant.voiceTyping}
              />
            )}
          </div>
        </div>
        <KeepLatest stamp={`${view.turns.length} ${work.work.version} ${work.evidenceStamp}`} />
      </Chats>
    </>
  );
}
