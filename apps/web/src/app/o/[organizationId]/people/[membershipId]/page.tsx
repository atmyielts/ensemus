import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { getPersonPage, listDirectory } from '@ensemus/application';
import Link from 'next/link';
import { PersonLink, WorkLines } from '@/components/relationship-parts';
import { SubmitButton } from '@/components/submit-button';
import {
  BackLink,
  Empty,
  ErrorNotice,
  formatDateTime,
  PageHead,
  personLabel,
} from '@/components/ui';
import { ROLE_LABEL } from '@/lib/relationship-view';
import { setManagerAction } from '@/server/relationship-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Person | Ensemus' };

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; membershipId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { organizationId, membershipId } = await params;
  const { error } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const person = await orNotFound(getPersonPage(database, context, membershipId));
  const base = `/o/${organizationId}`;
  const active = person.status === 'active';
  const managers = person.canSetManager
    ? (await listDirectory(database, context)).filter(
        (other) => other.status === 'active' && other.membershipId !== person.membershipId,
      )
    : [];
  // Someone who left is still named here, so clearing or replacing them is a choice and not a surprise.
  const managerGone = person.manager !== null && person.manager.status !== 'active';
  const waiting = person.decisions.length + person.toConfirm.length;
  const who = person.isMe ? 'you' : person.name;

  return (
    <>
      <BackLink href={`${base}/people`}>People and teams</BackLink>
      <PageHead
        title={person.name}
        description={
          person.isMe
            ? 'This is how your colleagues see you here, plus your own address and private work.'
            : 'What they answer for and what is waiting on them, as far as you can see it.'
        }
      />
      <ErrorNotice code={error} />
      {!active && (
        <p className="notice" role="status">
          {person.name} no longer has access here. What they owned stays under their name until
          someone else takes it over.
        </p>
      )}
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="waiting-heading">
              <h2 id="waiting-heading">Waiting on {who}</h2>
              {waiting === 0 ? (
                <Empty title="Nothing is waiting">
                  Decisions somebody asked {who} for, and finished work only {who} can confirm, show
                  here.
                </Empty>
              ) : (
                <>
                  {person.decisions.length > 0 && (
                    <ul className="list" aria-label="Decisions to make">
                      {person.decisions.map((decision) => (
                        <li key={decision.id}>
                          <div>
                            <Link
                              href={
                                person.isMe
                                  ? `${base}/approvals/${decision.id}`
                                  : `${base}/work/${decision.workUnitId}`
                              }
                            >
                              {decision.workTitle}
                            </Link>
                            <br />
                            <small>
                              Asked to decide, by {formatDateTime(decision.expiresAt)} at the latest
                            </small>
                          </div>
                          <span className="badge attention">Needs a decision</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {person.toConfirm.length > 0 && (
                    <WorkLines
                      base={base}
                      work={person.toConfirm}
                      showOwner={false}
                      showProject
                      label="Work being checked"
                    />
                  )}
                </>
              )}
            </section>
          </Card>
          <Card asChild>
            <section className="card" aria-labelledby="owns-heading">
              <header className="section-heading">
                <div>
                  <h2 id="owns-heading">Responsible for</h2>
                  {person.openWork > person.work.length && (
                    <p>
                      {person.openWork} pieces of open work. The {person.work.length} due soonest
                      are listed.
                    </p>
                  )}
                </div>
              </header>
              {person.work.length === 0 ? (
                <Empty title="No open work">
                  Open work {person.isMe ? 'you own' : 'they own, and you can see,'} is listed here.
                </Empty>
              ) : (
                <WorkLines
                  base={base}
                  work={person.work}
                  showOwner={false}
                  showProject
                  label="Open work they own"
                />
              )}
              {person.clients.length > 0 && (
                <>
                  <h3 className="gap-above-large">Clients</h3>
                  <ul className="list">
                    {person.clients.map((client) => (
                      <li key={client.id}>
                        <Link href={`${base}/clients/${client.id}`}>{client.displayName}</Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </Card>
        </div>

        <aside className="stack" aria-label={`About ${person.name}`}>
          <Card asChild>
            <section className="card" aria-labelledby="about-heading">
              <h2 id="about-heading">About</h2>
              <dl className="details gap-above-small">
                <div>
                  <dt>Access</dt>
                  <dd>
                    {ROLE_LABEL[person.role] ?? person.role}
                    {!active && ' (no longer active)'}
                  </dd>
                </div>
                {person.email && (
                  <div>
                    <dt>Email</dt>
                    <dd>{person.email}</dd>
                  </div>
                )}
                <div>
                  <dt>Reports to</dt>
                  <dd>
                    <PersonLink
                      base={base}
                      membershipId={person.manager?.membershipId}
                      name={person.manager?.name}
                      fallback="No manager set"
                    />
                    {managerGone && (
                      <>
                        <br />
                        <small>No longer active here</small>
                      </>
                    )}
                  </dd>
                </div>
                {person.reports.length > 0 && (
                  <div>
                    <dt>Manages</dt>
                    <dd>
                      <ul className="list">
                        {person.reports.map((report) => (
                          <li key={report.membershipId}>
                            <PersonLink
                              base={base}
                              membershipId={report.membershipId}
                              name={report.name}
                            />
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{person.seesAllTeams ? 'Teams' : 'Teams you share'}</dt>
                  <dd>
                    {person.teams.length === 0 ? (
                      'None'
                    ) : (
                      <ul className="list">
                        {person.teams.map((team) => (
                          <li key={team.id}>
                            <Link href={`${base}/people/teams/${team.id}`}>{team.name}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </dd>
                </div>
              </dl>
            </section>
          </Card>
          {person.canSetManager && (
            <Card asChild>
              <section className="card" aria-labelledby="manager-heading">
                <h2 id="manager-heading">Manager</h2>
                <p className="muted">
                  When {person.isMe ? 'you start' : `${person.name} starts`} a workflow that asks
                  for {person.isMe ? 'your' : 'their'} manager’s approval, it goes to this person.
                  It gives nobody access to anything.
                </p>
                <form
                  key={person.manager?.membershipId ?? 'none'}
                  className="fields gap-above"
                  action={setManagerAction}
                >
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <input type="hidden" name="id" value={person.membershipId} />
                  <input
                    type="hidden"
                    name="expectedManagerId"
                    value={person.manager?.membershipId ?? ''}
                  />
                  <Label>
                    Reports to
                    <NativeSelect
                      name="managerMembershipId"
                      defaultValue={managerGone ? '' : (person.manager?.membershipId ?? '')}
                    >
                      <option value="">No manager</option>
                      {managers.map((other) => (
                        <option key={other.membershipId} value={other.membershipId}>
                          {personLabel(other)}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                  <div>
                    <SubmitButton className="secondary">Save manager</SubmitButton>
                  </div>
                </form>
              </section>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
