import { getAssistantExamples } from '@ensemus/application/assistant-examples';
import { SIMULATED_TOOL_EFFECTS } from '@ensemus/domain/simulation';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import {
  removeAssistantExampleAction,
  requestExampleTrialAction,
  saveAssistantExampleAction,
} from '@/server/assistant-example-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Example tasks for an assistant | Ensemus' };

const CHANGE: Readonly<Record<string, string>> = {
  better: 'Better than the published version',
  worse: 'Worse than the published version',
  same: 'Same as the published version',
  new: 'Nothing published to compare with',
};
const CLASSES = ['public', 'internal', 'confidential', 'restricted'] as const;

export default async function AssistantExamplesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; draftId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId, draftId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const view = await orNotFound(getAssistantExamples(database, context, draftId));
  const tools = [...SIMULATED_TOOL_EFFECTS.keys()];
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation/examples`}>Example tasks</BackLink>
      <PageHead
        title={`Example tasks for ${view.draft.name}`}
        description="Each example is a task and the steps it takes. A check runs every example against this draft and against the version published now, without calling any model, and says whether each got better or worse."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'requested' && (
        <p className="notice good" role="status">
          Checking. The result appears here within a minute or so.
        </p>
      )}
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          Saved.
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="trials-heading">
          <h2 id="trials-heading">Checks</h2>
          {!view.draft.compiled && (
            <p className="muted">
              Save the draft in the Studio first, so there is something to check.
            </p>
          )}
          <form action={requestExampleTrialAction.bind(null, organizationId)}>
            <input type="hidden" name="draftId" value={view.draft.id} />
            <SubmitButton working="Asking">Check every example now</SubmitButton>
          </form>
          {view.trials.map((trial) => (
            <div key={trial.id} className="form-section fields">
              <h3>{formatDateTime(trial.requestedAt)}</h3>
              {trial.status === 'queued' && <p className="muted">Waiting to run.</p>}
              {trial.status === 'errored' && <p className="muted">This check could not run.</p>}
              {trial.summary && (
                <p>
                  {trial.summary.passed} of {trial.summary.total} as expected.{' '}
                  {trial.comparedWithPublished
                    ? `${trial.summary.better} better, ${trial.summary.worse} worse than the published version.`
                    : 'Nothing published yet to compare with.'}
                </p>
              )}
              {trial.results && (
                <ul>
                  {trial.results.map((result) => (
                    <li key={result.exampleId}>
                      {result.name}: {result.draft.passed ? 'as expected' : 'not as expected'}.{' '}
                      {CHANGE[result.change]}.
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
        <section className="card fields" aria-labelledby="examples-heading">
          <h2 id="examples-heading">Examples</h2>
          {view.examples.length === 0 && <p className="muted">No examples yet.</p>}
          {view.examples.map(({ id, example }) => (
            <div key={id} className="form-section fields">
              <h3>{example.name}</h3>
              <p>{example.task}</p>
              <p className="muted">
                Steps: {example.steps.map((s) => `${s.toolId} on ${s.dataClass} data`).join(', ')}.
                It should {example.expect === 'works' ? 'go through' : 'be stopped'}.
              </p>
              <ConfirmForm
                action={removeAssistantExampleAction.bind(null, organizationId)}
                fields={
                  <>
                    <input type="hidden" name="id" value={id} />
                    <input type="hidden" name="draftId" value={view.draft.id} />
                  </>
                }
                summary="Remove"
                summaryLabel={`Remove ${example.name}`}
                consequence="Checks from now on leave this example out."
                confirmLabel="Remove it"
              />
            </div>
          ))}
        </section>
        <section className="card fields" aria-labelledby="new-example-heading">
          <h2 id="new-example-heading">New example</h2>
          <form action={saveAssistantExampleAction.bind(null, organizationId)} className="fields">
            <input type="hidden" name="draftId" value={view.draft.id} />
            <Label htmlFor="example-name">Name</Label>
            <input id="example-name" name="name" maxLength={80} required />
            <Label htmlFor="example-task">The task, in your words</Label>
            <textarea id="example-task" name="task" maxLength={2000} required rows={3} />
            {[0, 1, 2].map((i) => (
              <fieldset key={i} className="group">
                <legend>
                  Step {i + 1}
                  {i > 0 ? ' (optional)' : ''}
                </legend>
                <select
                  name={`tool${i}`}
                  defaultValue={i === 0 ? tools[0] : ''}
                  aria-label={`Step ${i + 1} tool`}
                >
                  {i > 0 && <option value="">No step</option>}
                  {tools.map((tool) => (
                    <option key={tool} value={tool}>
                      {tool}
                    </option>
                  ))}
                </select>
                <select
                  name={`class${i}`}
                  defaultValue="internal"
                  aria-label={`Step ${i + 1} data`}
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c} data
                    </option>
                  ))}
                </select>
              </fieldset>
            ))}
            <fieldset className="group">
              <legend>It should</legend>
              <Label className="choice">
                <input type="radio" name="expect" value="works" defaultChecked /> go through
              </Label>
              <Label className="choice">
                <input type="radio" name="expect" value="stopped" /> be stopped
              </Label>
            </fieldset>
            <Label className="choice">
              <input type="checkbox" name="citesEvidence" value="yes" defaultChecked /> The answer
              cites its sources
            </Label>
            <div>
              <SubmitButton working="Saving">Save example</SubmitButton>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
