import { Card } from '@/components/ui/card';
import { randomUUID } from 'node:crypto';
import { streamRuleFor } from '@ensemus/domain/business-connector';
import { BusinessProposalForm } from '@/components/business-proposal-form';
import { ClientWords } from '@/components/client-words';
import { getRuntime } from '@/server/runtime';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBusinessRecord, idSchema, listBusinessRecordReviewers } from '@ensemus/application';
import { PageHead, ClassificationBadge } from '@/components/ui';
import { LocalTime } from '@/components/local-time';
import { sourceStreamLabels, SourceRecordFields } from '@/components/source-record-fields';
import { getText, titled } from '@/server/language';
import { requireTenant, orNotFound } from '@/server/tenant';
export const generateMetadata = titled('Source record');
export default async function SourceRecordPage({
  params,
}: {
  params: Promise<{ organizationId: string; recordId: string }>;
}) {
  const t = await getText();
  const { organizationId, recordId } = await params,
    { database, context } = await requireTenant(organizationId),
    parsed = idSchema.safeParse(recordId);
  if (!parsed.success) notFound();
  const row = await orNotFound(getBusinessRecord(database, context, parsed.data));
  const enabled = getRuntime().config.connectorsEnabled;
  const fields = Object.entries(streamRuleFor(row.stream)?.fields ?? {})
    .filter(([, rule]) => rule.writable)
    .map(([name]) => name);
  const reviewers =
    enabled && row.classification !== 'restricted'
      ? await listBusinessRecordReviewers(database, context, row.id)
      : [];
  const proposal = {
    organizationId,
    recordId: row.id,
    sourceVersion: row.externalVersion,
    fields,
    reviewers,
    title: t('Review a source change'),
  };
  return (
    <div className="stack">
      <PageHead
        title={row.displayName ?? t('Untitled source record')}
        description={`${row.connectionDisplayName} · ${t(sourceStreamLabels[row.stream] ?? row.stream)}`}
        actions={<Link href={`/o/${organizationId}/records`}>{t('Records from other tools')}</Link>}
      />
      <Card asChild>
        <section className="card stack" aria-labelledby="source-snapshot-heading">
          <h2 id="source-snapshot-heading">{t('Last read from the source')}</h2>
          <div>
            <ClassificationBadge value={row.classification} t={t} />
          </div>
          <p>
            {t.parts(
              'Last read {date}. This is a stored copy; check the connected system for its latest state.',
              { date: <LocalTime iso={row.updatedAt.toISOString()} language={t.language} /> },
            )}
          </p>
          <dl className="details source-record-fields">
            <div>
              <dt>{t('Source reference', undefined, 'record')}</dt>
              <dd>{row.externalId}</dd>
            </div>
            <div>
              <dt>{t('Source version')}</dt>
              <dd>{row.externalVersion ?? t('Not provided by the source')}</dd>
            </div>
          </dl>
          <SourceRecordFields fields={row.fields} t={t} />
        </section>
      </Card>
      {row.classification === 'restricted' ? (
        <p>{t('Restricted source records cannot be proposed as external changes.')}</p>
      ) : !enabled ? (
        <p>
          {t('You can read this record here, but not propose a change.')}{' '}
          {t(
            'Connecting outside services isn’t turned on here. Whoever runs Ensemus for you can turn it on.',
          )}
        </p>
      ) : reviewers.length === 0 ? (
        <p>
          {t(
            'No independent reviewer with source access is available. Ask an administrator to arrange source access for a reviewer before proposing a change.',
          )}
        </p>
      ) : (
        <ClientWords t={t} areas={['source-change']}>
          {fields.length > 0 && row.externalVersion !== null && (
            <BusinessProposalForm {...proposal} requestKey={randomUUID()} kind="update" />
          )}
          {fields.length > 0 && row.externalVersion === null && (
            <p>
              {t(
                'The source did not provide a record version, so field changes must be made in the source system.',
              )}
            </p>
          )}
          {row.stream === 'ticketing.tickets' && (
            <BusinessProposalForm {...proposal} requestKey={randomUUID()} kind="note" />
          )}
          {row.stream.startsWith('accounting.') && (
            <BusinessProposalForm {...proposal} requestKey={randomUUID()} kind="invoice" />
          )}
          {fields.length === 0 &&
            !row.stream.startsWith('accounting.') &&
            row.stream !== 'ticketing.tickets' && (
              <p>{t('This source record has no fields that can be changed here.')}</p>
            )}
        </ClientWords>
      )}
    </div>
  );
}
