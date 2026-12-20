import { getAssistantExamples } from '@ensemus/application/assistant-examples';
import { SIMULATED_TOOL_EFFECTS } from '@ensemus/domain/simulation';
import { ConfirmForm } from '@/components/confirm-form';
import { stepName } from '@/components/automation/step-words';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { phrases, type Text } from '@/lib/text';
import {
  removeAssistantExampleAction,
  requestExampleTrialAction,
  saveAssistantExampleAction,
} from '@/server/assistant-example-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Example tasks for an assistant');

const CHANGE: Readonly<Record<string, string>> = phrases({
  better: 'Better than the published version.',
  worse: 'Worse than the published version.',
  same: 'Same as the published version.',
  new: 'Nothing published to compare with.',
});
const CLASSES = ['public', 'internal', 'confidential', 'restricted'] as const;
const CLASS_WORDS: Readonly<Record<string, string>> = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
});
/** English uses the plain word as it is kept. The other languages use the one on its badge. */
const className = (value: string, t: Text) =>
  t.language === 'en' ? value : t(CLASS_WORDS[value] ?? value);

export default async function AssistantExamplesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; draftId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId, draftId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const view = await orNotFound(getAssistantExamples(database, context, draftId));
  const tools = [...SIMULATED_TOOL_EFFECTS.keys()];
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation/examples`}>{t('Example tasks')}</BackLink>
      <PageHead
        title={t('Example tasks for {name}', { name: view.draft.name })}
        description={t(
          'Each example is a task and the steps it takes. A check runs every example against this draft and against the version published now, without calling any model, and says whether each got better or worse.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'requested' && (
        <p className="notice good" role="status">
          {t('Checking. The result appears here within a minute or so.')}
        </p>
      )}
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="trials-heading">
          <h2 id="trials-heading">{t('Checks')}</h2>
          {!view.draft.compiled && (
            <p className="muted">
              {t('Save the draft in the Studio first, so there is something to check.')}
            </p>
          )}
          <form action={requestExampleTrialAction.bind(null, organizationId)}>
            <input type="hidden" name="draftId" value={view.draft.id} />
            <SubmitButton working={t('Asking')}>{t('Check every example now')}</SubmitButton>
          </form>
          {view.trials.map((trial) => (
            <div key={trial.id} className="form-section fields">
              <h3>{formatDateTime(trial.requestedAt, t.language)}</h3>
              {trial.status === 'queued' && <p className="muted">{t('Waiting to run.')}</p>}
              {trial.status === 'errored' && (
                <p className="muted">{t('This check could not run.')}</p>
              )}
              {trial.summary && (
                <p>
                  {t('{passed} of {total} as expected.', {
                    passed: trial.summary.passed,
                    total: trial.summary.total,
                  })}{' '}
                  {trial.comparedWithPublished
                    ? t('{better} better, {worse} worse than the published version.', {
                        better: trial.summary.better,
                        worse: trial.summary.worse,
                      })
                    : t('Nothing published yet to compare with.')}
                </p>
              )}
              {trial.results && (
                <ul>
                  {trial.results.map((result) => (
                    <li key={result.exampleId}>
                      {t(
                        result.draft.passed ? '{name}: as expected.' : '{name}: not as expected.',
                        { name: result.name },
                      )}{' '}
                      {t(CHANGE[result.change] ?? '')}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
        <section className="card fields" aria-labelledby="examples-heading">
          <h2 id="examples-heading">{t('Examples')}</h2>
          {view.examples.length === 0 && <p className="muted">{t('No examples yet.')}</p>}
          {view.examples.map(({ id, example }) => (
            <div key={id} className="form-section fields">
              <h3>{example.name}</h3>
              <p>{example.task}</p>
              <p className="muted">
                {t(
                  example.expect === 'works'
                    ? 'Steps: {steps}. It should go through.'
                    : 'Steps: {steps}. It should be stopped.',
                  {
                    steps: example.steps
                      .map((s) =>
                        t('{step} on {access} data', {
                          step: stepName(s.toolId, t),
                          access: className(s.dataClass, t),
                        }),
                      )
                      .join(', '),
                  },
                )}
              </p>
              <ConfirmForm
                action={removeAssistantExampleAction.bind(null, organizationId)}
                fields={
                  <>
                    <input type="hidden" name="id" value={id} />
                    <input type="hidden" name="draftId" value={view.draft.id} />
                  </>
                }
                summary={t('Remove')}
                summaryLabel={t('Remove {name}', { name: example.name })}
                consequence={t('Checks from now on leave this example out.')}
                confirmLabel={t('Remove it')}
              />
            </div>
          ))}
        </section>
        <section className="card fields" aria-labelledby="new-example-heading">
          <h2 id="new-example-heading">{t('New example')}</h2>
          <form action={saveAssistantExampleAction.bind(null, organizationId)} className="fields">
            <input type="hidden" name="draftId" value={view.draft.id} />
            <Label htmlFor="example-name">{t('Name')}</Label>
            <input id="example-name" name="name" maxLength={80} required />
            <Label htmlFor="example-task">{t('The task, in your words')}</Label>
            <textarea id="example-task" name="task" maxLength={2000} required rows={3} />
            {[0, 1, 2].map((i) => (
              <fieldset key={i} className="group">
                <legend>
                  {t(i > 0 ? 'Step {number} (optional)' : 'Step {number}', { number: i + 1 })}
                </legend>
                <select
                  name={`tool${i}`}
                  defaultValue={i === 0 ? tools[0] : ''}
                  aria-label={t('Step {number} tool', { number: i + 1 })}
                >
                  {i > 0 && <option value="">{t('No step')}</option>}
                  {tools.map((tool) => (
                    <option key={tool} value={tool}>
                      {stepName(tool, t)}
                    </option>
                  ))}
                </select>
                <select
                  name={`class${i}`}
                  defaultValue="internal"
                  aria-label={t('Step {number} data', { number: i + 1 })}
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {t('{access} data', { access: className(c, t) })}
                    </option>
                  ))}
                </select>
              </fieldset>
            ))}
            <fieldset className="group">
              <legend>{t('It should')}</legend>
              <Label className="choice">
                <input type="radio" name="expect" value="works" defaultChecked /> {t('go through')}
              </Label>
              <Label className="choice">
                <input type="radio" name="expect" value="stopped" /> {t('be stopped')}
              </Label>
            </fieldset>
            <Label className="choice">
              <input type="checkbox" name="citesEvidence" value="yes" defaultChecked />{' '}
              {t('The answer cites its sources')}
            </Label>
            <div>
              <SubmitButton working={t('Saving')}>{t('Save example')}</SubmitButton>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
