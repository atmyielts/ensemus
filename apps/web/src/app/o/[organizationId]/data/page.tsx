import { Card } from '@/components/ui/card';
import {
  getOrganizationImport,
  listDirectory,
  listImportedPeople,
  listOrganizationExports,
  listImportedArchiveFiles,
  idSchema,
} from '@ensemus/application';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientWords } from '@/components/client-words';
import { ConfirmForm } from '@/components/confirm-form';
import { ExportList } from '@/components/export-list';
import { ExportRequestForm } from '@/components/export-request-form';
import { ImportPeople } from '@/components/import-people';
import { ImportSummary } from '@/components/import-summary';
import { ImportedArchiveFiles } from '@/components/imported-archive-files';
import { ErrorNotice, PageHead } from '@/components/ui';
import { requestImportAction } from '@/server/sovereign-actions';
import { findOrganizationImportId } from '@/server/sovereign-runtime';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Export and import');

const FINISHED = new Set(['completed', 'completed_with_warnings']);

// Taking your organization's data out, and bringing an archive in (COMM-05). An archive holds nearly all of
// a tenant, so only an owner does either (ADR-030). The worker makes an archive, and an operator's command
// reads one, so the only thing this page ever handles is a public key.
export default async function DataPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string | string[]; files_after?: string | string[] }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, files_after } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  // The same not found as anything else a member may not see, and neither page is in their navigation.
  if (!can(context.role, 'license.view')) notFound();

  const historyLink = (
    <Link href={`/o/${organizationId}/data/work`}>{t('History that came with imported work')}</Link>
  );

  if (!can(context.role, 'organization.export')) {
    return (
      <>
        <PageHead title={t('Export and import')} />
        <Card asChild>
          <section className="card" data-denied="data">
            <h2>{t('Only an owner can do this')}</h2>
            <p>
              {t(
                'An archive holds nearly everything in an organization, so only an owner can export one, import one or link the people in it. Ask an owner of this organization if you need one.',
              )}
            </p>
            <p>{historyLink}</p>
            <p>
              <Link href={`/o/${organizationId}/data/definitions`}>
                {t('Review imported definitions')}
              </Link>
            </p>
          </section>
        </Card>
      </>
    );
  }

  const [exports, importId, people, directory] = await Promise.all([
    listOrganizationExports(database, context),
    findOrganizationImportId(database, context),
    listImportedPeople(database, context),
    listDirectory(database, context),
  ]);
  const importView = importId ? await getOrganizationImport(database, context, importId) : null;
  const cursor = typeof files_after === 'string' ? idSchema.safeParse(files_after) : null;
  const archivedFiles = importId
    ? await listImportedArchiveFiles(database, context, {
        importId,
        ...(cursor?.success ? { after: cursor.data } : {}),
      })
    : [];
  const linked = new Set(people.map((person) => person.targetMembershipId));
  // Someone already linked cannot be linked again, and a disabled member cannot take on anyone's work.
  const candidates = directory.filter(
    (person) => person.status === 'active' && !linked.has(person.membershipId),
  );

  return (
    <>
      <PageHead
        title={t('Export and import')}
        description={t('Take a copy of this organization with you, or bring one in.')}
      />
      <ErrorNotice code={typeof error === 'string' ? error : undefined} t={t} />
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="data-export">
            <h2 id="data-export">{t('Export this organization')}</h2>
            <p>
              {t(
                'An archive is sealed to a key you hold, so not even whoever runs Ensemus for your company can read it. Restricted work is left out, because it is limited to the people on it, and each export says how much was left out.',
              )}
            </p>
            <ClientWords t={t} areas={['export-request']}>
              <ExportRequestForm organizationId={organizationId} />
            </ClientWords>
            <h3 className="gap-above-large">{t('Your exports')}</h3>
            <ExportList organizationId={organizationId} exports={exports} t={t} />
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="data-import">
            <h2 id="data-import">{t('Import an archive')}</h2>
            {importView ? (
              <ImportSummary organizationId={organizationId} view={importView} t={t} />
            ) : (
              <>
                <p>
                  {t(
                    'An archive goes into a new, empty organization, and an organization takes only one. If this one already holds work, clients, projects, teams, files or other members, create a new organization for it.',
                  )}
                </p>
                <p>
                  {t(
                    'Bringing one in starts nothing: no work runs, nothing is sent, and approvals come across as history. Nobody gets an account from it.',
                  )}
                </p>
                <ConfirmForm
                  action={requestImportAction}
                  fields={<input type="hidden" name="organizationId" value={organizationId} />}
                  summary={t('Take an archive into this organization')}
                  consequence={t(
                    'This organization will take one archive, and it cannot take a second.',
                  )}
                  confirmLabel={t('Get this organization ready')}
                />
              </>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="data-people">
            <h2 id="data-people">{t('People from the archive')}</h2>
            <ImportPeople
              organizationId={organizationId}
              people={people}
              candidates={candidates}
              everyone={directory}
              t={t}
            />
          </section>
        </Card>

        {importId && (
          <Card asChild>
            <section className="card" id="data-files" aria-labelledby="data-file-heading">
              <h2 id="data-file-heading">{t('Files awaiting review')}</h2>
              <ImportedArchiveFiles
                organizationId={organizationId}
                importId={importId}
                files={archivedFiles}
                t={t}
                {...(cursor?.success ? { after: cursor.data } : {})}
              />
            </section>
          </Card>
        )}

        {importView && FINISHED.has(importView.status) && (
          <Card asChild>
            <section className="card" aria-labelledby="data-history">
              <h2 id="data-history">{t('History')}</h2>
              <p>
                <Link href={`/o/${organizationId}/data/definitions`}>
                  {t('Review imported definitions and settings')}
                </Link>
              </p>
              <p>
                {t.parts(
                  'Approvals, decisions and status changes from the archive are kept as a record, by work. {link}.',
                  { link: historyLink },
                )}
              </p>
            </section>
          </Card>
        )}
      </div>
    </>
  );
}
