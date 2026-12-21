import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { randomUUID } from 'node:crypto';
import { listMyChat } from '@ensemus/application/ai-chat';
import {
  getRunReadiness,
  listRunnableAgents,
  workStartRefusal,
} from '@ensemus/application/ai-run-control';
import { getRunTimeline } from '@ensemus/application/ai-timeline';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { NoAssistantYet } from '@/components/assistant/no-assistant-yet';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';
import { isLiveStatus, runStatusWords, stopReason } from '../run/run-view';
import { sendMessageAction } from './actions';
import { getText, titled } from '@/server/language';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const generateMetadata = titled('Ask an assistant');

export default async function AssistantChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const t = await getText();
  const { organizationId, workUnitId } = await params;
  const { error, sent } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (!UUID.test(workUnitId)) notFound();
  const timeline = await orNotFound(getRunTimeline(database, context, workUnitId, {}));
  const { work, runs } = timeline;
  const turns = await orNotFound(listMyChat(database, context, work.id));

  const base = `/o/${organizationId}`;
  const runPage = `${base}/work/${work.id}/run`;
  const anyLive = runs.some((run) => isLiveStatus(run.view.status));
  const couldSend = can(context.role, 'agent.run') && timeline.canChangeWork;
  const maySend = couldSend && !anyLive && workStartRefusal(work) === null;
  const [readiness, agents] = await Promise.all([
    maySend ? getRunReadiness(database, context) : null,
    maySend ? listRunnableAgents(database, context) : [],
  ]);
  const lastAgent = turns.at(-1)?.assistantName;

  return (
    <>
      <BackLink href={runPage}>{t('Back to assistant activity')}</BackLink>
      <PageHead
        title={t('Ask an assistant')}
        description={t(
          'Say what you need on “{title}”. Each message starts a run, and the assistant reads your earlier messages here.',
          { title: work.title },
        )}
      />
      <ErrorNotice code={error} t={t} />
      {sent === '1' && (
        <p className="notice good" role="status">
          {t('Sent. The assistant is working on it.')}
        </p>
      )}
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="chat-heading">
            <h2 id="chat-heading">{t('Your messages')}</h2>
            <p className="muted">
              {t(
                'Owners and admins can also read what you send from now on. An assistant reads these messages only on runs you start on this work. Its answer is what it saves to the work’s files; what the model wrote along the way is deleted when the run ends.',
              )}
            </p>
            {turns.length === 0 ? (
              <Empty>{t('You have not said anything to an assistant on this work yet.')}</Empty>
            ) : (
              <ol className="list">
                {turns.map((turn) => {
                  const words = runStatusWords(turn.status);
                  return (
                    <li key={turn.runId} className="block">
                      <div className="row">
                        <span className="muted">
                          {t.parts('You, {when}', {
                            when: formatDateTime(turn.sentAt, t.language),
                          })}
                        </span>
                        <span className="muted">
                          {t.parts('to {assistantName}', { assistantName: turn.assistantName })}
                        </span>
                      </div>
                      <p className="pre-wrap">{turn.message}</p>
                      <div className="row">
                        <span className={`badge ${words.tone}`}>{t(words.label)}</span>
                        <Link href={`${runPage}?run=${turn.runId}`}>{t('What it did')}</Link>
                      </div>
                      {turn.stopCode && <p className="muted">{t(stopReason(turn.stopCode))}</p>}
                      {turn.files.length > 0 ? (
                        <ul className="list">
                          {turn.files.map((file) => (
                            <li key={file.id}>
                              <a href={`${base}/work/${work.id}/files/${file.id}`}>{file.name}</a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        !isLiveStatus(turn.status) && (
                          <p className="muted">{t('It saved no file for this message.')}</p>
                        )
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="send-heading">
            <h2 id="send-heading">{t('Say something')}</h2>
            {!couldSend ? (
              <p className="muted">
                {t(
                  'You can read your messages here, but you cannot start assistants on this work.',
                )}
              </p>
            ) : anyLive ? (
              <p className="muted">
                {t.parts(
                  'An assistant is still working on this work. You can send the next message once it has finished. {link}',
                  { link: <Link href={runPage}>{t('See what it is doing')}</Link> },
                )}
              </p>
            ) : !maySend ? (
              <p className="muted">
                {t('The work has to be in progress before an assistant can take another message.')}{' '}
                <Link href={`${base}/work/${work.id}`}>{t('Back to the work')}</Link>
              </p>
            ) : agents.length === 0 ? (
              <NoAssistantYet t={t} base={base} role={context.role} />
            ) : (
              <form className="fields" action={sendMessageAction}>
                {readiness && (
                  <NoAssistantYet t={t} base={base} role={context.role} readiness={readiness} />
                )}
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="workUnitId" value={work.id} />
                <input type="hidden" name="requestKey" value={randomUUID()} />
                <Label>
                  {t('Assistant')}
                  <NativeSelect
                    name="agentVersionId"
                    required
                    defaultValue={agents.find((agent) => agent.name === lastAgent)?.versionId}
                  >
                    {agents.map((agent) => (
                      <option key={agent.versionId} value={agent.versionId}>
                        {t.parts('{name} (version {versionNumber})', {
                          name: agent.name,
                          versionNumber: agent.versionNumber,
                        })}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <Label>
                  {t('Message')}
                  <Textarea name="message" required maxLength={4000} rows={5} />
                </Label>
                <p className="muted">
                  {t(
                    'It works with your access and no more, within the limits set when it was published. Anything it wants to send outside Ensemus needs someone’s approval first.',
                  )}
                </p>
                <div>
                  <SubmitButton working={t('Sending')}>{t('Send')}</SubmitButton>
                </div>
              </form>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
