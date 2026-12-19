import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getWorkDetail } from '@ensemus/application';
import { listMyChat } from '@ensemus/application/ai-chat';
import { previewDescribedDraft, type DescribedGraph } from '@ensemus/application/described-process';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ResourceRefresh } from '@/components/resource-refresh';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { WORKFLOW_ISSUES, WORKFLOW_KIND_NAMES } from '@/lib/process-studio-present';
import { getStore } from '@/server/runtime';
import { requireStudio, studioRead } from '@/server/studio-pages';
import {
  isLiveStatus,
  runStatusWords,
  stopReason,
} from '../../../../work/[workUnitId]/run/run-view';
import { useDescribedDraftAction } from '../actions';

export const metadata = { title: 'Workflow from your description | Ensemus' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Files an answer could hold; a run saves few, and each one is read in full to check it. */
const FILES_CHECKED = 5;

const UNREADABLE: Record<Exclude<DescribedGraph, { ok: true }>['reason'], string> = {
  NOT_JSON: 'This file does not hold a workflow.',
  NOT_A_WORKFLOW:
    'This file uses steps or settings the Studio does not accept, so it cannot be used. Try asking again with more detail.',
  TOO_LARGE: 'This file is too large to be a workflow.',
};

const nameFrom = (objective: string | null) =>
  (objective ?? '').split('\n')[0]!.trim().slice(0, 120) || 'Described workflow';

export default async function DescribedWorkflowPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { organizationId, workUnitId } = await params;
  const { error } = await searchParams;
  if (!UUID.test(workUnitId)) notFound();
  const { database, context } = await requireStudio(organizationId);
  const { work } = await studioRead(getWorkDetail(database, context, workUnitId));
  const turns = await studioRead(listMyChat(database, context, work.id));
  const latest = turns.at(-1);
  const live = latest ? isLiveStatus(latest.status) : false;
  const files = live || !latest ? [] : latest.files.slice(0, FILES_CHECKED);
  const previews = await Promise.all(
    files.map(async (file) => ({
      file,
      read: await studioRead(
        previewDescribedDraft(database, getStore(), context, {
          workUnitId: work.id,
          artifactId: file.id,
        }),
      ),
    })),
  );
  const base = `/o/${organizationId}`;
  const workflows = `${base}/studio/workflows`;
  const words = latest ? runStatusWords(latest.status) : null;

  return (
    <>
      <BackLink href={`${workflows}/describe`}>Describe a workflow</BackLink>
      <PageHead
        title="Workflow from your description"
        description="When the assistant has saved its draft, check the steps here and choose whether to make it a workflow draft."
      />
      <ErrorNotice code={error} />
      <ResourceRefresh active={live} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="asked-heading">
            <h2 id="asked-heading">What you asked for</h2>
            <p className="pre-wrap">{work.objective}</p>
            {latest && words ? (
              <div className="row">
                <span className={`badge ${words.tone}`}>{words.label}</span>
                <span className="muted">{latest.assistantName}</span>
                <Link href={`${base}/work/${work.id}/run?run=${latest.runId}`}>What it did</Link>
              </div>
            ) : (
              <p className="muted">
                The assistant did not start. You can ask again from{' '}
                <Link href={`${base}/work/${work.id}/chat`}>the work’s messages</Link>.
              </p>
            )}
            {latest?.stopCode && <p className="muted">{stopReason(latest.stopCode)}</p>}
          </section>
        </Card>

        {live ? (
          <p className="muted" role="status">
            The assistant is still working. This page updates when it has finished.
          </p>
        ) : latest && previews.length === 0 ? (
          <Empty title="No draft was saved">
            The assistant finished without saving a file. You can{' '}
            <Link href={`${base}/work/${work.id}/chat`}>tell it more</Link> or{' '}
            <Link href={`${workflows}/describe`}>ask again</Link>.
          </Empty>
        ) : (
          previews.map(({ file, read }) => (
            <Card asChild key={file.id}>
              <section className="card" aria-label={`Draft file ${file.name}`}>
                <h2>{file.name}</h2>
                {!read.ok ? (
                  <p className="muted">{UNREADABLE[read.reason]}</p>
                ) : (
                  <>
                    <ol className="list" aria-label="Steps in this draft">
                      {read.graph.nodes.map((node) => (
                        <li key={node.id}>
                          <span>
                            {node.label}
                            <br />
                            <small className="muted">{WORKFLOW_KIND_NAMES[node.kind]}</small>
                          </span>
                        </li>
                      ))}
                    </ol>
                    {read.issues.length > 0 && (
                      <div className="notice warn">
                        <p>The Studio will ask you to fix these before it can be rehearsed:</p>
                        <ul>
                          {read.issues.map((issue, index) => (
                            <li key={`${issue.code}-${issue.nodeId ?? index}`}>
                              {WORKFLOW_ISSUES[issue.code]}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <form className="fields" action={useDescribedDraftAction}>
                      <input type="hidden" name="organizationId" value={organizationId} />
                      <input type="hidden" name="workUnitId" value={work.id} />
                      <input type="hidden" name="artifactId" value={file.id} />
                      <Label>
                        Workflow name
                        <Input
                          name="name"
                          required
                          maxLength={120}
                          defaultValue={nameFrom(work.objective)}
                        />
                      </Label>
                      <p className="muted">
                        This makes a workflow draft visible inside the company. You can change every
                        step, and it is reviewed and published like any other.
                      </p>
                      <div>
                        <SubmitButton working="Making the draft">Use this draft</SubmitButton>
                      </div>
                    </form>
                  </>
                )}
              </section>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
