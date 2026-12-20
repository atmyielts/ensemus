import type { OrganizationExportView } from '@ensemus/application';
import type { ExportFailureCode, ExportStatus } from '@ensemus/domain/portability';
import { Empty, formatBytes, formatDateTime } from './ui';
import { ENGLISH, phrases, type Text } from '@/lib/text';

const STATUS: Record<ExportStatus, { label: string; tone: string }> = phrases({
  requested: { label: 'Waiting to start', tone: '' },
  running: { label: 'In progress', tone: 'active' },
  ready: { label: 'Ready', tone: 'done' },
  failed: { label: 'Failed', tone: 'bad' },
  expired: { label: 'Removed', tone: '' },
});

const FAILURE_WORDS: Record<ExportFailureCode, string> = phrases({
  STORE_UNAVAILABLE: 'File storage could not be reached. Ask for a new export once it is back.',
  BYTES_MISSING: 'A file this export needed was missing from storage.',
  BYTES_CHANGED:
    'A file in storage no longer matched what was recorded for it, so the export stopped rather than copying it. Ask whoever runs Ensemus for you to look at this.',
  RECORD_REFUSED:
    'A record did not pass the checks an archive holds to, so the export stopped rather than writing it.',
  TOO_MANY_PARTS: 'This organization has more than one archive can hold.',
  SECTION_FAILED: 'One part of the organization could not be read, so the export stopped.',
});

/** Why there is no download, in words. A person should never be left looking at a missing button. */
function whyNoDownload(item: OrganizationExportView, t: Text): string | null {
  switch (item.status) {
    case 'requested':
    case 'running':
      return t('The download appears here when it is ready.');
    case 'failed':
      return t(item.failureCode ? FAILURE_WORDS[item.failureCode] : 'This export did not finish.');
    case 'expired':
      return t(
        'The archive was removed from storage because it expired or data or access changed. This record stays. Ask for a new export if you need one.',
      );
    case 'ready':
      return item.downloadable
        ? null
        : t(
            'Data or access changed after this export started, so this copy can no longer be downloaded. Ask for a new export.',
          );
  }
}

function LeftOut({ excluded, t }: { t: Text; excluded: OrganizationExportView['excluded'] }) {
  const { restrictedWork, restrictedArtifacts, restrictedClients } = excluded;
  if (restrictedWork + restrictedArtifacts + restrictedClients === 0) {
    return (
      <>
        {t(
          'No restricted work, files or clients were recorded in these counts. Other section omissions are recorded in the archive.',
        )}
      </>
    );
  }
  return (
    <>
      {t.list([
        t.count(
          restrictedWork,
          '{count} piece of restricted work',
          '{count} pieces of restricted work',
        ),
        t.count(restrictedArtifacts, '{count} restricted file', '{count} restricted files'),
        t.count(restrictedClients, '{count} restricted client', '{count} restricted clients'),
      ])}
      . {t('Other section omissions are recorded in the archive.')}
    </>
  );
}

/** Every archive this organization has asked for, what happened to it, and what it left out. */
export function ExportList({
  t = ENGLISH,
  organizationId,
  exports,
}: {
  t?: Text;
  organizationId: string;
  exports: readonly OrganizationExportView[];
}) {
  if (exports.length === 0) {
    return <Empty>{t('No exports yet. Your first one will appear here.')}</Empty>;
  }
  return (
    <ul className="list">
      {exports.map((item) => {
        const status = STATUS[item.status];
        const why = whyNoDownload(item, t);
        return (
          <li key={item.id} className="block" data-export={item.id}>
            <div className="row">
              <strong>
                {t.parts('Asked for {when}', {
                  when: formatDateTime(item.requestedAt, t.language),
                })}
              </strong>
              <span className={`badge ${status.tone}`}>
                {item.status === 'ready'
                  ? t('Ready', undefined, 'export')
                  : item.status === 'running'
                    ? t('In progress', undefined, 'process')
                    : t(status.label)}
              </span>
            </div>
            <dl className="gap-above">
              <dt>{t('Sealed to key')}</dt>
              <dd>{item.recipientKeyId}</dd>
              <dt>{t('Holds')}</dt>
              <dd>
                {t('{records} in {parts}, {size}', {
                  records: t.count(item.recordCount, '{count} record', '{count} records'),
                  parts: t.count(item.partCount, '{count} part', '{count} parts'),
                  size: formatBytes(item.archiveBytes, t.language),
                })}
              </dd>
              <dt>{t('Left out', undefined, 'export')}</dt>
              <dd>
                <LeftOut t={t} excluded={item.excluded} />
              </dd>
              {item.finishedAt && (
                <>
                  <dt>{t('Finished')}</dt>
                  <dd>{formatDateTime(item.finishedAt, t.language)}</dd>
                </>
              )}
              {item.expiresAt && item.status === 'ready' && (
                <>
                  <dt>{t('Stays in storage until')}</dt>
                  <dd>{formatDateTime(item.expiresAt, t.language)}</dd>
                </>
              )}
            </dl>
            {why && <p className="muted gap-above">{why}</p>}
            {item.status === 'ready' && item.downloadable && (
              <p className="gap-above">
                {/* A plain link, so it works with no JavaScript, and is never fetched ahead of time. */}
                <a
                  className="button secondary"
                  href={`/api/v1/organizations/${organizationId}/exports/${item.id}/archive`}
                  download
                >
                  {t('Download archive')}
                </a>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
