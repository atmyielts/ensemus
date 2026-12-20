import { Card } from '@/components/ui/card';
// The pieces of the Assistants pages. Each takes a PresentedRun and never a DelegatedRun, so nothing a run
// carries can reach the page except through the words in present.ts.
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { ActionLink, formatDateTime } from '@/components/ui';
import { stopDelegatedRunAction } from '@/server/assistant-actions';
import { ENGLISH, type Text } from '@/lib/text';
import type { PresentedRun, StopNotice } from './present';

export function RunBadge({ run }: { run: PresentedRun }) {
  return <span className={`badge ${run.badge.tone}`}>{run.badge.label}</span>;
}

/** How much work it did, in words: rounds of thinking and the actions it took. */
const usageWords = (run: PresentedRun, t: Text) =>
  t.list([
    t.count(run.rounds, '{count} round of work', '{count} rounds of work'),
    t.count(run.actions, '{count} action', '{count} actions'),
  ]);

/**
 * Said when the part that runs assistants cannot be reached from here. It is not an empty list, because nobody
 * here knows whether anything is running, and it is not an error, because nothing went wrong with the request.
 */
export function AssistantsUnavailable({
  subject,
  workHref,
  t = ENGLISH,
}: {
  subject: 'list' | 'run';
  workHref: string;
  t?: Text;
}) {
  return (
    <Card asChild>
      <section className="card" aria-labelledby="unavailable-heading">
        <h2 id="unavailable-heading">{t('Assistants are not available here yet')}</h2>
        <p>
          {subject === 'list'
            ? t(
                'Ensemus cannot read what assistants are doing here, so this page cannot say whether anything has been handed to one. That is different from nothing running.',
              )
            : t(
                'Ensemus cannot read this from here, or ask it to stop. That is different from it having stopped.',
              )}
        </p>
        <p>
          {t('Your work, approvals and everything else carry on as usual.')}{' '}
          <Link href={workHref}>{t('Go to your work')}</Link>
        </p>
      </section>
    </Card>
  );
}

/** When it started or ended, and what it cost when that is known. */
function whenWords(run: PresentedRun, t: Text) {
  const date = formatDateTime(run.finishedAt ?? run.startedAt, t.language);
  if (run.cost)
    return t.parts(run.finishedAt ? 'Ended {date}. Cost {cost}' : 'Started {date}. Cost {cost}', {
      date,
      cost: run.cost,
    });
  return t.parts(run.finishedAt ? 'Ended {date}' : 'Started {date}', { date });
}

