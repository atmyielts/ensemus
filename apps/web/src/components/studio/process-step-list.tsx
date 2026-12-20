import { Card } from '@/components/ui/card';
import { randomUUID } from 'node:crypto';
import type { ProcessRunView } from '@ensemus/application/process-runs';
import Link from 'next/link';
import { ProcessEmailForm } from './process-email-form';
import {
  stepStatusText,
  stepKindNames,
  stepOrderText,
  readyMadeText,
  runCodeText,
  liveRun,
} from '@/lib/process-run-present';
import { ENGLISH, type Text } from '@/lib/text';
export function ProcessStepList({
  organizationId,
  run,
  t = ENGLISH,
}: {
  organizationId: string;
  run: ProcessRunView;
  t?: Text;
}) {
  const base = `/o/${organizationId}`;
  return (
    <Card asChild>
      <section className="card" aria-labelledby="workflow-steps">
        <h2 id="workflow-steps">{t('Workflow steps')}</h2>
        <ol className="list">
          {run.steps.map((step) => (
            <li key={step.key} className="block">
              <div className="spread">
                <h3>{readyMadeText(step.label, t)}</h3>
                <span
                  className={`badge ${step.status === 'done' ? 'done' : step.status === 'failed' ? 'bad' : step.status === 'waiting' ? 'active' : ''}`}
                >
                  {t(stepStatusText(step.status))}
                </span>
              </div>
              <small>
                {t(stepKindNames[step.kind])} · {stepOrderText(step.after, run.steps, t)}
              </small>
              {step.stopCode && (
                <p className="notice gap-above-small">{runCodeText(step.stopCode, t)}</p>
              )}
              {step.status === 'skipped' && (
                <p className="muted gap-above-small">
                  {t('This step did not happen because the workflow stopped.')}
                </p>
              )}
              <ul className="studio-links gap-above-small">
                {step.workUnitId ? (
                  <li className="link-line">
                    <Link href={`${base}/work/${step.workUnitId}`}>
                      {t('Open this step’s work')}
                    </Link>
                  </li>
                ) : (
                  <li className="muted">
                    <small>
                      {step.status === 'pending'
                        ? t('Its work is created when the step starts.')
                        : t('No work was created for this step.')}
                    </small>
                  </li>
                )}
                {step.approvalId && (
                  <li className="link-line">
                    <Link href={`${base}/approvals/${step.approvalId}`}>
                      {t('Open the exact approval')}
                    </Link>
                  </li>
                )}
                {step.externalActionId && (
                  <li className="link-line">
                    <Link href={`${base}/external-actions/${step.externalActionId}`}>
                      {t('Open the outside action and its delivery')}
                    </Link>
                  </li>
                )}
                {step.agentRunId && (
                  <li className="link-line">
                    <Link href={`${base}/assistants/${step.agentRunId}`}>
                      {t('Open the assistant’s activity')}
                    </Link>
                  </li>
                )}
              </ul>
              {run.canManage &&
                liveRun(run.status) &&
                run.stopCode !== 'STOP_REQUESTED' &&
                step.kind === 'external_action' &&
                step.toolId === 'email.send' &&
                step.status === 'waiting' &&
                !step.externalActionId && (
                  <details className="gap-above-small">
                    <summary>{t('Write the email for this step')}</summary>
                    <ProcessEmailForm
                      organizationId={organizationId}
                      runId={run.id}
                      stepKey={step.key}
                      requestKey={randomUUID()}
                    />
                  </details>
                )}
              <details className="gap-above-small">
                <summary>{t('Technical details')}</summary>
                <p className="gap-above-small">
                  {t.parts('Step key: {key}', { key: <code>{step.key}</code> })}
                </p>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </Card>
  );
}
