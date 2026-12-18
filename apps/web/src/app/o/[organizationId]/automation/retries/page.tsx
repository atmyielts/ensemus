import { listRunRetries } from '@ensemus/application/run-retries';
import Link from 'next/link';
import { BackLink, formatDateTime, PageHead } from '@/components/ui';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Retried runs | Ensemus' };

const WHY: Readonly<Record<string, string>> = {
  MODEL_UNAVAILABLE: 'the model could not be reached',
  WORKER_UNAVAILABLE: 'no worker was free',
  STRANDED: 'it was left unfinished',
};
const ENDED: Readonly<Record<string, string>> = {
  COMPLETED: 'It finished on a retry.',
  RETRIES_USED: 'It stopped again after two retries.',
  BUDGET_EXHAUSTED: 'Not tried again: the budget was used up.',
  AGENT_RUN_ACTIVE: 'Not tried again: another run was already working on it.',
  PERSON_LEFT: 'Not tried again: the person who started it has left.',
};

export default async function RetriesPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const retries = await orNotFound(listRunRetries(database, context));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/automation`}>Automation</BackLink>
      <PageHead
        title="Retried runs"
        description="When an assistant run stops because the model or a worker was not available, it is tried again as the person who started it, at most twice, within the budget. They are told how it ended."
      />
      <section className="card fields">
        {retries.length === 0 && <p className="muted">No run has needed a retry.</p>}
        <ul>
          {retries.map((retry) => (
            <li key={retry.originalRunId}>
              <Link href={`${base}/work/${retry.workUnitId}`}>The work</Link>: stopped because{' '}
              {WHY[retry.lastStopCode ?? ''] ?? 'of a passing problem'}. Tried again{' '}
              {retry.attempts} {retry.attempts === 1 ? 'time' : 'times'}.{' '}
              {retry.status === 'waiting'
                ? 'Waiting to try again.'
                : retry.status === 'running'
                  ? 'Trying again now.'
                  : (ENDED[retry.resultCode ?? ''] ?? 'Not tried again.')}{' '}
              <small className="muted">{formatDateTime(retry.updatedAt)}</small>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
