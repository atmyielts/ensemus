import { Card } from '@/components/ui/card';
import { listImportedDefinitions } from '@ensemus/application';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHead } from '@/components/ui';
import { recordKindWords } from '@/lib/archive-words';
import { phrases, type Text } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

const CLASSIFICATION: Readonly<Record<string, string>> = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
});

function definitionLabel(
  row: Awaited<ReturnType<typeof listImportedDefinitions>>[number],
  t: Text,
) {
  if (row.record.kind === 'marketplace_publisher_history')
    return `${t('Marketplace publisher')} · ${row.record.display_name}`;
  if (row.record.kind === 'residency_requirement') {
    const known = row.record.scope;
    // English shows the level as it is stored.
    const scope =
      known === 'all'
        ? t('All data')
        : t.language === 'en'
          ? known
          : t(CLASSIFICATION[known] ?? known);
    return `${t('Residency')} · ${scope} · ${row.record.region}`;
  }
  return `${recordKindWords(row.record_kind, t)} · ${row.source_id}`;
}

export const generateMetadata = titled('Imported definitions');
export default async function ImportedDefinitionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ after?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { after } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (!['owner', 'admin'].includes(context.role)) notFound();
  const rows = await listImportedDefinitions(database, context, { ...(after ? { after } : {}) });
  const last = rows.at(-1);
  return (
    <>
      <PageHead
        title={t('Imported definitions')}
        description={t(
          'Review the settings and reference records brought from another organization.',
        )}
      />
      <Card asChild>
        <section className="card" aria-labelledby="definition-review">
          <h2 id="definition-review">{t('These records need review')}</h2>
          <p>
            {t(
              'Nothing listed here is active. Agent publications, provider permissions and verified facts must be checked again here before use. Uploaded originals are processed locally; search indexes and private transcripts are not imported.',
            )}
          </p>
          <p>
            {t(
              'Review each definition with its owner before entering it through the relevant setup screen. Connections need new credentials and a fresh permission check. Imported fact claims remain unverified reference material.',
            )}
          </p>
          {rows.length === 0 ? (
            <p>{t('No imported definitions are available on this page.')}</p>
          ) : (
            rows.map((row) => (
              <details key={`${row.record_kind}:${row.source_id}`}>
                <summary className="[overflow-wrap:anywhere]">{definitionLabel(row, t)}</summary>
                {row.record.kind === 'residency_requirement' && (
                  <p>
                    <Link href={`/o/${organizationId}/deployment`}>
                      {t('See where your data is kept')}
                    </Link>
                  </p>
                )}
                <pre className="record-text">{JSON.stringify(row.record, null, 2)}</pre>
              </details>
            ))
          )}
          {rows.length === 100 && last && (
            <p>
              <Link
                href={`/o/${organizationId}/data/definitions?after=${encodeURIComponent(`${last.source_id}:${last.record_kind}`)}`}
              >
                {t('More imported definitions')}
              </Link>
            </p>
          )}
          <p>
            <Link href={`/o/${organizationId}/data`}>{t('Back to export and import')}</Link>
          </p>
        </section>
      </Card>
    </>
  );
}
