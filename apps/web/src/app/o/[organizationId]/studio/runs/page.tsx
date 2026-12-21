import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { AppError } from '@ensemus/application';
import { listProcessRuns } from '@ensemus/application/process-runs';
import { processRunsQuerySchema } from '@ensemus/contracts/studio';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import { ActionLink, BackLink, Empty, PageHead, formatDateTime } from '@/components/ui';
import { ResourceRefresh } from '@/components/resource-refresh';
import { liveRun, readyMadeText, runStatusNames, runCodeText } from '@/lib/process-run-present';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Workflow runs');
const tone = (status: keyof typeof runStatusNames) =>
  status === 'failed'
    ? 'bad'
    : status === 'completed'
      ? 'done'
      : status === 'cancelled'
        ? ''
        : 'active';
export default async function ProcessRunsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireTenant(organizationId),
    search = await searchParams,
    normalized = { ...search };
  if (normalized.status === '') delete normalized.status;
  const parsed = processRunsQuerySchema.safeParse(normalized),
    base = `/o/${organizationId}/studio/runs`,
    builder = canProduct(context.role, 'studio.publish');
  if (!parsed.success)
    return (
      <>
        <BackLink href={base}>{t('Workflow runs')}</BackLink>
        <PageHead title={t('Choose a valid workflow filter')} />
        <Empty
          title={t('This filter link does not work')}
          action={<ActionLink href={base}>{t('Show all workflow runs')}</ActionLink>}
        >
          {t('The status or page in the link is not one we recognise, so nothing was filtered.')}
        </Empty>
      </>
    );
  const query = {
    ...(parsed.data.status === undefined ? {} : { status: parsed.data.status }),
    ...(parsed.data.after === undefined ? {} : { after: parsed.data.after }),
  };
  let page: Awaited<ReturnType<typeof listProcessRuns>> | null = null;
  try {
    page = await listProcessRuns(database, context, query);
  } catch (error) {
    if (!(error instanceof AppError && error.code === 'CAPABILITY_UNAVAILABLE')) throw error;
  }
  return (
    <>
      <BackLink href={builder ? `/o/${organizationId}/studio` : `/o/${organizationId}/work`}>
        {builder ? t('Automation Studio') : t('Work')}
      </BackLink>
      <PageHead
        title={t('Workflow runs')}
        description={t(
          'Each run is a published workflow doing real work. Follow its steps, the people deciding and anything sent outside Ensemus. You see the runs you have access to.',
        )}
        actions={
          builder ? <ActionLink href={`${base}/new`}>{t('Start workflow')}</ActionLink> : undefined
        }
      />
      <form method="get" className="inline-form filter">
        <Label htmlFor="workflow-status">
          {t('Status')}
          <NativeSelect id="workflow-status" name="status" defaultValue={parsed.data.status ?? ''}>
            <option value="">{t('All runs')}</option>
            {Object.entries(runStatusNames).map(([value, label]) => (
              <option key={value} value={value}>
                {t(label)}
              </option>
            ))}
          </NativeSelect>
        </Label>
        <button type="submit" className="secondary">
          {t('Apply filter')}
        </button>
      </form>
      {page === null ? (
        <Empty
          title={t('Workflow history unavailable')}
          action={
            <ActionLink href={base} variant="secondary">
              {t('Refresh workflow runs')}
            </ActionLink>
          }
        >
          {t(
            'We could not check the saved history of these runs. Ask an administrator to look into it before you carry on.',
          )}
        </Empty>
      ) : page.items.length ? (
        <Card asChild>
          <div className="card">
            <ResourceRefresh active={page.items.some((run) => liveRun(run.status))} />
            <ul className="list" aria-label={t('Readable workflow runs')}>
              {page.items.map((run) => (
                <li key={run.id}>
                  <span>
                    <Link href={`${base}/${run.id}`}>{run.title}</Link>
                    <br />
                    <small>
                      {t.parts('{name} · Started {date}', {
                        name: readyMadeText(run.processName, t),
                        date: formatDateTime(run.createdAt, t.language),
                      })}
                    </small>
                    {run.stopCode && (
                      <>
                        <br />
                        <small>{runCodeText(run.stopCode, t)}</small>
                      </>
                    )}
                  </span>
                  <span className={`badge ${tone(run.status)}`}>
                    {t(runStatusNames[run.status])}
                  </span>
                </li>
              ))}
            </ul>
            {page.next && (
              <p className="studio-next-step">
                <ActionLink
                  href={`${base}?${new URLSearchParams({ ...(query.status ? { status: query.status } : {}), after: page.next })}`}
                  variant="secondary"
                >
                  {t('Next page')}
                </ActionLink>
              </p>
            )}
          </div>
        </Card>
      ) : (
        <Empty
          title={query.status ? t('No runs with this status') : t('No workflow runs yet')}
          action={
            query.status ? (
              <ActionLink href={base} variant="secondary">
                {t('Show all runs')}
              </ActionLink>
            ) : builder ? (
              <ActionLink href={`${base}/new`} variant="secondary">
                {t('Start a workflow')}
              </ActionLink>
            ) : (
              <ActionLink href={`/o/${organizationId}/work`} variant="secondary">
                {t('Go to your work')}
              </ActionLink>
            )
          }
        >
          {builder
            ? t(
                'Start a published workflow, or install a ready-made one, and its progress appears here.',
              )
            : t('When a workflow gives you a step to do, it appears here.')}
        </Empty>
      )}
      {builder && (
        <p className="muted gap-above-large">
          <Link href={`${base}/catalog`}>{t('Ready-made workflows')}</Link> ·{' '}
          <Link href={`/o/${organizationId}/studio/workflows`}>{t('Build your own workflow')}</Link>
        </p>
      )}
    </>
  );
}
