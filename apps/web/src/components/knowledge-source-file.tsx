import { originalDownloadable, type ScanState } from '@ensemus/domain/knowledge';
import { ENGLISH, type Text } from '../lib/text';

/** What a person should know about a file before opening it. Nothing when the check found it clean. */
export function MalwareNotice({
  scanState,
  t = ENGLISH,
}: {
  scanState: ScanState | null;
  t?: Text;
}) {
  if (scanState === 'not_scanned')
    return (
      <p className="notice">
        {t('This file was not checked for malware. That is separate from who can see it.')}
      </p>
    );
  if (scanState === 'scan_failed')
    return (
      <p className="notice warn">
        {t(
          'The malware check of this file did not finish, so it may not be safe. Be careful if you download it.',
        )}
      </p>
    );
  return null;
}

/** The server refuses an infected file as well; this only avoids offering what it would refuse. */
export function DownloadSourceFile({
  organizationId,
  documentId,
  scanState,
  t = ENGLISH,
}: {
  organizationId: string;
  documentId: string;
  scanState: ScanState | null;
  t?: Text;
}) {
  if (!scanState || !originalDownloadable(scanState)) return null;
  return (
    <a
      className="button secondary"
      href={`/api/v1/organizations/${organizationId}/knowledge/documents/${documentId}/content`}
    >
      {t('Download source file')}
    </a>
  );
}
