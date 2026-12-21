import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { getClientPage, listDirectory, previewClientChange } from '@ensemus/application';
import Link from 'next/link';
import { ConfirmAccessChange, PersonLink, WorkLines } from '@/components/relationship-parts';
import { RenameForm } from '@/components/rename-form';
import { SubmitButton } from '@/components/submit-button';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  Empty,
  ErrorNotice,
  formatDateTime,
  PageHead,
  personLabel,
} from '@/components/ui';
import {
  CLIENT_SEEN_BY,
  CLIENT_VISIBILITY_CHOICES,
  peopleCount,
  sentenceOfNames,
  visibilityLabel,
} from '@/lib/relationship-view';
import {
  archiveClientAction,
  changeClientOwnerAction,
  changeClientVisibilityAction,
  renameClientAction,
} from '@/server/relationship-actions';
import { previewOf } from '@/server/access-preview';
import { orNotFound, requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { phrase } from '@/lib/text';
import { ClientWords } from '@/components/client-words';

export const generateMetadata = titled('Client');

export default async function ClientPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; clientId: string }>;
  searchParams: Promise<{ error?: string; see?: string; owner?: string }>;
}) {
  const t = await getText();
  const { organizationId, clientId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const page = await orNotFound(getClientPage(database, context, clientId));
  const { client, owner, canManage, canAssignOwner } = page;
  const base = `/o/${organizationId}`;
  const path = `${base}/clients/${client.id}`;
  const archived = client.archivedAt !== null;
  const newOwners = canAssignOwner
    ? (await listDirectory(database, context)).filter(
        (person) => person.status === 'active' && person.membershipId !== owner?.membershipId,
      )
    : [];

  const see = CLIENT_VISIBILITY_CHOICES.find(
    (choice) => choice.value === query.see && choice.value !== client.classification,
  )?.value;
  const nextOwner = newOwners.find((person) => person.membershipId === query.owner);
  const seeChange =
    canManage && see
      ? await previewOf(
          previewClientChange(database, context, { clientId: client.id, classification: see }),
        )
      : null;
  const ownerChange = nextOwner
    ? await previewOf(
        previewClientChange(database, context, {
          clientId: client.id,
          ownerMembershipId: nextOwner.membershipId,
        }),
      )
    : null;
  const previewError = [seeChange, ownerChange].find((value) => typeof value === 'string');
  const hidden = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="id" value={client.id} />
      <input type="hidden" name="version" value={client.version} />
    </>
  );
  const linked = page.sources.length + page.people.length + page.teams.length > 0;

  return (
    <>
      <BackLink href={`${base}/clients`}>{t('Clients and projects')}</BackLink>
      <PageHead
        title={client.displayName}
        description={t(
          'Its projects, the work going on for it, and what your company knows about it.',
        )}
        actions={
          canManage && (
            <ActionLink href={`${path}/access`} variant="secondary">
              {t('Choose named people')}
            </ActionLink>
          )
        }
      />
      <ErrorNotice code={query.error ?? previewError} t={t} />
      {client.archivedAt && (
        <p className="notice" role="status">
          {t.parts(
            'This client was archived on {when}. It is left out of lists and choices, and everything it holds can still be read here.',
            { when: formatDateTime(client.archivedAt, t.language) },
          )}
          {canManage && ` ${t('You can bring it back below.')}`}
        </p>
      )}
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="work-heading">
              <header className="section-heading">
                <div>
                  <h2 id="work-heading">{t('Work going on now')}</h2>
                  <p>
                    {page.openWork > page.work.length
                      ? t.count(
                          page.openWork,
                          '1 piece of work you can see are open. The {listed} due soonest are listed.',
                          '{count} pieces of work you can see are open. The {listed} due soonest are listed.',
                          { listed: page.work.length },
                        )
                      : t(
                          'Open work in its projects that you can see, with what is due soonest first.',
                        )}
                  </p>
                </div>
              </header>
              {page.work.length === 0 ? (
                <Empty
                  title={t('Nothing open right now')}
                  action={
                    !archived &&
                    page.projects.some((project) => !project.archivedAt) && (
                      <ActionLink
                        href={`${base}/work/new?project=${page.projects.find((project) => !project.archivedAt)?.id}`}
                        variant="secondary"
                      >
                        {t('Start some work')}
                      </ActionLink>
                    )
                  }
                >
                  {t('Work appears here once it is put in one of this client’s projects.')}
                </Empty>
              ) : (
                <WorkLines t={t} base={base} work={page.work} showProject label={t('Open work')} />
              )}
            </section>
          </Card>

          <Card asChild>
            <section className="card" aria-labelledby="projects-heading">
              <h2 id="projects-heading">{t('Projects')}</h2>
              {page.projects.length === 0 ? (
                <Empty
                  title={t('No projects yet')}
                  action={
                    !archived && (
                      <ActionLink
                        href={`${base}/clients?client=${clientId}#projects-heading`}
                        variant="secondary"
                      >
                        {t('Add a project')}
                      </ActionLink>
                    )
                  }
                >
                  {t('A project groups the work for one job you do for this client.')}
                </Empty>
              ) : (
                <ul className="list">
                  {page.projects.map((project) => (
                    <li key={project.id}>
                      <Link href={`${base}/projects/${project.id}`}>{project.name}</Link>
                      <small>
                        {project.archivedAt
                          ? t('Archived')
                          : project.openWork === 0
                            ? t('Nothing open')
                            : t('{count} open', { count: project.openWork })}
                      </small>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </Card>

          <Card asChild>
            <section className="card" aria-labelledby="linked-heading">
              <h2 id="linked-heading">{t('Documents and people linked to it')}</h2>
              {!linked ? (
                <Empty title={t('Nothing linked yet')}>
                  {t(
                    'Documents, people and teams show here once company knowledge connects them to this client.',
                  )}
                </Empty>
              ) : (
                <dl className="details gap-above-small">
                  {page.sources.length > 0 && (
                    <div>
                      <dt>{t('Documents')}</dt>
                      <dd>
                        <ul className="list">
                          {page.sources.map((source) => (
                            <li key={source.id}>
                              <Link href={`${base}/knowledge/sources/${source.id}`}>
                                {source.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}
                  {page.people.length > 0 && (
                    <div>
                      <dt>{t('People')}</dt>
                      <dd>
                        <ul className="list">
                          {page.people.map((person) => (
                            <li key={person.id}>
                              <PersonLink
                                base={base}
                                membershipId={person.id}
                                name={person.label}
                                fallback={t('Unknown')}
                              />
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}
                  {page.teams.length > 0 && (
                    <div>
                      <dt>{t('Teams')}</dt>
                      <dd>
                        <ul className="list">
                          {page.teams.map((team) => (
                            <li key={team.id}>
                              <Link href={`${base}/people/teams/${team.id}`}>{team.label}</Link>
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </section>
          </Card>
        </div>

        <aside className="stack" aria-label={t('About this client')}>
          <Card asChild>
            <section className="card" aria-labelledby="about-heading">
              <h2 id="about-heading">{t('About this client')}</h2>
              <dl className="details gap-above-small">
                <div>
                  <dt>{t('Owner', undefined, 'responsible')}</dt>
                  <dd>
                    <PersonLink
                      base={base}
                      membershipId={owner?.membershipId}
                      name={owner?.name}
                      fallback={t('Nobody yet')}
                    />
                    {owner && owner.status !== 'active' && (
                      <>
                        {' '}
                        <small>{t('No longer active here')}</small>
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{t('Who can see it')}</dt>
                  <dd>
                    <ClassificationBadge value={client.classification} t={t} />
                    <br />
                    <small>
                      {t.parts('{classification}. That is {audienceSize}.', {
                        classification: t(
                          CLIENT_SEEN_BY[client.classification] ??
                            phrase('Who can see it is not known'),
                        ),
                        audienceSize: peopleCount(page.audienceSize, t),
                      })}
                    </small>
                    {page.namedPeople && page.namedPeople.length > 0 && (
                      <>
                        <br />
                        <small>
                          {t.parts('Named by you: {namedPeople}.', {
                            namedPeople: sentenceOfNames(page.namedPeople, t),
                          })}
                        </small>
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{t('Added')}</dt>
                  <dd>{formatDateTime(client.createdAt, t.language)}</dd>
                </div>
              </dl>
              {!canManage && !canAssignOwner && (
                <p className="muted gap-above">
                  {t.parts('Only {name} can change this client.', {
                    name: owner?.name ?? t('its owner', undefined, 'client'),
                  })}
                </p>
              )}
            </section>
          </Card>

          {(canManage || canAssignOwner) && (
            <Card asChild>
              <section className="card" aria-labelledby="change-heading">
                <h2 id="change-heading">{t('Change this client')}</h2>
                {canManage && (
                  <ClientWords key={client.version} t={t} areas={['rename']}>
                    <RenameForm
                      action={renameClientAction}
                      organizationId={organizationId}
                      id={client.id}
                      version={client.version}
                      name={client.displayName}
                      label={t('Client name')}
                    />
                  </ClientWords>
                )}
                {canManage && (
                  <details className="divided" open={Boolean(see)}>
                    <summary>{t('Change who can see it')}</summary>
                    <form className="fields gap-above" method="get" action={path}>
                      <Label>
                        {t('Who can see this client')}
                        <small>{t('Nothing changes until you have checked who it affects.')}</small>
                        <NativeSelect
                          key={see ?? client.classification}
                          name="see"
                          defaultValue={
                            see ??
                            (client.classification === 'public'
                              ? 'internal'
                              : client.classification)
                          }
                        >
                          {CLIENT_VISIBILITY_CHOICES.map((choice) => (
                            <option key={choice.value} value={choice.value}>
                              {t(choice.label)}
                            </option>
                          ))}
                        </NativeSelect>
                      </Label>
                      <div>
                        <SubmitButton className="secondary">
                          {t('See who this affects')}
                        </SubmitButton>
                      </div>
                    </form>
                    {see && seeChange && typeof seeChange !== 'string' && (
                      <ConfirmAccessChange
                        t={t}
                        action={changeClientVisibilityAction}
                        organizationId={organizationId}
                        id={client.id}
                        change={seeChange}
                        subject={t('this client and its projects')}
                        fields={<input type="hidden" name="classification" value={see} />}
                        sentence={t('Change who can see it to “{see}”.', {
                          see: t(visibilityLabel(see)),
                        })}
                        confirmLabel={t('Change who can see it')}
                        cancelHref={path}
                      />
                    )}
                  </details>
                )}
                {newOwners.length > 0 && (
                  <details
                    className={canManage ? 'divided' : 'gap-above-small'}
                    open={Boolean(nextOwner)}
                  >
                    <summary>
                      {canManage ? t('Hand over to someone else') : t('Choose an owner')}
                    </summary>
                    {!canManage && (
                      <p className="muted gap-above">
                        {t(
                          'Nobody active here owns this client, so nobody can change it. You can choose who answers for it from now on.',
                        )}
                      </p>
                    )}
                    <form className="fields gap-above" method="get" action={path}>
                      <Label>
                        {t('New owner')}
                        <small>{t('They decide who can see it from then on.')}</small>
                        <NativeSelect
                          key={nextOwner?.membershipId ?? 'none'}
                          name="owner"
                          required
                          defaultValue={nextOwner?.membershipId ?? ''}
                        >
                          <option value="" disabled>
                            {t('Choose a person')}
                          </option>
                          {newOwners.map((person) => (
                            <option key={person.membershipId} value={person.membershipId}>
                              {personLabel(person)}
                            </option>
                          ))}
                        </NativeSelect>
                      </Label>
                      <div>
                        <SubmitButton className="secondary">
                          {t('See who this affects')}
                        </SubmitButton>
                      </div>
                    </form>
                    {nextOwner && ownerChange && typeof ownerChange !== 'string' && (
                      <ConfirmAccessChange
                        t={t}
                        action={changeClientOwnerAction}
                        organizationId={organizationId}
                        id={client.id}
                        change={ownerChange}
                        subject={t('this client and its projects')}
                        fields={
                          <input
                            type="hidden"
                            name="ownerMembershipId"
                            value={nextOwner.membershipId}
                          />
                        }
                        sentence={t(
                          '{name} becomes the owner, and can change it and who sees it.',
                          { name: nextOwner.name },
                        )}
                        {...(canManage
                          ? {
                              note: t(
                                'You will no longer be able to change it. You go on seeing it as a named person, until the new owner removes you.',
                              ),
                            }
                          : {})}
                        confirmLabel={t('Make {name} the owner', { name: nextOwner.name })}
                        cancelHref={path}
                      />
                    )}
                  </details>
                )}
                {canManage && (
                  <details className="divided" open={query.error === 'CLIENT_HAS_OPEN_WORK'}>
                    <summary>{archived ? t('Bring it back') : t('Archive')}</summary>
                    {archived ? (
                      <form className="fields gap-above" action={archiveClientAction}>
                        {hidden}
                        <input type="hidden" name="archived" value="no" />
                        <p className="muted">
                          {t(
                            'It returns to lists and choices, with the projects that were not archived themselves.',
                          )}
                        </p>
                        <div>
                          <SubmitButton className="secondary">
                            {t('Bring this client back')}
                          </SubmitButton>
                        </div>
                      </form>
                    ) : page.openWork > 0 ? (
                      <p className="muted gap-above">
                        {t.count(
                          page.openWork,
                          '1 piece of work is still open.',
                          '{count} pieces of work are still open.',
                        )}{' '}
                        {t.parts('Finish or stop that work first. It is listed under {link}.', {
                          link: <a href="#work-heading">{t('Work going on now')}</a>,
                        })}
                      </p>
                    ) : (
                      <form className="fields gap-above" action={archiveClientAction}>
                        {hidden}
                        <input type="hidden" name="archived" value="yes" />
                        <p className="muted">
                          {t(
                            'It leaves lists and choices, along with its projects. Nothing is deleted, the same people can still read it, and you can bring it back.',
                          )}
                        </p>
                        <div>
                          <SubmitButton className="secondary">
                            {t('Archive this client')}
                          </SubmitButton>
                        </div>
                      </form>
                    )}
                  </details>
                )}
              </section>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
