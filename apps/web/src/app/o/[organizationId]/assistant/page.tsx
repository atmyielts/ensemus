import { AppError, getWorkDetail, idSchema, listDirectory } from '@ensemus/application';
import { listTableNames } from '@ensemus/application/custom-objects';
import { getMyAssistant, listMyConversations } from '@ensemus/application/personal-assistant';
import { ASSISTANT_NAME_MAX, ASSISTANT_NOTES_MAX } from '@ensemus/domain/personal-assistant';
import { can } from '@ensemus/domain/policy';
import {
  CalendarDaysIcon,
  FileSearchIcon,
  ListCollapseIcon,
  MessageSquareReplyIcon,
} from 'lucide-react';
import Link from 'next/link';
import { AskForm } from '@/components/assistant/ask-form';
import { Chats } from '@/components/assistant/chats';
import { FirstSteps } from '@/components/assistant/first-steps';
import { AssistantSaid } from '@/components/assistant/said';
import { AssistantNotReady } from '@/components/assistant/unavailable';
import { RefreshOnNews } from '@/components/live-workspace';
import { SubmitButton } from '@/components/submit-button';
import { ErrorNotice } from '@/components/ui';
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
  {
    key: 'reply',
    icon: MessageSquareReplyIcon,
    ...phrases({ label: 'Write a reply', words: 'Write a reply to this message:' }),
  },
  {
    key: 'shorten',
    icon: ListCollapseIcon,
    ...phrases({ label: 'Make a text shorter', words: 'Say this in five short lines:' }),
  },
  {
    key: 'answer',
    icon: FileSearchIcon,
    ...phrases({
      label: 'Find an answer in our documents',
      words: 'What do our documents say about',
    }),
  },
  {
    key: 'meeting',
    icon: CalendarDaysIcon,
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
  const manager = can(context.role, 'agent.publish');
  const [conversations, tables, people] = await Promise.all([
    listMyConversations(database, context, 100),
    manager ? listTableNames(database, context, 1) : [],
    manager ? listDirectory(database, context) : [],
  ]);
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
            <summary>
              {assistant.name
                ? t('Make it yours: {name}', { name: assistant.name })
                : t('Make it yours')}
            </summary>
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
        <div className="grid min-h-[calc(100dvh-12rem)] min-w-0 grid-cols-[minmax(0,1fr)] content-center gap-6">
          <h1 className="m-0 text-2xl leading-tight font-medium text-balance wrap-anywhere md:text-[2rem]">
            {t('Hello, {name}. How can I help?', { name: firstName || actor.name })}
          </h1>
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
          {manager && (
            <FirstSteps
              t={t}
              base={base}
              answers={!assistant.unavailable}
              hasTable={tables.length > 0}
              hasPeople={people.length > 1}
            />
          )}
          <ul
            className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 md:grid-cols-4"
            aria-label={t('Ideas to start with')}
          >
            {STARTERS.map(({ key, label, icon: Icon }) => (
              <li key={key} className="min-w-0">
                <Link
                  href={`${base}/assistant?ask=${key}`}
                  scroll={false}
                  className="flex h-full min-w-0 items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-muted-foreground no-underline hover:bg-muted hover:text-foreground sm:flex-col sm:items-start"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="max-w-full min-w-0 wrap-break-word">{t(label)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="m-0 text-sm text-muted-foreground">
            {t('You check what it writes. Nothing is sent until someone approves it.')}{' '}
            {conversations.length > 0 && <a href="#conversations">{t('All conversations')}</a>}
          </p>
        </div>
      </Chats>
    </>
  );
}
