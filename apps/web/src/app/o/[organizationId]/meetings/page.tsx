import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import { getMeetingSettings, listMeetings, listMeetingSourceChoices } from '@ensemus/application';
import { canAdministerMeetings } from '@ensemus/domain/meeting';
import { hasRecentMfa } from '@ensemus/application/privileged';
import { interactiveSessionOf } from '@ensemus/database';
import { ActionLink, Empty, PageHead, formatDateTime } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { stepUpPath } from '@/lib/step-up';
import { MeetingForm } from './meeting-form';
import { CONSENT, LEVEL } from './labels';
export const generateMetadata = titled('Meetings');
export default async function MeetingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { actor, database, context } = await requireTenant(organizationId),
    query = await searchParams;
  const [settings, page] = await Promise.all([
    getMeetingSettings(database, context),
    listMeetings(database, context, query.cursor ? { after: query.cursor } : {}),
  ]);
  const sources = settings.enabled ? await listMeetingSourceChoices(database, context) : [];
  const admin = canAdministerMeetings(context.role),
    ready = admin
      ? await hasRecentMfa(database, context, 'meeting.manage', interactiveSessionOf(context))
      : false;
  return (
    <ClientWords t={t} areas={['meeting', 'zoned-time']}>
      <PageHead
        title={t('Meetings')}
        description={t('Private notes for the people in the room.')}
        actions={
          admin && (
            <ActionLink href={'/o/' + organizationId + '/meetings/providers'} variant="secondary">
              {t('Provider approvals')}
            </ActionLink>
          )
        }
      />
      {settings.enabled ? (
        <MeetingForm
          summary={t('New meeting')}
          disclosureClassName="group"
          key={actor.userId + '-create'}
          kind="create"
          sources={sources}
          zones={Intl.supportedValuesOf('timeZone')}
          organizationId={organizationId}
          requestKey={randomUUID()}
        />
      ) : (
        <p className="notice">
          {t('Meetings are not turned on yet.')}{' '}
          {admin ? (
            <a href="#meeting-settings">{t('Turn them on in Meeting settings, below.')}</a>
          ) : (
            t('Ask an owner or admin to turn them on.')
          )}
        </p>
      )}
      <section aria-label={t('Meetings list')}>
        {page.items.length ? (
          <ul className="list">
            {page.items.map((row) => (
              <li key={row.id}>
                <div className="row spread">
                  <Link href={`/o/${organizationId}/meetings/${row.id}`}>
                    {row.title ?? t('Private meeting')}
                  </Link>
                  <Badge variant="outline">
                    {row.status === 'purged' ? t('Removed') : t(CONSENT[row.consent])}
                  </Badge>
                </div>
                <p className="muted">
                  {formatDateTime(row.occurredAt, t.language)} · {t(LEVEL[row.classification])}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title={t('No meetings to show')}>
            {t(
              'Meetings you organize or attend appear here. Administrators can also see other meetings’ status.',
            )}
          </Empty>
        )}
        {page.nextCursor && (
          <Link href={`?cursor=${encodeURIComponent(page.nextCursor)}`}>{t('More meetings')}</Link>
        )}
      </section>
      <div id="meeting-settings">
        {admin &&
          (ready ? (
            <MeetingForm
              summary={t('Meeting settings')}
              disclosureClassName="group"
              key={actor.userId + '-settings'}
              kind="settings"
              organizationId={organizationId}
              version={settings.version}
              noticeRef={settings.noticeRef}
              enabled={settings.enabled}
            />
          ) : (
            <details className="group">
              <summary>{t('Meeting settings')}</summary>
              <p>
                {t.parts('{link} to change meeting settings.', {
                  link: (
                    <Link href={stepUpPath(organizationId, `/o/${organizationId}/meetings`)}>
                      {t('Confirm your identity', undefined, 'first')}
                    </Link>
                  ),
                })}
              </p>
            </details>
          ))}
      </div>
    </ClientWords>
  );
}