export function RunList({
  base,
  label,
  id,
  runs,
  t = ENGLISH,
}: {
  base: string;
  label: string;
  id: string;
  runs: readonly PresentedRun[];
  t?: Text;
}) {
  return (
    <Card asChild>
      <section className="card" aria-labelledby={id}>
        <h2 id={id}>{label}</h2>
        <ul className="list run-list">
          {runs.map((run) => (
            <li key={run.id}>
              <span className="run-summary">
                <Link href={`${base}/assistants/${run.id}`}>{run.workTitle}</Link>
                <span className="run-sentence">
                  {run.agentName}. {run.sentence}
                </span>
                <small>{whenWords(run, t)}</small>
              </span>
              <span className="row run-side">
                <RunBadge run={run} />
                {run.canStop && (
                  <Link
                    className="button ghost compact-action"
                    href={`${base}/assistants/${run.id}#stop-heading`}
                    aria-label={t('Review and stop the assistant on {title}', {
                      title: run.workTitle,
                    })}
                  >
                    {t('Review and stop')}
                  </Link>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}

export function StopNoticeLine({ notice }: { notice: StopNotice | null }) {
  if (!notice) return null;
  return notice.tone === 'error' ? (
    <p className="notice error" role="alert">
      {notice.text}
    </p>
  ) : (
    <p className="notice" role="status">
      {notice.text}
    </p>
  );
}

/** The summary beside the timeline: where it is, when, what it cost, and the work it belongs to. */
export function RunFacts({
  run,
  workHref,
  t = ENGLISH,
}: {
  run: PresentedRun;
  workHref: string;
  t?: Text;
}) {
  return (
    <Card asChild>
      <section className="card" aria-labelledby="state-heading">
        <h2 id="state-heading">{t('Where it has got to')}</h2>
        <p>
          <RunBadge run={run} />
        </p>
        <p className="run-state">{run.sentence}</p>
        <dl className="details gap-above">
          <div>
            <dt>{t('Started')}</dt>
            <dd>{formatDateTime(run.startedAt, t.language)}</dd>
          </div>
          {run.finishedAt && (
            <div>
              <dt>{t('Ended')}</dt>
              <dd>{formatDateTime(run.finishedAt, t.language)}</dd>
            </div>
          )}
          {run.cost && (
            <div>
              <dt>{t('Cost')}</dt>
              <dd>{run.cost}</dd>
            </div>
          )}
          <div>
            <dt>{t('Work it has done')}</dt>
            <dd>{usageWords(run, t)}</dd>
          </div>
        </dl>
        <p className="gap-above">
          <ActionLink href={workHref} variant="secondary">
            {t('Open the work')}
          </ActionLink>
        </p>
      </section>
    </Card>
  );
}

/** Which form this is, for a screen reader, is in the summary. It works with no JavaScript. */
export function StopRun({
  run,
  organizationId,
  t = ENGLISH,
}: {
  run: PresentedRun;
  organizationId: string;
  t?: Text;
}) {
  if (run.finished && !run.canStop) return null;
  return (
    <Card asChild>
      <section className="card" aria-labelledby="stop-heading">
        <h2 id="stop-heading">{t('Stop it')}</h2>
        {run.canStop ? (
          <>
            <p className="muted">
              {t(
                'It finishes the step it is on, then does nothing more. Whatever it has already done stays done.',
              )}
            </p>
            <ConfirmForm
              action={stopDelegatedRunAction}
              fields={
                <>
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="runId" value={run.id} />
                </>
              }
              summary={t('Stop this assistant')}
              summaryLabel={t('Stop the assistant on {title}', { title: run.workTitle })}
              consequence={t('Yes, ask it to stop. Whatever it has already done stays done.')}
              confirmLabel={t('Ask it to stop')}
              confirmFullLabel={t('Ask the assistant on {title} to stop', { title: run.workTitle })}
            />
          </>
        ) : (
          <p>{t('This one cannot be stopped by you from here.')}</p>
        )}
      </section>
    </Card>
  );
}

/** What it did, step by step, as a timeline. The kind of thing it did, never what it wrote. */
export function RunSteps({ run, t = ENGLISH }: { run: PresentedRun; t?: Text }) {
  return (
    <Card asChild>
      <section className="card" aria-labelledby="steps-heading">
        <h2 id="steps-heading">{t('What it has done')}</h2>
        <p className="muted">
          {t(
            'Each step says the kind of thing it did, and never what it wrote. The newest is last.',
          )}
        </p>
        {run.steps.length === 0 ? (
          <p className="gap-above">{t('No steps are recorded yet.')}</p>
        ) : (
          <ol className="step-timeline gap-above">
            {run.steps.map((step, index) => (
              <li key={index} className={step.tone ? `is-${step.tone}` : undefined}>
                <span className="step-what">
                  {step.what}
                  <small>{formatDateTime(step.at, t.language)}</small>
                </span>
                <span className={`badge ${step.tone}`}>{step.how}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </Card>
  );
}

/** Ids for someone looking into a run with support, kept out of the way of the story. */
export function RunTechnical({ run, t = ENGLISH }: { run: PresentedRun; t?: Text }) {
  return (
    <details>
      <summary>{t('Technical details')}</summary>
      <dl className="details gap-above">
        <div>
          <dt>{t('Rounds of work')}</dt>
          <dd>{run.rounds}</dd>
        </div>
        <div>
          <dt>{t('Actions taken')}</dt>
          <dd>{run.actions}</dd>
        </div>
        <div>
          <dt>{t('Run reference')}</dt>
          <dd className="technical-reference">{run.id}</dd>
        </div>
        <div>
          <dt>{t('Work reference')}</dt>
          <dd className="technical-reference">{run.workUnitId}</dd>
        </div>
      </dl>
    </details>
  );
}

/** Reads the run again. An ordinary form, so it works with no JavaScript and always asks the server. */
export function CheckAgain({
  action,
  keepRequested,
  t = ENGLISH,
}: {
  action: string;
  keepRequested: boolean;
  t?: Text;
}) {
  return (
    <form method="get" action={action}>
      {keepRequested && <input type="hidden" name="stop" value="requested" />}
      <button className="secondary" type="submit">
        {t('Check again')}
      </button>
    </form>
  );
}
