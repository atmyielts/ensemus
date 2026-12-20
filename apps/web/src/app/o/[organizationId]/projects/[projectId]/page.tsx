import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { getProjectPage, listClients, previewProjectMove } from '@ensemus/application';
import Link from 'next/link';
import { ConfirmAccessChange, WorkLines } from '@/components/relationship-parts';
import { RenameForm } from '@/components/rename-form';
import { SubmitButton } from '@/components/submit-button';
import {
  ActionLink,
  BackLink,
  Empty,
  ErrorNotice,
  formatDateTime,
  PageHead,
  StatusBadge,
} from '@/components/ui';

import {
  archiveProjectAction,
  moveProjectAction,
  renameProjectAction,
} from '@/server/relationship-actions';
import { previewOf } from '@/server/access-preview';
import { orNotFound, requireTenant } from '@/server/tenant';
import { getText, titled } from '@/server/language';
import { ClientWords } from '@/components/client-words';

export const generateMetadata = titled('Project');

/** In the address, where no client has no ID to stand for it. */
const NO_CLIENT = 'none';

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; projectId: string }>;
  searchParams: Promise<{ error?: string; move?: string }>;
}) {
  const t = await getText();
  const { organizationId, projectId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const page = await orNotFound(getProjectPage(database, context, projectId));
  const { project, client, canManage, canMove } = page;
  const base = `/o/${organizationId}`;
  const path = `${base}/projects/${project.id}`;
  const awayWithClient = Boolean(client?.archivedAt);
  const away = project.archivedAt !== null || awayWithClient;
  const clients = canMove
    ? (await listClients(database, context)).filter((row) => row.id !== client?.id)
    : [];
  const target =
    query.move === NO_CLIENT && client
      ? { id: null, name: null }
      : (clients
          .filter((row) => row.id === query.move)
          .map((row) => ({ id: row.id, name: row.displayName }))[0] ?? null);
  const move =
    canMove && target
      ? await previewOf(
          previewProjectMove(database, context, { projectId: project.id, clientId: target.id }),
        )
      : null;
  const hidden = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="id" value={project.id} />
      <input type="hidden" name="version" value={project.version} />
    </>
  );

  return (
    <>
      <BackLink href={client ? `${base}/clients/${client.id}` : `${base}/clients`}>
        {client ? client.displayName : t('Clients and projects')}
      </BackLink>
      <PageHead
        title={project.name}
        description={
          client
            ? t('A project for {displayName}.', { displayName: client.displayName })
            : t('A project with no client.')
        }
        actions={
          <ActionLink href={`${base}/work?project=${project.id}`} variant="secondary">
            {t('See all its work')}
          </ActionLink>
        }
      />
      <ErrorNotice code={query.error ?? (typeof move === 'string' ? move : undefined)} t={t} />
      {project.archivedAt ? (
        <p className="notice" role="status">
          {t.parts(
            'This project was archived on {when}. It is left out of lists and choices, and its work can still be read here.',
            { when: formatDateTime(project.archivedAt, t.language) },
          )}
        </p>
      ) : (
        awayWithClient && (
          <p className="notice" role="status">
            {t.parts(
              'This project is put away with its client, {displayName}. It comes back when the client does.',
              { displayName: client?.displayName },
            )}
          </p>
        )
      )}
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="due-heading">
              <h2 id="due-heading">{t('Due next')}</h2>
              {page.dueNext.length === 0 ? (
                <Empty title={t('Nothing has a due date')}>
                  {page.openWork > 0
                    ? t(
                        'Open work below has no due date. Give it one on its own page and it appears here.',
                      )
                    : t('Open work with a due date appears here, soonest first.')}
                </Empty>
              ) : (
                <WorkLines t={t} base={base} work={page.dueNext} label={t('Work due next')} />
              )}
            </section>
          </Card>
          <Card asChild>
            <section className="card" aria-labelledby="work-heading">
              <header className="section-heading">
                <div>
                  <h2 id="work-heading">{t('Open work')}</h2>
                  {page.openWork > page.work.length && (
                    <p>
                      {t.count(
                        page.openWork,
                        '{count} pieces are open. The {listed} due soonest are listed.',
                        '{count} pieces are open. The {listed} due soonest are listed.',
                        { listed: page.work.length },
                      )}
                    </p>
                  )}
                </div>
              </header>
              {page.work.length === 0 ? (
                <Empty
                  title={t('Nothing open right now')}
                  action={
                    !away && (
                      <ActionLink
                        href={`${base}/work/new?project=${project.id}`}
                        variant="secondary"
                      >
                        {t('Start some work')}
                      </ActionLink>
                    )
                  }
                >
                  {t('Choose this project when you start some work, and it appears here.')}
                </Empty>
              ) : (
                <WorkLines t={t} base={base} work={page.work} label={t('Open work')} />
              )}
            </section>
          </Card>
        </div>

        <aside className="stack" aria-label={t('About this project')}>
          <Card asChild>
            <section className="card" aria-labelledby="about-heading">
              <h2 id="about-heading">{t('About this project')}</h2>
              <dl className="details gap-above-small">
                <div>
                  <dt>{t('Client')}</dt>
                  <dd>
                    {client ? (
                      <Link href={`${base}/clients/${client.id}`}>{client.displayName}</Link>
                    ) : (
                      t('No client')
                    )}
                  </dd>
                </div>
                <div>
                  <dt>{t('Who can see it')}</dt>
                  <dd>
                    {client
                      ? t.count(
                          page.audienceSize,
                          'The 1 person who can see {displayName}',
                          'The {count} people who can see {displayName}',
                          { displayName: client.displayName },
                        )
                      : t('Everyone in this workspace')}
                  </dd>
                </div>
                <div>
                  <dt>{t('Added')}</dt>
                  <dd>{formatDateTime(project.createdAt, t.language)}</dd>
                </div>
              </dl>
              <h3 className="gap-above-large">{t('Work by status')}</h3>
              {page.workByStatus.length === 0 ? (
                <p className="muted">{t('No work you can see yet.')}</p>
              ) : (
                <ul className="list">
                  {page.workByStatus.map((row) => (
                    <li key={row.status}>
                      <StatusBadge status={row.status} t={t} />
                      <Link
                        href={`${base}/work?project=${project.id}&status=${row.status}`}
                        aria-label={t.count(
                          row.count,
                          'See 1 piece of work with this status',
                          'See {count} pieces of work with this status',
                        )}
                      >
                        {row.count}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </Card>

          {canManage && (
            <Card asChild>
              <section className="card" aria-labelledby="change-heading">
                <h2 id="change-heading">{t('Change this project')}</h2>
                <ClientWords key={project.version} t={t} areas={['rename']}>
                  <RenameForm
                    action={renameProjectAction}
                    organizationId={organizationId}
                    id={project.id}
                    version={project.version}
                    name={project.name}
                    label={t('Project name')}
                  />
                </ClientWords>
                {canMove && (client || clients.length > 0) && (
                  <details className="divided" open={Boolean(target)}>
                    <summary>{t('Move to another client')}</summary>
                    <form className="fields gap-above" method="get" action={path}>
                      <Label>
                        {t('Move it to')}
                        <small>
                          {t(
                            'Whoever can see the new client can see this project. Nothing changes until you have checked who it affects.',
                          )}
                        </small>
                        <NativeSelect
                          key={query.move ?? 'choose'}
                          name="move"
                          required
                          defaultValue={target ? (target.id ?? NO_CLIENT) : ''}
                        >
                          <option value="" disabled>
                            {t('Choose a client')}
                          </option>
                          {client && <option value={NO_CLIENT}>{t('No client')}</option>}
                          {clients.map((row) => (
                            <option key={row.id} value={row.id}>
                              {row.displayName}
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
                    {target && move && typeof move !== 'string' && (
                      <ConfirmAccessChange
                        t={t}
                        action={moveProjectAction}
                        organizationId={organizationId}
                        id={project.id}
                        change={move}
                        subject={t('this project')}
                        fields={<input type="hidden" name="clientId" value={target.id ?? ''} />}
                        sentence={
                          target.name
                            ? t(
                                'Move this project to {name}. Its work comes with it, and who can see each piece of work stays as it is.',
                                { name: target.name },
                              )
                            : t(
                                'Take this project away from its client. Its work comes with it, and who can see each piece of work stays as it is.',
                              )
                        }
                        confirmLabel={
                          target.name
                            ? t('Move to {name}', { name: target.name })
                            : t('Remove the client')
                        }
                        cancelHref={path}
                      />
                    )}
                  </details>
                )}
                {!canMove && client && (
                  <p className="muted divided">
                    {t.parts(
                      'Only the owner of {displayName} can move this project away from it.',
                      { displayName: client.displayName },
                    )}
                  </p>
                )}
                <details className="divided" open={query.error === 'PROJECT_HAS_OPEN_WORK'}>
                  <summary>{project.archivedAt ? t('Bring it back') : t('Archive')}</summary>
                  {project.archivedAt && awayWithClient ? (
                    <p className="muted gap-above">
                      {t.parts('Its client is archived too. Bring back {link} first.', {
                        link: (
                          <Link href={`${base}/clients/${client?.id}`}>{client?.displayName}</Link>
                        ),
                      })}
                    </p>
                  ) : project.archivedAt ? (
                    <form className="fields gap-above" action={archiveProjectAction}>
                      {hidden}
                      <input type="hidden" name="archived" value="no" />
                      <p className="muted">
                        {t('It returns to lists and choices, with its work.')}
                      </p>
                      <div>
                        <SubmitButton className="secondary">
                          {t('Bring this project back')}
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
                        link: <a href="#work-heading">{t('Open work')}</a>,
                      })}
                    </p>
                  ) : (
                    <form className="fields gap-above" action={archiveProjectAction}>
                      {hidden}
                      <input type="hidden" name="archived" value="yes" />
                      <p className="muted">
                        {t(
                          'It leaves lists and choices. Nothing is deleted, the same people can still read it, and you can bring it back.',
                        )}
                      </p>
                      <div>
                        <SubmitButton className="secondary">
                          {t('Archive this project')}
                        </SubmitButton>
                      </div>
                    </form>
                  )}
                </details>
              </section>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
