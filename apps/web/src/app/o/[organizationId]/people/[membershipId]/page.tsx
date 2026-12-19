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
import { getText, titled } from '@/server/language';
import { setManagerAction } from '@/server/relationship-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Person');

export default async function PersonPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; membershipId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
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
  const name = person.name;

  return (
    <>
      <BackLink href={`${base}/people`}>{t('People and teams')}</BackLink>
      <PageHead
        title={person.name}
        description={
          person.isMe
            ? t('This is how your colleagues see you here, plus your own address and private work.')
            : t('What they answer for and what is waiting on them, as far as you can see it.')
        }
      />
      <ErrorNotice code={error} t={t} />
      {!active && (
        <p className="notice" role="status">
          {t(
            '{name} no longer has access here. What they owned stays under their name until someone else takes it over.',
            { name },
          )}
        </p>
      )}
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="waiting-heading">
              <h2 id="waiting-heading">
                {person.isMe ? t('Waiting on you') : t('Waiting on {name}', { name })}
              </h2>
              {waiting === 0 ? (
                <Empty title={t('Nothing is waiting')}>
                  {person.isMe
                    ? t(
                        'Decisions somebody asked you for, and finished work only you can confirm, show here.',
                      )
                    : t(
                        'Decisions somebody asked {name} for, and finished work only {name} can confirm, show here.',
                        { name },
                      )}
                </Empty>
              ) : (
                <>
                  {person.decisions.length > 0 && (
                    <ul className="list" aria-label={t('Decisions to make')}>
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
                              {t.parts('Asked to decide, by {when} at the latest', {
                                when: formatDateTime(decision.expiresAt, t.language),
                              })}
                            </small>
                          </div>
                          <span className="badge attention">{t('Needs a decision')}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {person.toConfirm.length > 0 && (
                    <WorkLines
                      t={t}
                      base={base}
                      work={person.toConfirm}
                      showOwner={false}
                      showProject
                      label={t('Work being checked')}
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
                  <h2 id="owns-heading">{t('Responsible for')}</h2>
                  {person.openWork > person.work.length && (
                    <p>
                      {t.count(
                        person.openWork,
                        '{count} pieces of open work. The {listed} due soonest are listed.',
                        '{count} pieces of open work. The {listed} due soonest are listed.',
                        { listed: person.work.length },
                      )}
                    </p>
                  )}
                </div>
              </header>
              {person.work.length === 0 ? (
                <Empty title={t('No open work')}>
                  {person.isMe
                    ? t('Open work you own is listed here.')
                    : t('Open work they own, and you can see, is listed here.')}
                </Empty>
              ) : (
                <WorkLines
                  t={t}
                  base={base}
                  work={person.work}
                  showOwner={false}
                  showProject
                  label={t('Open work they own')}
                />
              )}
              {person.clients.length > 0 && (
                <>
                  <h3 className="gap-above-large">{t('Clients')}</h3>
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

        <aside className="stack" aria-label={t('About {name}', { name })}>
          <Card asChild>
            <section className="card" aria-labelledby="about-heading">
              <h2 id="about-heading">{t('About', undefined, 'person')}</h2>
              <dl className="details gap-above-small">
                <div>
                  <dt>{t('Access', undefined, 'role')}</dt>
                  <dd>
                    {t(ROLE_LABEL[person.role] ?? person.role)}
                    {!active && ` ${t('(no longer active)')}`}
                  </dd>
                </div>
                {person.email && (
                  <div>
                    <dt>{t('Email')}</dt>
                    <dd>{person.email}</dd>
                  </div>
                )}
                <div>
                  <dt>{t('Reports to')}</dt>
                  <dd>
                    <PersonLink
                      t={t}
                      base={base}
                      membershipId={person.manager?.membershipId}
                      name={person.manager?.name}
                      fallback={t('No manager set')}
                    />
                    {managerGone && (
                      <>
                        <br />
                        <small>{t('No longer active here')}</small>
                      </>
                    )}
                  </dd>
                </div>
                {person.reports.length > 0 && (
                  <div>
                    <dt>{t('Manages')}</dt>
                    <dd>
                      <ul className="list">
                        {person.reports.map((report) => (
                          <li key={report.membershipId}>
                            <PersonLink
                              t={t}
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
                  <dt>{person.seesAllTeams ? t('Teams') : t('Teams you share')}</dt>
                  <dd>
                    {person.teams.length === 0 ? (
                      t('None')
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
                <h2 id="manager-heading">{t('Manager')}</h2>
                <p className="muted">
                  {person.isMe
                    ? t(
                        'When you start a workflow that asks for your manager’s approval, it goes to this person. It gives nobody access to anything.',
                      )
                    : t(
                        'When {name} starts a workflow that asks for their manager’s approval, it goes to this person. It gives nobody access to anything.',
                        { name },
                      )}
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
                    {t('Reports to')}
                    <NativeSelect
                      name="managerMembershipId"
                      defaultValue={managerGone ? '' : (person.manager?.membershipId ?? '')}
                    >
                      <option value="">{t('No manager')}</option>
                      {managers.map((other) => (
                        <option key={other.membershipId} value={other.membershipId}>
                          {personLabel(other)}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                  <div>
                    <SubmitButton className="secondary">{t('Save manager')}</SubmitButton>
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
