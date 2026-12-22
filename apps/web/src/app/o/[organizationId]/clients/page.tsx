import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { randomUUID } from 'node:crypto';
import { listClients, listProjects } from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, ClassificationBadge, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { CLIENT_SEEN_BY } from '@/lib/relationship-view';
import { requireTenant } from '@/server/tenant';
import { createClientAction, createProjectAction } from '@/server/work-actions';
import { getText, titled } from '@/server/language';
import { phrase } from '@/lib/text';

export const generateMetadata = titled('Clients and projects');

export default async function ClientsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; show?: string; client?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, show, client: chosenClient } = await searchParams;
  const archived = show === 'archived';
  const { context, database } = await requireTenant(organizationId);
  const [clients, projects] = await Promise.all([
    listClients(database, context, { archived: archived ? 'only' : 'exclude' }),
    listProjects(database, context, { archived: archived ? 'only' : 'exclude' }),
  ]);
  const canAddClient = !archived && can(context.role, 'client.manage');
  const canAddProject = !archived && can(context.role, 'project.manage');
  const org = <input type="hidden" name="organizationId" value={organizationId} />;

  return (
    <>
      <PageHead
        title={archived ? t('Archived clients and projects') : t('Clients and projects')}
        description={
          archived
            ? t(
                'Put away, and left out of lists and choices. Open one to read what it holds, or to bring it back.',
              )
            : t(
                'The companies you do work for, and the projects that group that work, so everyone can see what belongs together and who may see it.',
              )
        }
        actions={
          archived ? (
            <ActionLink href={`/o/${organizationId}/clients`} variant="secondary">
              {t('Back to current ones')}
            </ActionLink>
          ) : (
            <ActionLink href={`/o/${organizationId}/clients?show=archived`} variant="quiet">
              {t('See archived')}
            </ActionLink>
          )
        }
      />
      <ErrorNotice code={error} t={t} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="clients-heading">
            <header className="section-heading">
              <div>
                <h2 id="clients-heading">{t('Clients')}</h2>
                <p>
                  {t(
                    'A client keeps its projects and work together. Each client has an owner, who decides who else can see it.',
                  )}
                </p>
              </div>
            </header>
            {clients.length === 0 ? (
              <Empty title={archived ? t('No archived clients') : t('No clients yet')}>
                {archived
                  ? t('A client’s owner can archive it from its own page. It then appears here.')
                  : canAddClient
                    ? t(
                        'Add the first company you do work for below. You can then group its work into projects and choose who can see it.',
                      )
                    : t(
                        'An owner or admin adds clients. Once they do, the ones you can see appear here.',
                      )}
              </Empty>
            ) : (
              <ul className="list client-list">
                {clients.map((client) => (
                  <li key={client.id}>
                    <div className="client-who">
                      <span className="client-name">
                        <Link href={`/o/${organizationId}/clients/${client.id}`}>
                          {client.displayName}
                        </Link>{' '}
                        <ClassificationBadge value={client.classification} t={t} />
                      </span>
                      <small>
                        {t(
                          CLIENT_SEEN_BY[client.classification] ??
                            phrase('Who can see it is not known'),
                        )}
                      </small>
                    </div>
                    {client.ownerMembershipId === context.membershipId && (
                      <Link
                        className="button secondary compact-action"
                        href={`/o/${organizationId}/clients/${client.id}/access`}
                      >
                        {t('Manage access')}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {canAddClient && (
              <form className="inline-form divided" action={createClientAction}>
                {org}
                <input type="hidden" name="requestKey" value={randomUUID()} />
                <Label>
                  {t('Client name')}
                  <Input name="displayName" required maxLength={200} autoComplete="off" />
                </Label>
                <Label>
                  {t('Who can see this client')}
                  <NativeSelect name="classification" defaultValue="internal">
                    <option value="internal">{t('Everyone in this workspace')}</option>
                    <option value="confidential">
                      {t('You, named people and administrators')}
                    </option>
                    <option value="restricted">{t('Only you and named people')}</option>
                  </NativeSelect>
                </Label>
                <SubmitButton className="secondary">{t('Add client')}</SubmitButton>
              </form>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="projects-heading">
            <header className="section-heading">
              <div>
                <h2 id="projects-heading">{t('Projects')}</h2>
                <p>
                  {t(
                    'A project groups the work for one job, such as a website refresh. Open one to see its work.',
                  )}
                </p>
              </div>
            </header>
            {projects.length === 0 ? (
              <Empty title={archived ? t('No archived projects') : t('No projects yet')}>
                {archived
                  ? t('A project can be archived from its own page. It then appears here.')
                  : canAddProject
                    ? t(
                        'Add one below, with its client if it has one, and its work will appear together.',
                      )
                    : t('An owner or admin adds projects. Once they do, they appear here.')}
              </Empty>
            ) : (
              <ul className="list">
                {projects.map((project) => (
                  <li key={project.id}>
                    <Link href={`/o/${organizationId}/projects/${project.id}`}>{project.name}</Link>
                    <small>
                      {project.clientName
                        ? t('For {clientName}', { clientName: project.clientName })
                        : t('No client')}
                    </small>
                  </li>
                ))}
              </ul>
            )}
            {canAddProject && (
              <form className="inline-form divided" action={createProjectAction}>
                {org}
                <input type="hidden" name="requestKey" value={randomUUID()} />
                <Label>
                  {t('Project name')}
                  <Input name="name" required maxLength={200} autoComplete="off" />
                </Label>
                {clients.length > 0 && (
                  <Label>
                    {t('Client (optional)')}
                    <NativeSelect
                      name="clientId"
                      defaultValue={clients.find(({ id }) => id === chosenClient)?.id ?? ''}
                    >
                      <option value="">{t('No client')}</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.displayName}
                        </option>
                      ))}
                    </NativeSelect>
                  </Label>
                )}
                <SubmitButton className="secondary">{t('Add project')}</SubmitButton>
              </form>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
