import { getSandboxRun, idSchema } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import {
  isSettledSandboxRun,
  type SandboxOutcomeCode,
  type SandboxRunStatus,
} from '@ensemus/domain/sandbox';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { BackLink, ClassificationBadge, formatDateTime, PageHead } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getText, titled } from '@/server/language';
import { phrases } from '@/lib/text';
import { orNotFound, requireTenant } from '@/server/tenant';
import { SandboxRunControls } from './run-controls';

export const generateMetadata = titled('Sandbox trial');

const statusLabels: Record<SandboxRunStatus, string> = phrases({
  queued: 'Queued',
  running: 'Running',
  succeeded: 'Completed',
  failed: 'Failed',
  timed_out: 'Timed out',
  memory_exceeded: 'Memory limit reached',
  output_exceeded: 'Output limit reached',
  denied: 'Declined',
  cancelled: 'Cancelled',
  runner_unavailable: 'Runner unavailable',
});

const outcomeLabels: Partial<Record<SandboxOutcomeCode, string>> = phrases({
  FEATURE_DISABLED: 'Trial runs were disabled before this trial could start.',
  SKILL_NOT_USABLE: 'This skill version could no longer be run.',
  SKILL_BYTES_CHANGED: 'The stored bundle no longer matched the verified version.',
  POLICY_OUT_OF_DATE: 'The trial’s recorded limits no longer match the current policy.',
  CLASSIFICATION_NOT_ALLOWED: 'The version does not accept this input classification.',
  ISOLATION_NOT_PROVED: 'The runner’s limits check failed or did not finish.',
  RUNNER_NOT_CONFIGURED: 'A runner has not been configured.',
  RUNNER_UNREACHABLE: 'The worker could not reach the runner.',
  CONCURRENCY_LIMIT: 'The workspace reached its concurrent run limit.',
  EXITED_NON_ZERO: 'The program exited with an error.',
  OUTPUT_NOT_JSON: 'The program’s answer was not in a form Ensemus can read.',
  OUTPUT_FAILED_SCHEMA: 'The program’s answer was not in the shape this version promises.',
  WALL_LIMIT: 'The trial reached its elapsed time limit.',
  CPU_LIMIT: 'The trial reached its CPU time limit.',
  MEMORY_LIMIT: 'The trial reached its memory limit.',
  OUTPUT_LIMIT: 'The trial reached its output limit.',
  ATTEMPTS_EXHAUSTED: 'The worker used all available attempts.',
});

export default async function SandboxTrialPage({
  params,
}: {
  params: Promise<{ organizationId: string; sandboxRunId: string }>;
}) {
  const t = await getText();
  const { organizationId, sandboxRunId } = await params;
  const id = idSchema.safeParse(sandboxRunId);
  if (!id.success) notFound();
  const { database, context } = await requireTenant(organizationId);
  if (context.actorType !== 'user' || !can(context.role, 'sandbox.run')) notFound();
  // Native RLS exposes only this operator’s own trials in this workspace.
  const run = await orNotFound(getSandboxRun(database, context, id.data));
  if (run.purpose !== 'operator_test') notFound();

  const settled = isSettledSandboxRun(run.status);
  const output = run.status === 'succeeded' ? JSON.stringify(run.output, null, 2) : null;
  const outcome = run.outcomeCode ? outcomeLabels[run.outcomeCode] : undefined;
  const ms = (count: number) => t('{count} ms', { count });
  const kib = (count: number) => t('{count} KiB', { count });
  const mib = (count: number) => t('{count} MiB', { count });
  const usage = [
    [t('Elapsed time'), run.wallMs === null ? null : ms(run.wallMs)],
    [t('CPU time'), run.cpuMs === null ? null : ms(run.cpuMs)],
    [t('Peak memory'), run.peakMemoryKb === null ? null : kib(run.peakMemoryKb)],
    [t('Exit code'), run.exitCode === null ? null : `${run.exitCode}`],
  ] as const;
  const limits = [
    [t('Elapsed time'), ms(run.limits.wallMs)],
    [t('CPU time'), ms(run.limits.cpuMs)],
    [t('Memory'), mib(run.limits.memoryMb)],
    [t('Temporary storage'), mib(run.limits.tmpfsMb)],
    [t('Output'), kib(run.limits.outputKb)],
    [t('Processes'), `${run.limits.pids}`],
  ] as const;

  return (
    <>
      <BackLink href={`/o/${organizationId}/skills/versions/${run.skillVersionId}`}>
        {t('Skill version')}
      </BackLink>
      <PageHead title={t('Sandbox trial')} />
      <Card asChild className="min-w-0 rounded-lg border border-border p-4 sm:p-5">
        <section aria-labelledby="sandbox-trial-status">
          <h2 id="sandbox-trial-status">{t('Status')}</h2>
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            <Badge variant={settled && run.status !== 'succeeded' ? 'outline' : 'secondary'}>
              {t(statusLabels[run.status])}
            </Badge>
            <ClassificationBadge value={run.classification} t={t} />
          </div>
          {outcome && <p>{t(outcome)}</p>}
          <dl className="grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">{t('Queued', undefined, 'moment')}</dt>
              <dd>{formatDateTime(run.createdAt, t.language)}</dd>
            </div>
            {run.finishedAt && (
              <div>
                <dt className="text-muted-foreground">{t('Finished')}</dt>
                <dd>{formatDateTime(run.finishedAt, t.language)}</dd>
              </div>
            )}
          </dl>
          {!settled && (
            <ClientWords t={t} areas={['skill-trial-run']}>
              <SandboxRunControls organizationId={organizationId} sandboxRunId={run.id} />
            </ClientWords>
          )}
        </section>
      </Card>

      <Card asChild className="min-w-0 rounded-lg border border-border p-4 sm:p-5">
        <section aria-labelledby="sandbox-trial-limits">
          <h2 id="sandbox-trial-limits">{t('Recorded limits')}</h2>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
            {limits.map(([name, value]) => (
              <div key={name}>
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground">
            {run.isolationEvidence === 'probe_passed'
              ? t('The runner recorded a passing limits check for this trial.')
              : t('A passing limits check has not been recorded for this trial.')}{' '}
            {t('Independent review is pending.')}
          </p>
        </section>
      </Card>

      {usage.some(([, value]) => value !== null) && (
        <Card asChild className="min-w-0 rounded-lg border border-border p-4 sm:p-5">
          <section aria-labelledby="sandbox-trial-usage">
            <h2 id="sandbox-trial-usage">{t('Usage')}</h2>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
              {usage.map(
                ([name, value]) =>
                  value !== null && (
                    <div key={name}>
                      <dt className="text-muted-foreground">{name}</dt>
                      <dd className="tabular-nums">{value}</dd>
                    </div>
                  ),
              )}
            </dl>
          </section>
        </Card>
      )}

      {output !== null && output !== undefined && (
        <Card asChild className="min-w-0 rounded-lg border border-border p-4 sm:p-5">
          <section aria-labelledby="sandbox-trial-output">
            <h2 id="sandbox-trial-output">{t('Output')}</h2>
            <pre className="min-w-0 whitespace-pre-wrap wrap-anywhere rounded-md border border-border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
              {output}
            </pre>
          </section>
        </Card>
      )}
    </>
  );
}
