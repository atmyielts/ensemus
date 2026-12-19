import { Card } from '@/components/ui/card';
import { getTeamPage, type TeamDeletion } from '@ensemus/application';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { PersonLink } from '@/components/relationship-parts';
import { RenameForm } from '@/components/rename-form';
import { ActionLink, BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { ClientWords } from '@/components/client-words';
import { peopleCount, sentenceOfNames } from '@/lib/relationship-view';
import type { Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { deleteTeamAction, renameTeamAction } from '@/server/relationship-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Team');

/** What deleting it does, one line for each thing it touches, and nothing about things it does not. */
function consequences(deletion: TeamDeletion, parent: string | null, t: Text): string[] {
  const { members, teamsInside, sharedDocuments, facts } = deletion;
  return [
    members > 0
      ? t.count(
          members,
          '1 person will no longer be on it. They stay in the workspace.',
          '{count} people will no longer be on it. They stay in the workspace.',
        )
      : t('Nobody is on it.'),
    ...(teamsInside.length > 0
      ? [
          parent
            ? t('{names} will move under {parent}.', {
                names: sentenceOfNames(teamsInside, t),
                parent,
              })
            : t('{names} will move to the top, with no parent team.', {
                names: sentenceOfNames(teamsInside, t),
              }),
        ]
      : []),
    ...(sharedDocuments > 0
      ? [
          t.count(
            sharedDocuments,
            '1 document is shared with it. Anyone who can read it only through this team will no longer be able to.',
            '{count} documents are shared with it. Anyone who can read them only through this team will no longer be able to.',
          ),
        ]
      : []),
    ...(facts > 0
      ? [
          t.count(
            facts,
            '1 fact recorded about it will no longer be shown.',
            '{count} facts recorded about it will no longer be shown.',
          ),
        ]
      : []),
  ];
}

export default async function TeamPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; teamId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId, teamId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const team = await orNotFound(getTeamPage(database, context, teamId));
  const base = `/o/${organizationId}`;

  return (
    <>
      <BackLink href={`${base}/people`}>{t('People and teams')}</BackLink>
      <PageHead
        title={team.name}
        description={
          team.parent
            ? t('A team inside {parent}.', { parent: team.parent.name })
            : t('Who works together on this team.')
        }
        actions={
          team.canManage && (
            <ActionLink href={`${base}/people#teams-heading`} variant="secondary">
              {t('Add or move people')}
            </ActionLink>
          )
        }
      />
      <ErrorNotice code={error} t={t} />
      {team.mirrored && (
        <p className="notice" role="status">
          {t(
            'This team comes from a Google or Microsoft group. Who is on it, its name and whether it exists are decided there, and changes arrive here by themselves.',
          )}
        </p>
      )}
      <div className="detail-layout">
        <Card asChild>
          <section className="card" aria-labelledby="members-heading">
            <h2 id="members-heading">{t('People')}</h2>
            {team.membersHidden ? (
              <p className="muted">
                {peopleCount(team.memberCount, t)}.{' '}
                {t('Who is on a team is shown to the people on it, and to owners and admins.')}
              </p>
            ) : team.members.length === 0 ? (
              <Empty
                title={t('Nobody on it yet')}
                action={
                  team.canManage && (
                    <ActionLink href={`${base}/people#teams-heading`} variant="secondary">
                      {t('Add the first person')}
                    </ActionLink>
                  )
                }
              >
                {team.canManage
                  ? t('People are added to teams on the People and teams page.')
                  : t('An owner or admin can add people.')}
              </Empty>
            ) : (
              <ul className="list">
                {team.members.map((member) => (
                  <li key={member.membershipId}>
                    <PersonLink
                      t={t}
                      base={base}
                      membershipId={member.membershipId}
                      name={member.name}
                    />
                    {member.status !== 'active' && <small>{t('No longer active here')}</small>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Card>

        <aside className="stack" aria-label={t('About this team')}>
          <Card asChild>
            <section className="card" aria-labelledby="place-heading">
              <h2 id="place-heading">{t('Where it sits')}</h2>
              <dl className="details gap-above-small">
                <div>
                  <dt>{t('Inside')}</dt>
                  <dd>
                    {team.parent ? (
                      <Link href={`${base}/people/teams/${team.parent.id}`}>
                        {team.parent.name}
                      </Link>
                    ) : (
                      t('No parent team')
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{t('Teams inside it')}</dt>
                  <dd>
                    {team.teamsInside.length === 0 ? (
                      t('None')
                    ) : (
                      <ul className="list">
                        {team.teamsInside.map((inside) => (
                          <li key={inside.id}>
                            <Link href={`${base}/people/teams/${inside.id}`}>{inside.name}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </dd>
                </div>
              </dl>
            </section>
          </Card>
          {team.canManage && team.deletion && (
            <Card asChild>
              <section className="card" aria-labelledby="change-heading">
                <h2 id="change-heading">{t('Change this team')}</h2>
                <ClientWords key={team.name} t={t} areas={['rename']}>
                  <RenameForm
                    action={renameTeamAction}
                    organizationId={organizationId}
                    id={team.id}
                    version={team.name}
                    name={team.name}
                    label={t('Team name')}
                  />
                </ClientWords>
                <div className="divided">
                  <h3>{t('Delete this team')}</h3>
                  <ul>
                    {consequences(team.deletion, team.parent?.name ?? null, t).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <ConfirmForm
                    action={deleteTeamAction}
                    fields={
                      <>
                        <input type="hidden" name="organizationId" value={organizationId} />
                        <input type="hidden" name="id" value={team.id} />
                        <input type="hidden" name="impact" value={team.deletion.impact} />
                      </>
                    }
                    summary={t('Delete')}
                    summaryLabel={t('Delete {name}', { name: team.name })}
                    consequence={t('Delete {name} for good. This cannot be undone.', {
                      name: team.name,
                    })}
                    confirmLabel={t('Delete team')}
                  />
                </div>
              </section>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
