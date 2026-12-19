import { Card } from '@/components/ui/card';
import { listProcessDrafts } from '@ensemus/application/process-specs';
import Link from 'next/link';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  Empty,
  PageHead,
  StatusBadge,
  formatDateTime,
} from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
export const generateMetadata = titled('Workflow drafts');
export default async function WorkflowsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ archived?: string | string[] }>;
}) {
  const t = await getText();
  const showsArchived = (await searchParams).archived === 'yes';
  const { organizationId } = await params,
    { database, context } = await requireStudio(organizationId),
    drafts = await studioRead(listProcessDrafts(database, context, { archived: showsArchived })),
    base = `/o/${organizationId}/studio/workflows`;
  return (
    <>
      <BackLink href={`/o/${organizationId}/studio`}>{t('Automation Studio')}</BackLink>
      <PageHead
        title={t('Workflow drafts')}
        description={t(
          'A workflow is the steps a process goes through: work for people, help from assistants, approvals and the checks that say it is done.',
        )}
        actions={<ActionLink href={`${base}/new`}>{t('Create workflow')}</ActionLink>}
      />
      <p className="link-line">
        <Link href={showsArchived ? `${base}` : `${base}?archived=yes`}>
          {showsArchived ? t('Back to current drafts') : t('Show archived')}
        </Link>
      </p>
      {showsArchived && !drafts.length ? (
        <Empty
          title={t('Nothing archived')}
          action={
            <ActionLink href={`${base}`} variant="secondary">
              {t('See current drafts')}
            </ActionLink>
          }
        >
          {t('A draft you archive is kept here, and you can bring it back at any time.')}
        </Empty>
      ) : drafts.length ? (
        <Card asChild>
          <div className="card">
            <ul className="list" aria-label={t('Readable workflow drafts')}>
              {drafts.map((draft) => (
                <li key={draft.id}>
                  <span>
                    <Link href={`${base}/${draft.id}`}>{draft.name}</Link>
                    <br />
                    <small>
                      {t.parts('Version {version} · Updated {date}', {
                        version: draft.version,
                        date: formatDateTime(draft.updatedAt, t.language),
                      })}
                    </small>
                  </span>
                  <span className="row">
                    <ClassificationBadge value={draft.classification} t={t} />
                    <StatusBadge status={draft.status} t={t} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="studio-next-step">
              {t(
                'The 200 most recent drafts you can read are shown. Open one to see whether it is ready to rehearse.',
              )}
            </p>
          </div>
        </Card>
      ) : (
        <Empty
          title={t('No workflow drafts yet')}
          action={
            <ActionLink href={`${base}/new`} variant="secondary">
              {t('Create your first workflow')}
            </ActionLink>
          }
        >
          {t(
            'Name the process and choose who can see it. Then add its steps one at a time. Nothing runs while you prepare it.',
          )}
        </Empty>
      )}
      {!showsArchived && (
        <p className="gap-above">
          <Link href={`${base}/describe`}>{t('Describe a workflow in your own words')}</Link>
        </p>
      )}
    </>
  );
}
