import { Card } from '@/components/ui/card';
import { getTeamPage, type TeamDeletion } from '@ensemus/application';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { PersonLink } from '@/components/relationship-parts';
import { RenameForm } from '@/components/rename-form';
import { ActionLink, BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { countOf, peopleCount, sentenceOfNames } from '@/lib/relationship-view';
import { deleteTeamAction, renameTeamAction } from '@/server/relationship-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Team | Ensemus' };

/** What deleting it does, one line for each thing it touches, and nothing about things it does not. */
function consequences(deletion: TeamDeletion, parent: string | null): string[] {
  const { members, teamsInside, sharedDocuments, facts } = deletion;
  return [
    members > 0
      ? `${peopleCount(members)} will no longer be on it. They stay in the workspace.`
      : 'Nobody is on it.',
    ...(teamsInside.length > 0
      ? [
          `${sentenceOfNames(teamsInside)} will move ${parent ? `under ${parent}` : 'to the top, with no parent team'}.`,
        ]
      : []),
    ...(sharedDocuments > 0
      ? [
          `${countOf(sharedDocuments, 'document is', 'documents are')} shared with it. Anyone who can read ${sharedDocuments === 1 ? 'it' : 'them'} only through this team will no longer be able to.`,
        ]
      : []),
    ...(facts > 0
      ? [`${countOf(facts, 'fact', 'facts')} recorded about it will no longer be shown.`]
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
  const { organizationId, teamId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const team = await orNotFound(getTeamPage(database, context, teamId));
  const base = `/o/${organizationId}`;

  return (
    <>
      <BackLink href={`${base}/people`}>People and teams</BackLink>
      <PageHead
        title={team.name}
        description={
          team.parent ? `A team inside ${team.parent.name}.` : 'Who works together on this team.'
        }
        actions={
          team.canManage && (
            <ActionLink href={`${base}/people#teams-heading`} variant="secondary">
              Add or move people
            </ActionLink>
          )
        }
      />
      <ErrorNotice code={error} />
      {team.mirrored && (
        <p className="notice" role="status">
          This team comes from a Google or Microsoft group. Who is on it, its name and whether it
          exists are decided there, and changes arrive here by themselves.
        </p>
      )}
      <div className="detail-layout">
        <Card asChild>
          <section className="card" aria-labelledby="members-heading">
            <h2 id="members-heading">People</h2>
            {team.membersHidden ? (
              <p className="muted">
                {peopleCount(team.memberCount)}. Who is on a team is shown to the people on it, and
                to owners and admins.
              </p>
            ) : team.members.length === 0 ? (
              <Empty
                title="Nobody on it yet"
                action={
                  team.canManage && (
                    <ActionLink href={`${base}/people#teams-heading`} variant="secondary">
                      Add the first person
                    </ActionLink>
                  )
                }
              >
                {team.canManage
                  ? 'People are added to teams on the People and teams page.'
                  : 'An owner or admin can add people.'}
              </Empty>
            ) : (
              <ul className="list">
                {team.members.map((member) => (
                  <li key={member.membershipId}>
                    <PersonLink base={base} membershipId={member.membershipId} name={member.name} />
                    {member.status !== 'active' && <small>No longer active here</small>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Card>

        <aside className="stack" aria-label="About this team">
          <Card asChild>
            <section className="card" aria-labelledby="place-heading">
              <h2 id="place-heading">Where it sits</h2>
              <dl className="details gap-above-small">
                <div>
                  <dt>Inside</dt>
                  <dd>
                    {team.parent ? (
                      <Link href={`${base}/people/teams/${team.parent.id}`}>
                        {team.parent.name}
                      </Link>
                    ) : (
                      'No parent team'
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Teams inside it</dt>
                  <dd>
                    {team.teamsInside.length === 0 ? (
                      'None'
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
                <h2 id="change-heading">Change this team</h2>
                <details className="gap-above-small">
                  <summary>Rename</summary>
                  <div className="gap-above">
                    <RenameForm
                      key={team.name}
                      action={renameTeamAction}
                      organizationId={organizationId}
                      id={team.id}
                      version={team.name}
                      name={team.name}
                      label="Team name"
                    />
                  </div>
                </details>
                <div className="divided">
                  <h3>Delete this team</h3>
                  <ul>
                    {consequences(team.deletion, team.parent?.name ?? null).map((line) => (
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
                    summary="Delete"
                    summaryLabel={`Delete ${team.name}`}
                    consequence={`Delete ${team.name} for good. This cannot be undone.`}
                    confirmLabel="Delete team"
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
