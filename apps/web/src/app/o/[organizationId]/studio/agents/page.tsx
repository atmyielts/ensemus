import { Card } from '@/components/ui/card';
import Link from 'next/link';
import { listAgentDrafts } from '@ensemus/application/agent-drafts';
import {
  ActionLink,
  BackLink,
  Empty,
  PageHead,
  StatusBadge,
  formatDateTime,
} from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireStudio, studioRead } from '@/server/studio-pages';
export const generateMetadata = titled('Assistant drafts');
export default async function AgentDraftsPage({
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
    drafts = await studioRead(listAgentDrafts(database, context, { archived: showsArchived })),
    base = `/o/${organizationId}/studio`;
  return (
    <>
      <BackLink href={`/o/${organizationId}/assistants`}>{t('Assistant work')}</BackLink>
      <PageHead
        title={t('Assistant drafts')}
        description={t(
          'Say what an assistant should help with and what it may do. Rehearse it, ask a colleague to review it, then publish it for your team.',
        )}
        actions={<ActionLink href={`${base}/agents/new`}>{t('Create assistant')}</ActionLink>}
      />
      <p className="link-line">
        <Link href={showsArchived ? `${base}/agents` : `${base}/agents?archived=yes`}>
          {t(showsArchived ? 'Back to current drafts' : 'Show archived')}
        </Link>
      </p>
      {showsArchived && !drafts.length ? (
        <Empty
          title={t('Nothing archived')}
          action={
            <ActionLink href={`${base}/agents`} variant="secondary">
              {t('See current drafts')}
            </ActionLink>
          }
        >
          {t('A draft you archive is kept here, and you can bring it back at any time.')}
        </Empty>
      ) : drafts.length ? (
        <Card asChild>
          <div className="card">
            <ul className="list" aria-label={t('Assistant drafts')}>
              {drafts.map((d) => (
                <li key={d.id}>
                  <span>
                    <Link href={`${base}/agents/${d.id}`}>{d.name}</Link>
                    <br />
                    <small>
                      {t.parts('Version {version} · Updated {date}', {
                        version: d.version,
                        date: formatDateTime(d.updatedAt, t.language),
                      })}
                    </small>
                  </span>
                  <StatusBadge status={d.status} t={t} />
                </li>
              ))}
            </ul>
            <p className="studio-next-step">
              {t('The 200 most recent drafts are shown. Saving a draft never starts it.')}
            </p>
          </div>
        </Card>
      ) : (
        <Empty
          title={t('No assistant drafts yet')}
          action={
            <ActionLink href={`${base}/agents/new`} variant="secondary">
              {t('Create your first assistant')}
            </ActionLink>
          }
        >
          {t(
            'Start with the result your team needs, such as a weekly summary or a first draft of a reply. Nothing runs while you prepare it.',
          )}
        </Empty>
      )}
    </>
  );
}
