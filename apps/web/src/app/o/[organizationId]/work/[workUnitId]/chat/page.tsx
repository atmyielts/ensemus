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
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { messageFor } from '@/lib/messages';
import { orNotFound, requireTenant } from '@/server/tenant';
import { isLiveStatus, runStatusWords, stopReason } from '../run/run-view';
import { sendMessageAction } from './actions';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata: Metadata = { title: 'Ask an assistant | Ensemus' };

export default async function AssistantChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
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
      <BackLink href={runPage}>Back to assistant activity</BackLink>
      <PageHead
        title="Ask an assistant"
        description={`Say what you need on “${work.title}”. Each message starts a run, and the assistant reads your earlier messages here.`}
      />
      <ErrorNotice code={error} />
      {sent === '1' && (
        <p className="notice good" role="status">
          Sent. The assistant is working on it.
        </p>
      )}
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="chat-heading">
            <h2 id="chat-heading">Your messages</h2>
            <p className="muted">
              Only you see these. An assistant reads them only on runs you start on this work. Its
              answer is what it saves to the work’s files; what the model wrote along the way is
              deleted when the run ends.
            </p>
            {turns.length === 0 ? (
              <Empty>You have not said anything to an assistant on this work yet.</Empty>
            ) : (
              <ol className="list">
                {turns.map((turn) => {
                  const words = runStatusWords(turn.status);
                  return (
                    <li key={turn.runId} className="block">
                      <div className="row">
                        <span className="muted">You, {formatDateTime(turn.sentAt)}</span>
                        <span className="muted">to {turn.assistantName}</span>
                      </div>
                      <p className="pre-wrap">{turn.message}</p>
                      <div className="row">
                        <span className={`badge ${words.tone}`}>{words.label}</span>
                        <Link href={`${runPage}?run=${turn.runId}`}>What it did</Link>
                      </div>
                      {turn.stopCode && <p className="muted">{stopReason(turn.stopCode)}</p>}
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
                          <p className="muted">It saved no file for this message.</p>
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
            <h2 id="send-heading">Say something</h2>
            {!couldSend ? (
              <p className="muted">
                You can read your messages here, but you cannot start assistants on this work.
              </p>
            ) : anyLive ? (
              <p className="muted">
                An assistant is still working on this work. You can send the next message once it
                has finished. <Link href={runPage}>See what it is doing</Link>
              </p>
            ) : !maySend ? (
              <p className="muted">
                The work has to be in progress before an assistant can take another message.
              </p>
            ) : agents.length === 0 ? (
              <p className="muted">
                No assistant has been published yet. Someone who manages assistants has to publish
                one first.
              </p>
            ) : (
              <form className="fields" action={sendMessageAction}>
                {readiness && <p className="notice warn">{messageFor(readiness)}</p>}
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="workUnitId" value={work.id} />
                <input type="hidden" name="requestKey" value={randomUUID()} />
                <Label>
                  Assistant
                  <NativeSelect
                    name="agentVersionId"
                    required
                    defaultValue={agents.find((agent) => agent.name === lastAgent)?.versionId}
                  >
                    {agents.map((agent) => (
                      <option key={agent.versionId} value={agent.versionId}>
                        {agent.name} (version {agent.versionNumber})
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <Label>
                  Message
                  <Textarea name="message" required maxLength={4000} rows={5} />
                </Label>
                <p className="muted">
                  It works with your access and no more, within the limits set when it was
                  published. Anything it wants to send outside Ensemus needs someone’s approval
                  first.
                </p>
                <div>
                  <SubmitButton working="Sending">Send</SubmitButton>
                </div>
              </form>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
