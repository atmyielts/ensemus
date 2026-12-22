import { AppError, readArtifact } from '@ensemus/application';
import type {
  ConversationTurn,
  ConversationView,
} from '@ensemus/application/assistant-conversations';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import Link from 'next/link';
import {
  isLiveStatus,
  runStatusWords,
  stopReason,
} from '@/app/o/[organizationId]/work/[workUnitId]/run/run-view';
import { formatDateTime } from '@/components/ui';
import type { Text } from '@/lib/text';
import { getStore } from '@/server/runtime';
import { DraftCard } from './draft-card';
import { AssistantSaid, AtWork, PersonSaid } from './said';
import { Written } from './written';

const ANSWERS_SHOWN = 6;
const ANSWER_BYTES = 40_000;
const PLAIN = new Set(['text/markdown', 'text/plain']);

/** The latest written answers, read for whoever is looking. One that cannot be read stays a link. */
async function readAnswers(
  database: AppDatabase,
  context: TenantContext,
  workUnitId: string,
  turns: readonly ConversationTurn[],
): Promise<ReadonlyMap<string, string>> {
  const files = turns
    .flatMap((turn) => turn.files)
    .filter((file) => PLAIN.has(file.mimeType.split(';')[0]!) && file.sizeBytes <= ANSWER_BYTES)
    .slice(-ANSWERS_SHOWN);
  const read = await Promise.all(
    files.map(async (file) => {
      try {
        const { body } = await readArtifact(database, getStore(), context, {
          workUnitId,
          artifactId: file.id,
        });
        return [file.id, Buffer.from(body).toString('utf8')] as const;
      } catch (error) {
        if (error instanceof AppError && error.code === 'NOT_FOUND') return null;
        throw error;
      }
    }),
  );
  return new Map(read.filter((each) => each !== null));
}

/**
 * A conversation, in the order it happened: what was said, the answer, what it was based on, and what it wants
 * to send or has sent. The same for the person and for an owner or admin looking at it, less the buttons.
 */
export async function Conversation({
  t,
  organizationId,
  database,
  context,
  view,
  assistantName,
}: {
  t: Text;
  organizationId: string;
  database: AppDatabase;
  context: TenantContext;
  view: ConversationView;
  assistantName: string;
}) {
  const base = `/o/${organizationId}`;
  const mine = view.person.membershipId === context.membershipId;
  const answers = await readAnswers(database, context, view.work.id, view.turns);
  return (
    <ol className="m-0 grid list-none gap-10 p-0">
      {view.turns.map((turn) => {
        const words = runStatusWords(turn.status);
        const live = isLiveStatus(turn.status);
        return (
          <li key={turn.agentRunId} className="grid gap-6">
            <PersonSaid
              who={t.parts('{name}, {when}', {
                name: <strong>{mine ? t('You') : view.person.name}</strong>,
                when: formatDateTime(turn.sentAt, t.language),
              })}
            >
              {turn.message}
            </PersonSaid>
            <AssistantSaid>
              <p className="visually-hidden">{assistantName}</p>
              {live ? (
                <AtWork words={t(words.label)} />
              ) : (
                turn.status !== 'completed' && (
                  <span className={`badge ${words.tone} justify-self-start`}>{t(words.label)}</span>
                )
              )}
              {turn.files.map((file) => {
                const answer = answers.get(file.id);
                const href = `${base}/work/${view.work.id}/files/${file.id}`;
                return answer === undefined ? (
                  <a key={file.id} href={href}>
                    {file.name}
                  </a>
                ) : (
                  <div key={file.id} className="grid gap-1">
                    <Written text={answer} />
                    <small>
                      <a href={href}>{file.name}</a>
                    </small>
                  </div>
                );
              })}
              {turn.actions
                // A draft that was changed has been replaced by the next one.
                .filter((action) => action.status !== 'cancelled')
                .map((action) => (
                  <DraftCard
                    key={action.externalActionId}
                    t={t}
                    organizationId={organizationId}
                    workUnitId={view.work.id}
                    action={action}
                    me={context.membershipId}
                    mine={mine}
                  />
                ))}
              {turn.sources.length > 0 && (
                <small className="text-muted-foreground">
                  {t('Given to it:')}{' '}
                  {turn.sources.map((source, index) => (
                    <span key={`${source.sourceId}-${source.title}`}>
                      {index > 0 && ', '}
                      <Link href={`${base}/knowledge/sources/${source.sourceId}`}>
                        {source.title}
                      </Link>
                    </span>
                  ))}
                </small>
              )}
              {turn.stopCode && <p className="muted">{t(stopReason(turn.stopCode))}</p>}
              {!live && !turn.stopCode && !turn.files.length && !turn.actions.length && (
                <p className="muted">{t('It saved no file for this message.')}</p>
              )}
              <small>
                <Link href={`${base}/work/${view.work.id}/run?run=${turn.agentRunId}`}>
                  {t('What it did')}
                </Link>
              </small>
            </AssistantSaid>
          </li>
        );
      })}
    </ol>
  );
}
