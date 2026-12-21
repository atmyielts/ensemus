import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';
import { randomUUID } from 'node:crypto';
import {
  listDirectory,
  listInvitations,
  listTeams,
  listWorkWithDisabledOwner,
} from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ConfirmForm } from '@/components/confirm-form';
import { InviteForm } from '@/components/invite-form';
import { ListSearch } from '@/components/list-search';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, Empty, ErrorNotice, formatDate, PageHead, StatusBadge } from '@/components/ui';
import { ClientWords } from '@/components/client-words';
import { peopleCount, ROLE_LABEL } from '@/lib/relationship-view';
import { phrase, type Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import {
  addTeamMemberAction,
  confirmInvitationAction,
  createTeamAction,
  disableMemberAction,
  recoverWorkOwnerAction,
  removeTeamMemberAction,
  restoreMemberAction,
  revokeInvitationAction,
  setRoleAction,
  setTeamParentAction,
} from '@/server/work-actions';

export const generateMetadata = titled('People and teams');

/** The first letter of a name, for the circle beside it. The same rule as the account circle. */
const initialOf = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? '?';

type Team = Awaited<ReturnType<typeof listTeams>>[number];
type Candidate = { membershipId: string; name: string };

/** The team, and every team under it: none of them can become its parent without making a loop. */
function withDescendants(teams: Team[], id: string): Set<string> {
  const found = new Set([id]);
  for (let grew = true; grew;) {
    grew = false;
    for (const team of teams) {
      if (team.parentId && found.has(team.parentId) && !found.has(team.id)) {
        found.add(team.id);
        grew = true;
      }
    }
  }
  return found;
}

function TeamTree({
  t,
  teams,
  parentId,
  organizationId,
  candidates,
  canManage,
}: {
  t: Text;
  teams: Team[];
  parentId: string | null;
  organizationId: string;
  candidates: Candidate[];
  canManage: boolean;
}) {
  const level = teams.filter((team) => team.parentId === parentId);
  if (level.length === 0) return null;
  return (
    <ul className={parentId ? 'list team-list nested' : 'list team-list'}>
      {level.map((team) => {
        const onTeam = new Set(team.members.map((member) => member.membershipId));
        const available = candidates.filter((member) => !onTeam.has(member.membershipId));
        const below = withDescendants(teams, team.id);
        const parents = teams.filter((other) => !below.has(other.id));
        const canAdd = canManage && available.length > 0;
        const canMove = canManage && (parents.length > 0 || team.parentId !== null);
        const fields = (
          <>
            <input type="hidden" name="organizationId" value={organizationId} />
            <input type="hidden" name="teamId" value={team.id} />
          </>
        );
        return (
          <li key={team.id} className="block">
            <div className="team-head">
              <strong>
                <Link href={`/o/${organizationId}/people/teams/${team.id}`}>{team.name}</Link>
              </strong>
              {team.membersHidden ? (
                <small>
                  {peopleCount(team.memberCount, t)}.{' '}
                  {t('Who is on a team is shown to the people on it, and to owners and admins.')}
                </small>
              ) : (
                team.members.length === 0 && (
                  <small>
                    {canManage
                      ? t('Nobody on it yet. Add the first person below.')
                      : t('Nobody on it yet.')}
                  </small>
                )
              )}
            </div>
            {!team.membersHidden && team.members.length > 0 && (
              <ul className="team-members" aria-label={t('People on {team}', { team: team.name })}>
                {team.members.map((member) => (
                  <li key={member.membershipId}>
                    <span className="person-avatar small" aria-hidden="true">
                      {initialOf(member.name)}
                    </span>
                    <Link href={`/o/${organizationId}/people/${member.membershipId}`}>
                      {member.name}
                    </Link>
                    {canManage && (
                      <form action={removeTeamMemberAction}>
                        {fields}
                        <input type="hidden" name="membershipId" value={member.membershipId} />
                        <SubmitButton
                          className="ghost"
                          label={t('Remove {name} from {team}', {
                            name: member.name,
                            team: team.name,
                          })}
                        >
                          {t('Remove')}
                        </SubmitButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {(canAdd || canMove) && (
              <div className="team-controls">
                {canAdd && (
                  <form className="inline-form" action={addTeamMemberAction}>
                    {fields}
                    <Label>
                      {t('Add to {team}', { team: team.name })}
                      <NativeSelect name="membershipId" required defaultValue="">
                        <option value="" disabled>
                          {t('Choose a person')}
                        </option>
                        {available.map((member) => (
                          <option key={member.membershipId} value={member.membershipId}>
                            {member.name}
                          </option>
                        ))}
                      </NativeSelect>
                    </Label>
                    <SubmitButton
                      className="secondary"
                      label={t('Add to {team}', { team: team.name })}
                    >
                      {t('Add')}
                    </SubmitButton>
                  </form>
                )}
                {canMove && (
                  <form className="inline-form" action={setTeamParentAction}>
                    {fields}
                    <Label>
                      {t('Move {team} under', { team: team.name })}
                      <NativeSelect name="parentId" defaultValue={team.parentId ?? ''}>
                        <option value="">{t('No parent team')}</option>
                        {parents.map((other) => (
                          <option key={other.id} value={other.id}>
                            {other.name}
                          </option>
                        ))}
                      </NativeSelect>
                    </Label>
                    <SubmitButton
                      className="secondary"
                      label={t('Move {team}', { team: team.name })}
                    >
                      {t('Move')}
                    </SubmitButton>
                  </form>
                )}
              </div>
            )}
            <TeamTree
              t={t}
              teams={teams}
              parentId={team.id}
              organizationId={organizationId}
              candidates={candidates}
              canManage={canManage}
            />
          </li>
        );
      })}
    </ul>
  );
}

function invitationState(invitation: {
  acceptedAt: Date | null;
  revokedAt: Date | null;
  claimedAt: Date | null;
  expiresAt: Date;
}) {
  if (invitation.acceptedAt) return phrase('Accepted');
  if (invitation.revokedAt) return phrase('Withdrawn');
  if (invitation.expiresAt.getTime() <= Date.now()) return phrase('Expired');
  if (invitation.claimedAt) return phrase('Asking to join');
  return phrase('Waiting');
}

type Invitation = Awaited<ReturnType<typeof listInvitations>>[number];

function InvitationList({
  t,
  invitations,
  org,
}: {
  t: Text;
  invitations: Invitation[];
  org: ReactNode;
}) {
  return (
    <ul className="list people-list">
      {invitations.map((invitation) => {
        const state = invitationState(invitation);
        const open = state === 'Waiting' || state === 'Asking to join';
        const role = t(ROLE_LABEL[invitation.role] ?? invitation.role);
        return (
          <li key={invitation.id} className="block">
            <div className="person">
              <span className="person-avatar" aria-hidden="true">
                {initialOf(invitation.email)}
              </span>
              <span className="person-who">
                <span className="person-name">{invitation.email}</span>
                <small>
                  {open
                    ? t('Invited as {role}, open until {date}', {
                        role,
                        date: formatDate(invitation.expiresAt, t.language),
                      })
                    : t('Invited as {role}', { role })}
                </small>
              </span>
              <span className="person-access">
                <span className={`badge ${open ? 'attention' : ''}`}>{t(state)}</span>
                {state === 'Asking to join' && (
                  <ConfirmForm
                    action={confirmInvitationAction}
                    fields={
                      <>
                        {org}
                        <input type="hidden" name="invitationId" value={invitation.id} />
                      </>
                    }
                    tone="plain"
                    summary={t('Let them join')}
                    summaryLabel={t('Let them join: {email}', { email: invitation.email })}
                    consequence={t(
                      'Let {email} join. Someone holding this link signed in with this address, but nothing has proven the address is theirs. Only confirm if you have checked with them.',
                      { email: invitation.email },
                    )}
                    confirmLabel={t('Let them join')}
                    confirmFullLabel={t('Let them join: {email}', { email: invitation.email })}
                  />
                )}
                {open && (
                  <form action={revokeInvitationAction}>
                    {org}
                    <input type="hidden" name="invitationId" value={invitation.id} />
                    <SubmitButton
                      className="ghost"
                      label={t('Withdraw the invitation for {email}', { email: invitation.email })}
                    >
                      {t('Withdraw')}
                    </SubmitButton>
                  </form>
                )}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default async function PeoplePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string; show?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, notice, show: asked } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const canManage = can(context.role, 'member.manage');
  const canInvite = can(context.role, 'member.invite');
  // One list at a time (ADR-084). Each has an address of its own, and works without scripts.
  const show = asked === 'teams' || (asked === 'invitations' && canInvite) ? asked : 'people';
  const canManageTeams = can(context.role, 'team.manage');
  const seesEmail = can(context.role, 'member.view_email');
  const [members, teams, invitations, ownerless] = await Promise.all([
    listDirectory(database, context),
    listTeams(database, context),
    canInvite ? listInvitations(database, context) : [],
    canManage ? listWorkWithDisabledOwner(database, context) : { visible: [], hidden: [] },
  ]);

  const iAmOwner = context.role === 'owner';
  const activeOwners = members.filter((m) => m.role === 'owner' && m.status === 'active');
  // Only an owner can change an owner, and an organization has to keep at least one.
  const canChange = (member: (typeof members)[number]) =>
    canManage &&
    member.status === 'active' &&
    (iAmOwner || member.role !== 'owner') &&
    !(member.role === 'owner' && activeOwners.length === 1);
  // The same rank as disabling. A directory or a full plan is told by the service.
  const canRestore = (member: (typeof members)[number]) =>
    canManage && member.status === 'disabled' && (iAmOwner || member.role !== 'owner');
  const roleChoices = iAmOwner ? ['owner', 'admin', 'member'] : ['admin', 'member'];
  const org = <input type="hidden" name="organizationId" value={organizationId} />;
  const teamCandidates = members.filter((member) => member.status === 'active');
  const isOpen = (invitation: Invitation) => {
    const state = invitationState(invitation);
    return state === 'Waiting' || state === 'Asking to join';
  };
  const open = invitations.filter(isOpen);
  const past = invitations.filter((invitation) => !isOpen(invitation));

  return (
    <>
      <PageHead
        title={t('People and teams')}
        description={t(
          'Everyone in your organization, what they can do here, and the teams they work in.',
        )}
        tab={`/o/${organizationId}/people${show === 'people' ? '' : `?show=${show}`}`}
        actions={
          canInvite &&
          show !== 'invitations' && (
            <ActionLink href={`/o/${organizationId}/people?show=invitations`}>
              {t('Invite someone')}
            </ActionLink>
          )
        }
      />
      <ErrorNotice code={error} t={t} />
      {/* The same words every time. Saying it only when it is so would tell of work hidden from the reader. */}
      {notice === 'restored' && (
        <p className="notice good" role="status">
          {t(
            'They are back and can sign in again. Repeating work that only they can see, if they have any, was left as it was. Ask them to check it.',
          )}
        </p>
      )}
      <div className="stack" hidden={show !== 'people'}>
        <Card asChild>
          <section className="card" aria-labelledby="members-heading">
            <header className="section-heading">
              <div>
                <h2 id="members-heading">{t('Members')}</h2>
                <p>
                  {t(
                    'Owners look after the whole organization, including billing and who else is an owner. Admins invite people and set up teams, clients and connections. Members do their own work and see what is shared with them.',
                  )}
                </p>
                {!seesEmail && <p>{t('Email addresses are only shown to owners and admins.')}</p>}
              </div>
            </header>
            <ListSearch
              className="list people-list"
              label={t('Find a person')}
              nothing={t('Nobody here has that name.')}
              rows={members.map((member) => ({
                key: member.membershipId,
                words: `${member.name} ${seesEmail ? member.email : ''}`,
                row: (
                  <li key={member.membershipId} className="block">
                    <div className="person">
                      <span className="person-avatar" aria-hidden="true">
                        {initialOf(member.name)}
                      </span>
                      <span className="person-who">
                        <span className="person-name">
                          <Link href={`/o/${organizationId}/people/${member.membershipId}`}>
                            {member.name}
                          </Link>
                          {member.membershipId === context.membershipId && (
                            <>
                              {' '}
                              <small>{t('(you)')}</small>
                            </>
                          )}
                        </span>
                        {seesEmail && <small className="email">{member.email}</small>}
                      </span>
                      <div className="person-access">
                        {member.status !== 'active' && (
                          <span className="badge">{t('Disabled', undefined, 'person')}</span>
                        )}
                        {canManage && canChange(member) ? (
                          <>
                            <form className="access-form" action={setRoleAction}>
                              {org}
                              <input
                                type="hidden"
                                name="membershipId"
                                value={member.membershipId}
                              />
                              <NativeSelect
                                name="role"
                                defaultValue={member.role}
                                aria-label={t('Access for {name}', { name: member.name })}
                              >
                                {roleChoices.map((role) => (
                                  <option key={role} value={role}>
                                    {t(ROLE_LABEL[role] ?? role)}
                                  </option>
                                ))}
                              </NativeSelect>
                              <SubmitButton
                                className="secondary"
                                label={t('Save access for {name}', { name: member.name })}
                              >
                                {t('Save')}
                              </SubmitButton>
                            </form>
                            {/* Disabling yourself would lock you out at once. */}
                            {member.membershipId !== context.membershipId && (
                              <ConfirmForm
                                action={disableMemberAction}
                                fields={
                                  <>
                                    {org}
                                    <input
                                      type="hidden"
                                      name="membershipId"
                                      value={member.membershipId}
                                    />
                                  </>
                                }
                                summary={t('Disable', undefined, 'person')}
                                summaryLabel={t('Disable {name}', { name: member.name }, 'person')}
                                consequence={t(
                                  'Disable {name} now. They lose access on their next click, the invitations they made stop working, and open reviews they were asked for close.',
                                  { name: member.name },
                                )}
                                confirmLabel={t('Disable', undefined, 'person')}
                              />
                            )}
                          </>
                        ) : (
                          <span className="person-role">
                            <span>{t(ROLE_LABEL[member.role] ?? member.role)}</span>
                            {canManage && member.status === 'active' && (
                              <small>
                                {member.role === 'owner' && activeOwners.length === 1
                                  ? t('The only owner, so this stays as it is')
                                  : t('Only an owner can change this')}
                              </small>
                            )}
                          </span>
                        )}
                        {canRestore(member) && (
                          <ConfirmForm
                            action={restoreMemberAction}
                            fields={
                              <>
                                {org}
                                <input
                                  type="hidden"
                                  name="membershipId"
                                  value={member.membershipId}
                                />
                              </>
                            }
                            tone="plain"
                            summary={t('Bring back')}
                            summaryLabel={t('Bring back {name}', { name: member.name })}
                            consequence={t(
                              'Give {name} access again as {role}, with the teams and work they had. They are signed out everywhere and sign in again. Their API keys stay off, and their rules and repeating work wait until someone turns them on.',
                              {
                                name: member.name,
                                role: t(ROLE_LABEL[member.role] ?? member.role),
                              },
                            )}
                            confirmLabel={t('Bring back')}
                            confirmFullLabel={t('Bring back {name}', { name: member.name })}
                          />
                        )}
                      </div>
                    </div>
                  </li>
                ),
              }))}
            />
          </section>
        </Card>

        {ownerless.visible.length + ownerless.hidden.length > 0 && (
          <Card asChild>
            <section className="card" aria-labelledby="ownerless-heading">
              <header className="section-heading">
                <div>
                  <h2 id="ownerless-heading">{t('Work whose owner was disabled')}</h2>
                  <p>{t('Each of these needs someone new to answer for it.')}</p>
                </div>
              </header>
              <ul className="list">
                {ownerless.visible.map((work) => (
                  <li key={work.id}>
                    <Link href={`/o/${organizationId}/work/${work.id}`}>{work.title}</Link>
                    <StatusBadge status={work.status} t={t} />
                  </li>
                ))}
                {ownerless.hidden.map((work) => (
                  <li key={work.id} className="block">
                    <div className="spread">
                      <span>
                        {t('Restricted work nobody active can open')}
                        <br />
                        <small className="technical-reference">
                          {t('Reference {id}', { id: work.id })}
                        </small>
                      </span>
                      <StatusBadge status={work.status} t={t} />
                    </div>
                    <div className="gap-above-small">
                      <ConfirmForm
                        action={recoverWorkOwnerAction}
                        fields={
                          <>
                            {org}
                            <input type="hidden" name="id" value={work.id} />
                            <input type="hidden" name="version" value={work.version} />
                          </>
                        }
                        tone="plain"
                        summary={t('Choose a new owner')}
                        summaryLabel={t('Choose a new owner for restricted work {id}', {
                          id: work.id,
                        })}
                        consequence={t(
                          'Make this person its accountable owner. Nobody active can open this work now. They will be able to read everything in it, and you will not, unless you choose yourself. This goes in the audit log, and any other owners are told.',
                        )}
                        confirmLabel={t('Make them the owner')}
                      >
                        <Label>
                          {t('New owner')}
                          <NativeSelect name="membershipId" required defaultValue="">
                            <option value="" disabled>
                              {t('Choose a person')}
                            </option>
                            {teamCandidates.map((member) => (
                              <option key={member.membershipId} value={member.membershipId}>
                                {member.name}
                              </option>
                            ))}
                          </NativeSelect>
                        </Label>
                      </ConfirmForm>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </Card>
        )}
      </div>
      <div hidden={show !== 'invitations'}>
        {canInvite && (
          <Card asChild>
            <section className="card" aria-labelledby="invite-heading">
              <header className="section-heading">
                <div>
                  <h2 id="invite-heading">{t('Invite someone')}</h2>
                  <p>
                    {t(
                      'Enter their email address and choose what they can do. Ensemus makes a private link for you to send them, and they join when they open it.',
                    )}
                  </p>
                </div>
              </header>
              <ClientWords t={t} areas={['invite']}>
                <InviteForm organizationId={organizationId} />
              </ClientWords>
              {open.length > 0 && (
                <div className="divided">
                  <h3>{t('Waiting for an answer', undefined, 'invitations')}</h3>
                  <InvitationList t={t} invitations={open} org={org} />
                </div>
              )}
              {past.length > 0 && (
                <details className={open.length > 0 ? 'gap-above' : 'divided'}>
                  <summary>{t('Past invitations ({count})', { count: past.length })}</summary>
                  <InvitationList t={t} invitations={past} org={org} />
                </details>
              )}
            </section>
          </Card>
        )}
      </div>
      <div hidden={show !== 'teams'}>
        <Card asChild>
          <section className="card" aria-labelledby="teams-heading">
            <header className="section-heading">
              <div>
                <h2 id="teams-heading">{t('Teams')}</h2>
                <p>{t('Teams show who works together. A team can sit inside a larger one.')}</p>
              </div>
            </header>
            {teams.length === 0 ? (
              <Empty title={t('No teams yet')}>
                {canManageTeams
                  ? t('Create the first one below, then add the people who work in it.')
                  : t('An owner or admin can create them.')}
              </Empty>
            ) : (
              <TeamTree
                t={t}
                teams={teams}
                parentId={null}
                organizationId={organizationId}
                candidates={teamCandidates}
                canManage={canManageTeams}
              />
            )}
            {canManageTeams && (
              <form className="inline-form divided" action={createTeamAction}>
                {org}
                <input type="hidden" name="requestKey" value={randomUUID()} />
                <Label>
                  {t('Team name')}
                  <Input name="name" required maxLength={200} autoComplete="off" />
                </Label>
                {teams.length > 0 && (
                  <Label>
                    {t('Inside another team (optional)')}
                    <NativeSelect name="parentId" defaultValue="">
                      <option value="">{t('No parent team')}</option>
                      {teams.map((team) => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                )}
                <SubmitButton className="secondary">{t('Create team')}</SubmitButton>
              </form>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
