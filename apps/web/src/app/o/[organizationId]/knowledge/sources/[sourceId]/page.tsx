import { Card } from '@/components/ui/card';
import { listDirectory, listTeams } from '@ensemus/application';
import { getSource } from '@ensemus/application/knowledge/sources';
import { canRaiseClass, grantAllowedFor } from '@ensemus/domain/knowledge';
import Link from 'next/link';
import { ClientWords } from '@/components/client-words';
import { KnowledgeForm } from '@/components/knowledge-form';
import { DownloadSourceFile, MalwareNotice } from '@/components/knowledge-source-file';
import { SourceLink, sourceLevelChoices } from '@/components/knowledge-view';
import { knowledgeFileHelp } from '@/lib/knowledge-files';
import { documentReason } from '@/lib/reason-words';
import { MALWARE_CHECK, sourceSharingChoices } from '@/lib/knowledge-source-view';
import { meaningSearchWords } from '@/lib/knowledge-refusal';
import {
  PageHead,
  ClassificationBadge,
  StatusBadge,
  BackLink,
  formatBytes,
  formatDateTime,
} from '@/components/ui';
import {
  closeKnowledgeAction,
  changeSourceGrantsAction,
  raiseSourceClassAction,
  uploadKnowledgeVersionAction,
} from '@/server/knowledge-actions';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
export const generateMetadata = titled('Knowledge source');
export default async function SourcePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; sourceId: string }>;
  searchParams: Promise<{ version_result?: string }>;
}) {
  const { organizationId, sourceId } = await params,
    { context, database } = await requireTenant(organizationId),
    source = await orNotFound(getSource(database, context, sourceId)),
    t = await getText(),
    base = `/o/${organizationId}/knowledge`,
    hidden = { organizationId, sourceId, version: String(source.version) };
  const { version_result: versionResult } = await searchParams;
  const [people, teams] = source.canManage
    ? await Promise.all([listDirectory(database, context), listTeams(database, context)])
    : [[], []];
  const principalName = (grant: (typeof source.grants)[number]) =>
    grant.kind === 'organization'
      ? t('Everyone in this organization')
      : grant.kind === 'membership'
        ? (people.find((p) => p.membershipId === grant.membershipId)?.name ?? t('Named person'))
        : (teams.find((team) => team.id === grant.teamId)?.name ?? t('Named team'));
  const managing = source.state === 'active' && source.canManage;
  return (
    <ClientWords t={t} areas={['knowledge']}>
      <div>
        <BackLink href={base}>{t('Back to sources')}</BackLink>
        <PageHead title={source.title ?? t('Source with limited access')} />
      </div>
      <div className="detail-layout">
        <div className="stack">
          {!source.canRead ? (
            <p className="notice">
              {t(
                'This document exists, but its contents are not shared with you. Being able to manage a document does not let you read its words.',
              )}
            </p>
          ) : (
            <>
              {source.documentState === 'searchable' ? (
                <p className="notice good">
                  {t(
                    'This document is ready: you can find passages in it and ask questions about it.',
                  )}{' '}
                  {t(meaningSearchWords(source.embeddingState, source.embeddingReason))}
                </p>
              ) : (
                <p className="notice">
                  {t(
                    source.documentState === 'rejected'
                      ? source.scanState === 'infected'
                        ? 'The virus check stopped this version, so it was never read and is not available in search.'
                        : 'This version could not be read, so it is not available in search.'
                      : source.documentState === 'failed'
                        ? 'Reading this document did not finish. Ensemus tries again on its own while the document stays open.'
                        : 'The document is saved. You can search it as soon as Ensemus has finished reading it.',
                  )}
                </p>
              )}
              <MalwareNotice scanState={source.scanState} t={t} />
              <Card asChild>
                <section className="card" aria-labelledby="about-heading">
                  <h2 id="about-heading">{t('About this document')}</h2>
                  <dl className="details">
                    <div>
                      <dt>{t('Reading')}</dt>
                      <dd>
                        <StatusBadge status={source.documentState ?? 'unavailable'} t={t} />
                      </dd>
                    </div>
                    <div>
                      <dt>{t('Search by meaning')}</dt>
                      <dd>
                        <StatusBadge status={source.embeddingState ?? 'unavailable'} t={t} />
                      </dd>
                    </div>
                    <div>
                      <dt>{t('Malware check')}</dt>
                      <dd>{t(source.scanState ? MALWARE_CHECK[source.scanState] : 'Not known')}</dd>
                    </div>
                    {source.sizeBytes !== null && (
                      <div>
                        <dt>{t('Size')}</dt>
                        <dd>{formatBytes(source.sizeBytes, t.language)}</dd>
                      </div>
                    )}
                    {source.searchableAt && (
                      <div>
                        <dt>{t('Searchable since')}</dt>
                        <dd>{formatDateTime(source.searchableAt, t.language)}</dd>
                      </div>
                    )}
                    {source.sourceModifiedAt && (
                      <div>
                        <dt>{t('Last changed')}</dt>
                        <dd>{formatDateTime(source.sourceModifiedAt, t.language)}</dd>
                      </div>
                    )}
                  </dl>
                  <div className="row gap-above-large">
                    {source.documentId && source.state === 'active' && (
                      <DownloadSourceFile
                        t={t}
                        organizationId={organizationId}
                        documentId={source.documentId}
                        scanState={source.scanState}
                      />
                    )}
                    <SourceLink t={t} url={source.sourceUrl} />
                  </div>
                  {source.rejectCode && (
                    <p className="notice warn gap-above">
                      {t('This document could not be made searchable.')}{' '}
                      {t(documentReason(source.rejectCode))}
                    </p>
                  )}
                </section>
              </Card>
            </>
          )}
          {managing && source.kind === 'upload' && source.canRead && (
            <Card asChild>
              <section
                className="card stack"
                id="source-versions"
                aria-labelledby="source-versions-heading"
              >
                <div className="section-intro">
                  <h2 id="source-versions-heading">{t('Source versions')}</h2>
                  <p>{t('Upload a newer copy of this document when it changes.')}</p>
                </div>
                {versionResult === 'saved' && (
                  <p className="notice good" role="status">
                    {t(
                      'The replacement file was saved. Its current processing state is shown below.',
                    )}
                  </p>
                )}
                {versionResult === 'unchanged' && (
                  <p className="notice" role="status">
                    {t(
                      'That file and name are the same as the latest version, so nothing changed.',
                    )}
                  </p>
                )}
                {source.latestVersion ? (
                  <>
                    <p className="row">
                      <span>
                        {t('Latest version: {number}', { number: source.latestVersion.number })}
                      </span>
                      <StatusBadge status={source.latestVersion.state} t={t} />
                    </p>
                    {source.latestVersion.id !== source.documentId &&
                      source.documentState === 'searchable' && (
                        <p className="notice">
                          {t(
                            ['failed', 'rejected'].includes(source.latestVersion.state)
                              ? 'The new version could not be made searchable. The earlier version is still the one people search.'
                              : 'People keep searching the earlier version while the new one is read.',
                          )}
                        </p>
                      )}
                    {source.latestVersion.rejectCode && (
                      <p className="notice warn">
                        {t('About the latest version: {reason}', {
                          reason: t(documentReason(source.latestVersion.rejectCode)),
                        })}
                      </p>
                    )}
                    {['received', 'parsing'].includes(source.latestVersion.state) ? (
                      <p>
                        {t(
                          'The latest version is still being read. Check its progress before uploading another one.',
                        )}
                      </p>
                    ) : (
                      <KnowledgeForm
                        action={uploadKnowledgeVersionAction}
                        hidden={hidden}
                        submit={t('Upload replacement version')}
                        className="fields"
                        description={t(
                          "The new file keeps this document's privacy level and who can read it. The current version stays searchable until the new one is ready.",
                        )}
                        fields={[
                          {
                            name: 'file',
                            kind: 'file',
                            label: t('Replacement document'),
                            required: true,
                            help: `${knowledgeFileHelp(t)} ${t('If the upload fails, choose the file again.')}`,
                          },
                          {
                            name: 'title',
                            label: t('Source name'),
                            required: true,
                            maxLength: 512,
                            value: source.title ?? '',
                          },
                        ]}
                      />
                    )}
                  </>
                ) : (
                  <p>
                    {t(
                      'Version details are not available right now. Check again before uploading.',
                    )}
                  </p>
                )}
                <p>
                  <Link
                    className="button secondary"
                    href={`${base}/sources/${sourceId}#source-versions`}
                  >
                    {t('Check version progress')}
                  </Link>
                </p>
              </section>
            </Card>
          )}
          {managing && (
            <Card asChild>
              <section className="card stack" aria-labelledby="source-access-heading">
                <div className="section-intro">
                  <h2 id="source-access-heading">{t('Source access')}</h2>
                  <p>{t('The people and teams who can read this document.')}</p>
                </div>
                {source.grantsManagedByProvider ? (
                  <p>
                    {t(
                      'Who can read this follows the connected service. Change it there, then sync the connection.',
                    )}
                  </p>
                ) : (
                  <>
                    <ul className="list">
                      {source.grants.map((grant) => (
                        <li key={grant.id}>
                          <div>
                            {principalName(grant)}
                            {!grantAllowedFor(grant.kind, source.classification) && (
                              <>
                                <br />
                                <small>{t('Not in effect at this privacy level')}</small>
                              </>
                            )}
                          </div>
                          <div>
                            <KnowledgeForm
                              action={changeSourceGrantsAction}
                              hidden={{ ...hidden, removeGrantId: grant.id }}
                              submit={t('Remove access for {name}', { name: principalName(grant) })}
                              className="grant-remove"
                              submitClassName="ghost"
                              fields={[]}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                    <KnowledgeForm
                      action={changeSourceGrantsAction}
                      hidden={hidden}
                      submit={t('Add access')}
                      className="inline-form"
                      submitClassName="secondary"
                      fields={[
                        {
                          name: 'principal',
                          kind: 'select',
                          label: t('Share with'),
                          required: true,
                          options: [
                            {
                              value: '',
                              label: t(
                                source.classification === 'restricted'
                                  ? 'Choose a named person'
                                  : 'Choose a person, team or eligible organization access',
                              ),
                            },
                            ...sourceSharingChoices(
                              source.classification,
                              people.filter((person) => person.status === 'active'),
                              teams,
                              t,
                            ).filter((choice) => choice.value !== 'private'),
                          ],
                        },
                      ]}
                    />
                  </>
                )}
              </section>
            </Card>
          )}
        </div>
        <aside className="card">
          <dl className="details">
            <div>
              <dt>{t('Who can see this')}</dt>
              <dd>
                <ClassificationBadge value={source.classification} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t('Status')}</dt>
              <dd>
                <StatusBadge status={source.state} t={t} />
              </dd>
            </div>
            <div>
              <dt>{t('Kind', undefined, 'source')}</dt>
              <dd>{t(source.kind === 'connector' ? 'Connected source' : 'Uploaded file')}</dd>
            </div>
          </dl>
          {source.state !== 'active' ? (
            <p className="link-line gap-above-large">
              <Link href={`${base}/sources/${sourceId}/purge`}>{t('View removal progress')}</Link>
            </p>
          ) : (
            source.canManage && (
              <div className="stack gap-above-large">
                {source.classification !== 'restricted' && (
                  <details>
                    <summary>{t('Make this source more private')}</summary>
                    <p className="muted">
                      {t(
                        'A more private level can stop some people and teams from reading it. You cannot make it less private here.',
                      )}
                    </p>
                    <KnowledgeForm
                      action={raiseSourceClassAction}
                      hidden={hidden}
                      submit={t('Make more private')}
                      className="fields"
                      submitClassName="secondary"
                      fields={[
                        {
                          name: 'classification',
                          kind: 'choices',
                          label: t('New level'),
                          required: true,
                          options: sourceLevelChoices(
                            ['public', 'internal', 'confidential', 'restricted'].filter(
                              (value) =>
                                value !== source.classification &&
                                canRaiseClass(
                                  source.classification,
                                  value as typeof source.classification,
                                ),
                            ),
                            t,
                          ),
                        },
                      ]}
                    />
                  </details>
                )}
                <details>
                  <summary>{t('Remove this source')}</summary>
                  <p className="muted">
                    {t(
                      'Nobody can read it from the moment you confirm. Its file and everything made from it are then removed in the background; holds and unfinished work can delay the confirmation.',
                    )}
                  </p>
                  <KnowledgeForm
                    action={closeKnowledgeAction}
                    hidden={hidden}
                    submit={t('Close source and start removal')}
                    className="fields"
                    submitClassName="danger"
                    fields={[
                      {
                        name: 'operation',
                        kind: 'select',
                        label: t('Removal'),
                        required: true,
                        options: [
                          { value: 'revoke', label: t('Revoke source access') },
                          { value: 'delete', label: t('Delete source') },
                        ],
                      },
                      {
                        name: 'reason',
                        kind: 'textarea',
                        label: t('Reason'),
                        required: true,
                        maxLength: 2000,
                        rows: 3,
                      },
                      {
                        name: 'confirm',
                        kind: 'checkbox',
                        label: t('I understand this source cannot be reopened'),
                        required: true,
                      },
                    ]}
                  />
                </details>
              </div>
            )
          )}
        </aside>
      </div>
    </ClientWords>
  );
}
