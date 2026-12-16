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
import { countOf, peopleCount } from '@/lib/relationship-view';
import {
  archiveProjectAction,
  moveProjectAction,
  renameProjectAction,
} from '@/server/relationship-actions';
import { previewOf } from '@/server/access-preview';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Project | Ensemus' };

/** In the address, where no client has no ID to stand for it. */
const NO_CLIENT = 'none';

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; projectId: string }>;
  searchParams: Promise<{ error?: string; move?: string }>;
}) {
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
        {client ? client.displayName : 'Clients and projects'}
      </BackLink>
      <PageHead
        title={project.name}
        description={client ? `A project for ${client.displayName}.` : 'A project with no client.'}
        actions={
          <ActionLink href={`${base}/work?project=${project.id}`} variant="secondary">
            See all its work
          </ActionLink>
        }
      />
      <ErrorNotice code={query.error ?? (typeof move === 'string' ? move : undefined)} />
      {project.archivedAt ? (
        <p className="notice" role="status">
          This project was archived on {formatDateTime(project.archivedAt)}. It is left out of lists
          and choices, and its work can still be read here.
        </p>
      ) : (
        awayWithClient && (
          <p className="notice" role="status">
            This project is put away with its client, {client?.displayName}. It comes back when the
            client does.
          </p>
        )
      )}
      <div className="detail-layout">
        <div className="stack">
          <Card asChild>
            <section className="card" aria-labelledby="due-heading">
              <h2 id="due-heading">Due next</h2>
              {page.dueNext.length === 0 ? (
                <Empty title="Nothing has a due date">
                  {page.openWork > 0
                    ? 'Open work below has no due date. Give it one on its own page and it appears here.'
                    : 'Open work with a due date appears here, soonest first.'}
                </Empty>
              ) : (
                <WorkLines base={base} work={page.dueNext} label="Work due next" />
              )}
            </section>
          </Card>
          <Card asChild>
            <section className="card" aria-labelledby="work-heading">
              <header className="section-heading">
                <div>
                  <h2 id="work-heading">Open work</h2>
                  {page.openWork > page.work.length && (
                    <p>
                      {page.openWork} pieces are open. The {page.work.length} due soonest are
                      listed.
                    </p>
                  )}
                </div>
              </header>
              {page.work.length === 0 ? (
                <Empty
                  title="Nothing open right now"
                  action={
                    !away && (
                      <ActionLink
                        href={`${base}/work/new?project=${project.id}`}
                        variant="secondary"
                      >
                        Start some work
                      </ActionLink>
                    )
                  }
                >
                  Choose this project when you start some work, and it appears here.
                </Empty>
              ) : (
                <WorkLines base={base} work={page.work} label="Open work" />
              )}
            </section>
          </Card>
        </div>

        <aside className="stack" aria-label="About this project">
          <Card asChild>
            <section className="card" aria-labelledby="about-heading">
              <h2 id="about-heading">About this project</h2>
              <dl className="details gap-above-small">
                <div>
                  <dt>Client</dt>
                  <dd>
                    {client ? (
                      <Link href={`${base}/clients/${client.id}`}>{client.displayName}</Link>
                    ) : (
                      'No client'
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Who can see it</dt>
                  <dd>
                    {client
                      ? `The ${peopleCount(page.audienceSize)} who can see ${client.displayName}`
                      : 'Everyone in this workspace'}
                  </dd>
                </div>
                <div>
                  <dt>Added</dt>
                  <dd>{formatDateTime(project.createdAt)}</dd>
                </div>
              </dl>
              <h3 className="gap-above-large">Work by status</h3>
              {page.workByStatus.length === 0 ? (
                <p className="muted">No work you can see yet.</p>
              ) : (
                <ul className="list">
                  {page.workByStatus.map((row) => (
                    <li key={row.status}>
                      <StatusBadge status={row.status} />
                      <Link
                        href={`${base}/work?project=${project.id}&status=${row.status}`}
                        aria-label={`See ${countOf(row.count, 'piece', 'pieces')} of work with this status`}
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
                <h2 id="change-heading">Change this project</h2>
                <details className="gap-above-small">
                  <summary>Rename</summary>
                  <div className="gap-above">
                    <RenameForm
                      key={project.version}
                      action={renameProjectAction}
                      organizationId={organizationId}
                      id={project.id}
                      version={project.version}
                      name={project.name}
                      label="Project name"
                    />
                  </div>
                </details>
                {canMove && (client || clients.length > 0) && (
                  <details className="divided" open={Boolean(target)}>
                    <summary>Move to another client</summary>
                    <form className="fields gap-above" method="get" action={path}>
                      <Label>
                        Move it to
                        <small>
                          Whoever can see the new client can see this project. Nothing changes until
                          you have checked who it affects.
                        </small>
                        <NativeSelect
                          key={query.move ?? 'choose'}
                          name="move"
                          required
                          defaultValue={target ? (target.id ?? NO_CLIENT) : ''}
                        >
                          <option value="" disabled>
                            Choose a client
                          </option>
                          {client && <option value={NO_CLIENT}>No client</option>}
                          {clients.map((row) => (
                            <option key={row.id} value={row.id}>
                              {row.displayName}
                            </option>
                          ))}
                        </NativeSelect>
                      </Label>
                      <div>
                        <SubmitButton className="secondary">See who this affects</SubmitButton>
                      </div>
                    </form>
                    {target && move && typeof move !== 'string' && (
                      <ConfirmAccessChange
                        action={moveProjectAction}
                        organizationId={organizationId}
                        id={project.id}
                        change={move}
                        subject="this project"
                        fields={<input type="hidden" name="clientId" value={target.id ?? ''} />}
                        sentence={
                          target.name
                            ? `Move this project to ${target.name}. Its work comes with it, and who can see each piece of work stays as it is.`
                            : 'Take this project away from its client. Its work comes with it, and who can see each piece of work stays as it is.'
                        }
                        confirmLabel={target.name ? `Move to ${target.name}` : 'Remove the client'}
                        cancelHref={path}
                      />
                    )}
                  </details>
                )}
                {!canMove && client && (
                  <p className="muted divided">
                    Only the owner of {client.displayName} can move this project away from it.
                  </p>
                )}
                <details className="divided" open={query.error === 'PROJECT_HAS_OPEN_WORK'}>
                  <summary>{project.archivedAt ? 'Bring it back' : 'Archive'}</summary>
                  {project.archivedAt && awayWithClient ? (
                    <p className="muted gap-above">
                      Its client is archived too. Bring back{' '}
                      <Link href={`${base}/clients/${client?.id}`}>{client?.displayName}</Link>{' '}
                      first.
                    </p>
                  ) : project.archivedAt ? (
                    <form className="fields gap-above" action={archiveProjectAction}>
                      {hidden}
                      <input type="hidden" name="archived" value="no" />
                      <p className="muted">It returns to lists and choices, with its work.</p>
                      <div>
                        <SubmitButton className="secondary">Bring this project back</SubmitButton>
                      </div>
                    </form>
                  ) : page.openWork > 0 ? (
                    <p className="muted gap-above">
                      {countOf(page.openWork, 'piece of work is', 'pieces of work are')} still open.
                      Finish or stop that work first. It is listed under{' '}
                      <a href="#work-heading">Open work</a>.
                    </p>
                  ) : (
                    <form className="fields gap-above" action={archiveProjectAction}>
                      {hidden}
                      <input type="hidden" name="archived" value="yes" />
                      <p className="muted">
                        It leaves lists and choices. Nothing is deleted, the same people can still
                        read it, and you can bring it back.
                      </p>
                      <div>
                        <SubmitButton className="secondary">Archive this project</SubmitButton>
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
