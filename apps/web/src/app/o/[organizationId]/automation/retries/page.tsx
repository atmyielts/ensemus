import { listRunRetries } from '@ensemus/application/run-retries';
import Link from 'next/link';
import { BackLink, formatDateTime, PageHead } from '@/components/ui';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Retried runs');

const WHY: Readonly<Record<string, string>> = phrases({
  MODEL_UNAVAILABLE: '{work}: stopped because the model could not be reached.',
  WORKER_UNAVAILABLE: '{work}: stopped because no worker was free.',
  STRANDED: '{work}: stopped because it was left unfinished.',
});
const ENDED: Readonly<Record<string, string>> = phrases({
  COMPLETED: 'It finished on a retry.',
  RETRIES_USED: 'It stopped again after two retries.',
  BUDGET_EXHAUSTED: 'Not tried again: the budget was used up.',
  AGENT_RUN_ACTIVE: 'Not tried again: another run was already working on it.',
  PERSON_LEFT: 'Not tried again: the person who started it has left.',
});

export default async function RetriesPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const retries = await orNotFound(listRunRetries(database, context));
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/automation`}>{t('Automation')}</BackLink>
      <PageHead
        title={t('Retried runs')}
        description={t(
          'When an assistant run stops because the model or a worker was not available, it is tried again as the person who started it, at most twice, within the budget. They are told how it ended.',
        )}
      />
      <section className="card fields">
        {retries.length === 0 && <p className="muted">{t('No run has needed a retry.')}</p>}
        <ul>
          {retries.map((retry) => (
            <li key={retry.originalRunId}>
              {t.parts(
                WHY[retry.lastStopCode ?? ''] ?? '{work}: stopped because of a passing problem.',
                { work: <Link href={`${base}/work/${retry.workUnitId}`}>{t('The work')}</Link> },
              )}{' '}
              {t.count(retry.attempts, 'Tried again 1 time.', 'Tried again {count} times.')}{' '}
              {retry.status === 'waiting'
                ? t('Waiting to try again.')
                : retry.status === 'running'
                  ? t('Trying again now.')
                  : t(ENDED[retry.resultCode ?? ''] ?? 'Not tried again.')}{' '}
              <small className="muted">{formatDateTime(retry.updatedAt, t.language)}</small>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
