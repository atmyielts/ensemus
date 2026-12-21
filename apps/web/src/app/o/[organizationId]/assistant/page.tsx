import { AppError, getWorkDetail, idSchema } from '@ensemus/application';
import { getMyAssistant, listMyConversations } from '@ensemus/application/personal-assistant';
import { ASSISTANT_NAME_MAX, ASSISTANT_NOTES_MAX } from '@ensemus/domain/personal-assistant';
import Link from 'next/link';
import { AskForm } from '@/components/assistant/ask-form';
import { Chats } from '@/components/assistant/chats';
import { AssistantMark, AssistantSaid } from '@/components/assistant/said';
import { AssistantNotReady } from '@/components/assistant/unavailable';
import { RefreshOnNews } from '@/components/live-workspace';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { saveMyAssistantAction } from '@/server/my-assistant-actions';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('My assistant');

/** Ways to begin, for somebody who does not know what to ask. Each only fills the box, to be finished and sent. */
const STARTERS = [
  { key: 'reply', ...phrases({ label: 'Write a reply', words: 'Write a reply to this message:' }) },
  {
    key: 'shorten',
    ...phrases({ label: 'Make a text shorter', words: 'Say this in five short lines:' }),
  },
  {
    key: 'answer',
    ...phrases({
      label: 'Find an answer in our documents',
      words: 'What do our documents say about',
    }),
  },
  {
    key: 'meeting',
    ...phrases({
      label: 'Prepare for a meeting',
      words: 'Write the questions I should ask at a meeting about',
    }),
  },
];

export default async function MyAssistantPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; saved?: string; about?: string; ask?: string }>;
}) {
  const t = await getText();
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const { actor, context, database } = await requireTenant(organizationId);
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
  // Fixed words this page knows, never words from the address.
  const starter = STARTERS.find(({ key }) => key === query.ask);
  const [firstName] = actor.name.split(' ');
  return (
    <>
      <ErrorNotice code={query.error} t={t} />
      {query.saved && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      <RefreshOnNews />
      <Chats
        t={t}
        base={base}
        conversations={conversations}
        below={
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
                <small>
                  {t('For example: short answers, in Uzbek, signed with my first name.')}
                </small>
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
        }
      >
        <div className="grid min-h-[calc(100dvh-12rem)] content-center gap-6">
          <div className="grid justify-items-center gap-2 text-center">
            <AssistantMark className="size-12 [&_svg]:size-6" />
            <h1 className="m-0 text-base font-medium text-muted-foreground">
              {assistant.name ?? t('My assistant')}
            </h1>
            <p className="m-0 text-2xl font-semibold text-balance wrap-anywhere">
              {t('Hello, {name}. How can I help?', { name: firstName || actor.name })}
            </p>
          </div>
          {assistant.unavailable && (
            <AssistantSaid>
              <AssistantNotReady t={t} organizationId={organizationId} why={assistant.unavailable}>
                <p>{t('Until then, what you write here is saved as a task for you.')}</p>
              </AssistantNotReady>
            </AssistantSaid>
          )}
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
                : starter && { message: `${t(starter.words)} `, isPrivate: false }
            }
          />
          <ul
            className="m-0 flex list-none flex-wrap justify-center gap-2 p-0"
            aria-label={t('Ideas to start with')}
          >
            {STARTERS.map(({ key, label }) => (
              <li key={key}>
                <Button
                  asChild
                  variant="outline"
                  className="h-auto min-h-11 rounded-full px-4 whitespace-normal"
                >
                  <Link href={`${base}/assistant?ask=${key}`} scroll={false}>
                    {t(label)}
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
          <p className="m-0 text-center text-sm text-muted-foreground">
            {t('You check what it writes. Nothing is sent until someone approves it.')}
          </p>
          {conversations.length > 0 && (
            <p className="m-0 text-center min-[1100px]:hidden">
              <a href="#conversations">{t('Conversations')}</a>
            </p>
          )}
        </div>
      </Chats>
    </>
  );
}
