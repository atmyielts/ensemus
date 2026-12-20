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
import {
  WORKFLOW_ISSUES,
  WORKFLOW_KIND_NAMES,
  workflowPointName,
} from '@/lib/process-studio-present';
import { phrases, type Text } from '@/lib/text';
import { getStore } from '@/server/runtime';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
import {
  isLiveStatus,
  runStatusWords,
  stopReason,
} from '../../../../work/[workUnitId]/run/run-view';
import { useDescribedDraftAction } from '../actions';

export const generateMetadata = titled('Workflow from your description');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Files an answer could hold; a run saves few, and each one is read in full to check it. */
const FILES_CHECKED = 5;

const UNREADABLE: Record<Exclude<DescribedGraph, { ok: true }>['reason'], string> = phrases({
  NOT_JSON: 'This file does not hold a workflow.',
  NOT_A_WORKFLOW:
    'This file uses steps or settings the Studio does not accept, so it cannot be used. Try asking again with more detail.',
  TOO_LARGE: 'This file is too large to be a workflow.',
});

const nameFrom = (objective: string | null, t: Text) =>
  (objective ?? '').split('\n')[0]!.trim().slice(0, 120) || t('Described workflow');

export default async function DescribedWorkflowPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; workUnitId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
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
      <BackLink href={`${workflows}/describe`}>{t('Describe a workflow')}</BackLink>
      <PageHead
        title={t('Workflow from your description')}
        description={t(
          'When the assistant has saved its draft, check the steps here and choose whether to make it a workflow draft.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <ResourceRefresh active={live} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="asked-heading">
            <h2 id="asked-heading">{t('What you asked for')}</h2>
            <p className="pre-wrap">{work.objective}</p>
            {latest && words ? (
              <div className="row">
                <span className={`badge ${words.tone}`}>{t(words.label)}</span>
                <span className="muted">{latest.assistantName}</span>
                <Link href={`${base}/work/${work.id}/run?run=${latest.runId}`}>
                  {t('What it did')}
                </Link>
              </div>
            ) : (
              <p className="muted">
                {t.parts('The assistant did not start. You can ask again from {link}.', {
                  link: (
                    <Link href={`${base}/work/${work.id}/chat`}>{t('the work’s messages')}</Link>
                  ),
                })}
              </p>
            )}
            {latest?.stopCode && <p className="muted">{t(stopReason(latest.stopCode))}</p>}
          </section>
        </Card>

        {live ? (
          <p className="muted" role="status">
            {t('The assistant is still working. This page updates when it has finished.')}
          </p>
        ) : latest && previews.length === 0 ? (
          <Empty title={t('No draft was saved')}>
            {t.parts('The assistant finished without saving a file. You can {more} or {again}.', {
              more: <Link href={`${base}/work/${work.id}/chat`}>{t('tell it more')}</Link>,
              again: <Link href={`${workflows}/describe`}>{t('ask again')}</Link>,
            })}
          </Empty>
        ) : (
          previews.map(({ file, read }) => (
            <Card asChild key={file.id}>
              <section className="card" aria-label={t('Draft file {name}', { name: file.name })}>
                <h2>{file.name}</h2>
                {!read.ok ? (
                  <p className="muted">{t(UNREADABLE[read.reason])}</p>
                ) : (
                  <>
                    <ol className="list" aria-label={t('Steps in this draft')}>
                      {read.graph.nodes.map((node) => (
                        <li key={node.id}>
                          <span>
                            {workflowPointName(node, t)}
                            <br />
                            <small className="muted">{t(WORKFLOW_KIND_NAMES[node.kind])}</small>
                          </span>
                        </li>
                      ))}
                    </ol>
                    {read.issues.length > 0 && (
                      <div className="notice warn">
                        <p>
                          {t('The Studio will ask you to fix these before it can be rehearsed:')}
                        </p>
                        <ul>
                          {read.issues.map((issue, index) => (
                            <li key={`${issue.code}-${issue.nodeId ?? index}`}>
                              {t(WORKFLOW_ISSUES[issue.code])}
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
                        {t('Workflow name')}
                        <Input
                          name="name"
                          required
                          maxLength={120}
                          defaultValue={nameFrom(work.objective, t)}
                        />
                      </Label>
                      <p className="muted">
                        {t(
                          'This makes a workflow draft visible inside the company. You can change every step, and it is reviewed and published like any other.',
                        )}
                      </p>
                      <div>
                        <SubmitButton working={t('Making the draft')}>
                          {t('Use this draft')}
                        </SubmitButton>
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
