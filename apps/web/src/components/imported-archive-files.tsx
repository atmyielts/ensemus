import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import Link from 'next/link';
import type { ImportedArchiveFileView } from '@ensemus/application';
import { numberText } from '@/lib/moment-words';
import { ENGLISH, type Text } from '@/lib/text';
import { formatDateTime } from './ui';

export function ImportedArchiveFiles({
  organizationId,
  importId,
  files,
  after,
  t = ENGLISH,
}: {
  organizationId: string;
  importId: string;
  files: readonly ImportedArchiveFileView[];
  after?: string;
  t?: Text;
}) {
  const base = `/api/v1/organizations/${organizationId}/imports/${importId}/files`;
  return (
    <>
      <p>
        {t(
          'These files are kept separately because their original input permissions could not be proven. They are not attached to work and are never used by an assistant automatically.',
        )}
      </p>
      <p>
        {t.parts(
          "Download a ready file to review it. If appropriate, attach it yourself using Files on the {link}. This creates a new human upload; it does not approve the archive's original provenance.",
          {
            link: (
              <Link href={`/o/${organizationId}/work?view=list`}>{t('right piece of work')}</Link>
            ),
          },
        )}
      </p>
      {files.length === 0 ? (
        <p className="muted">
          {t(
            'No archived files are ready for this account. Files can also be blocked by current permissions or awaiting cleanup.',
          )}
        </p>
      ) : (
        <div className="table-wrap">
          <Table>
            <TableCaption className="visually-hidden">
              {t('Archived files held for review')}
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{t('File')}</TableHead>
                <TableHead scope="col">{t('Received', undefined, 'date')}</TableHead>
                <TableHead scope="col">{t('State')}</TableHead>
                <TableHead scope="col">{t('Review', undefined, 'column')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {files.map((file) => (
                <TableRow key={file.sourceArtifactId}>
                  <TableHead scope="row">
                    {file.name ?? t('Protected archived file')}
                    <div className="muted">
                      {t.count(file.sizeBytes, '{size} bytes', '{size} bytes', {
                        size: numberText(file.sizeBytes, t.language),
                      })}
                    </div>
                  </TableHead>
                  <TableCell>{formatDateTime(file.createdAt, t.language)}</TableCell>
                  <TableCell>
                    {file.state === 'purged'
                      ? t('Removed')
                      : file.state === 'closing'
                        ? t('Awaiting verified cleanup')
                        : file.state !== 'quarantined'
                          ? t('Needs whoever runs Ensemus for you')
                          : file.reviewable
                            ? t('Awaiting your review')
                            : t('Blocked by current permissions')}
                  </TableCell>
                  <TableCell>
                    {file.reviewable ? (
                      <a href={`${base}/${file.sourceArtifactId}/download`}>
                        {t('Download to review')}
                      </a>
                    ) : (
                      <span className="muted">{t('Not available for download')}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {files.length === 50 && (
        <p>
          <Link
            href={`/o/${organizationId}/data?files_after=${files.at(-1)!.sourceArtifactId}#data-files`}
          >
            {t('More archived files')}
          </Link>
        </p>
      )}
      {after && (
        <p>
          <Link href={`/o/${organizationId}/data#data-files`}>{t('Back to the first files')}</Link>
        </p>
      )}
    </>
  );
}
