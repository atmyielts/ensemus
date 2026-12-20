import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import type { OrganizationImportView } from '@ensemus/application';
import type {
  ImportFailureCode,
  ImportStatus,
  ImportWarningCode,
} from '@ensemus/domain/portability';
import { recordKindWords } from '@/lib/archive-words';
import { numberText } from '@/lib/moment-words';
import { ENGLISH, phrases, type Text } from '@/lib/text';
import { formatDateTime } from './ui';

const STATUS: Record<ImportStatus, { label: string; tone: string }> = phrases({
  requested: { label: 'Waiting to be brought in', tone: 'attention' },
  running: { label: 'In progress', tone: 'active' },
  completed: { label: 'Done', tone: 'done' },
  completed_with_warnings: { label: 'Done, with warnings', tone: 'attention' },
  failed: { label: 'Failed', tone: 'bad' },
});

// Every warning has words, or this does not typecheck. A count with no sentence would be a silent loss.
const WARNING_WORDS: Record<ImportWarningCode, string> = phrases({
  RESTRICTED_EXCLUDED_AT_SOURCE:
    '{count} restricted records were left out when the archive was made, so they are not here.',
  SANDBOX_RECEIPTS_EXCLUDED_AT_SOURCE:
    '{count} Sandbox run receipts stayed private in the source workspace.',
  TOMBSTONED_SKIPPED:
    '{count} files had been deleted at the source, so they were not brought back, and they stay deleted here.',
  PERSON_NOT_LINKED:
    '{count} people are not linked to a member here yet. What they owned is held by whoever asked for this import until you link them.',
  CONNECTION_NEEDS_CREDENTIAL:
    '{count} connections came with no credential, and stay off until someone here sets them up again.',
  SECTION_NOT_SUPPORTED:
    '{count} sections of the archive are not something this release can read, so they were not imported.',
  BYTES_MISSING:
    '{count} files had no contents in the archive, so only their records could be noted.',
  RELATION_DANGLING:
    '{count} links pointed at something the archive does not hold, so those links were left out.',
  WORK_PAUSED_ON_IMPORT:
    '{count} pieces of work were moving when the archive was made. Nothing restarted: each one waits here as blocked, for a person.',
  DEFINITION_REQUIRES_REVIEW:
    '{count} definitions or historical records need review before they can be used here.',
  SOURCE_REQUIRES_REINGEST:
    '{count} uploaded originals need local processing before they can be searched. Their old search index was not copied.',
  PROVIDER_RECONNECTION_REQUIRED:
    '{count} provider-backed documents remain reference material until the connection and its current permissions have been checked again.',
  CORE_ONLY_ARCHIVE:
    '{count} archive uses the older core-only format. It does not carry the complete agent and knowledge inventory.',
  FILES_AWAIT_REVIEW:
    '{count} files were placed in separate review storage. Their original input permissions could not be proven, so they were not added to work.',
  FILE_LINK_REQUIRES_REUPLOAD:
    '{count} file links were left inactive. Review the downloaded file and attach it yourself to the right work when appropriate.',
});

const FAILURE_WORDS: Record<ImportFailureCode, string> = phrases({
  ARCHIVE_UNREADABLE: 'The archive could not be read as an archive.',
  WRONG_KEY: 'The private key given does not open this archive. It was sealed to a different key.',
  MANIFEST_INVALID: 'The list of contents inside the archive could not be trusted.',
  PART_MISSING: 'The archive does not hold exactly what its list of contents says it holds.',
  PART_CHANGED: 'A part of the archive does not match its recorded checksum.',
  PATH_REFUSED: 'The archive holds a path this format never makes, so it was refused.',
  RECORD_REFUSED: 'A record in the archive did not pass the checks it has to pass.',
  FORMAT_NOT_SUPPORTED: 'This archive was made by a newer release than this one can read.',
  TARGET_NOT_EMPTY: 'This organization is no longer empty, so an archive cannot go into it.',
  STORE_UNAVAILABLE:
    'File storage could not be confirmed. Whoever runs Ensemus for you has to check what was saved before trying again. Nothing is sent again by itself.',
});

/** How an import stands: what happens next, what arrived, and every warning in words. */
export function ImportSummary({
  organizationId,
  view,
  t = ENGLISH,
}: {
  organizationId: string;
  view: OrganizationImportView;
  t?: Text;
}) {
  const number = (value: number) => (t.language === 'en' ? value : numberText(value, t.language));
  const status = STATUS[view.status];
  const applied = Object.entries(view.appliedCounts);
  const warnings = (Object.entries(view.warningCounts) as [ImportWarningCode, number][]).filter(
    ([, count]) => count > 0,
  );
  const waiting = view.status === 'requested' || view.status === 'failed';
  return (
    <div data-import={view.id}>
      <div className="row">
        <strong>
          {t.parts('Asked for {when}', { when: formatDateTime(view.requestedAt, t.language) })}
        </strong>
        <span className={`badge ${status.tone}`}>
          {view.status === 'running' ? t('In progress', undefined, 'process') : t(status.label)}
        </span>
      </div>
      {view.failureCode && (
        <p className="notice error gap-above" role="alert">
          {t(FAILURE_WORDS[view.failureCode])}
        </p>
      )}
      {waiting && (
        <div className="gap-above">
          <p>
            {view.status === 'failed'
              ? t(
                  'Some of it may already be here. Whoever runs Ensemus for you has to look at what went wrong before carrying on with the same archive. Nothing is sent again by itself.',
                )
              : t(
                  'Whoever runs Ensemus for you brings the archive in from their own machine, so the private key that opens it never reaches this page. Give them the two references below.',
                )}
          </p>
          <dl className="gap-above">
            <dt>{t('Reference for this organization')}</dt>
            <dd>{organizationId}</dd>
            <dt>{t('Reference for this import')}</dt>
            <dd>{view.id}</dd>
          </dl>
        </div>
      )}
      {(view.sourceRelease || view.exportedAt) && (
        <dl className="gap-above">
          {view.exportedAt && (
            <>
              <dt>{t('Archive made')}</dt>
              <dd>{formatDateTime(view.exportedAt, t.language)}</dd>
            </>
          )}
          {view.sourceRelease && (
            <>
              <dt>{t('Made by release')}</dt>
              <dd>{view.sourceRelease}</dd>
            </>
          )}
          {view.finishedAt && (
            <>
              <dt>{t('Finished')}</dt>
              <dd>{formatDateTime(view.finishedAt, t.language)}</dd>
            </>
          )}
        </dl>
      )}
      {applied.length > 0 && (
        <div className="table-wrap gap-above">
          <Table>
            <TableCaption className="visually-hidden">
              {t('What arrived, by kind of record')}
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{t('Kind of record')}</TableHead>
                <TableHead scope="col">{t('Imported')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applied.map(([kind, count]) => (
                <TableRow key={kind}>
                  <TableCell>{recordKindWords(kind, t)}</TableCell>
                  <TableCell>{number(count)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {warnings.length > 0 && (
        <>
          <h3 className="gap-above">{t('Warnings')}</h3>
          <ul>
            {warnings.map(([code, count]) => (
              <li key={code} data-warning={code}>
                {t.parts(WARNING_WORDS[code], { count: <strong>{number(count)}</strong> })}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
