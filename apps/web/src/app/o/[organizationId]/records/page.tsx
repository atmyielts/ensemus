import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { AppError, listBusinessRecords, type BusinessRecordList } from '@ensemus/application';
import { ActionLink, PageHead, Empty, ClassificationBadge, ErrorNotice } from '@/components/ui';
import { LocalTime } from '@/components/local-time';
import { sourceStreamLabels } from '@/components/source-record-fields';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { businessRecordQuery } from '@/server/business-record-api';
export const generateMetadata = titled('Records from other tools');
export default async function SourceRecordsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireTenant(organizationId),
    raw = await searchParams;
  const query = businessRecordQuery.safeParse(
    Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined && v !== '')),
  );
  let result: BusinessRecordList | null = null,
    error: string | undefined;
  if (!query.success) error = 'INVALID_INPUT';
  else {
    const q = query.data;
    try {
      result = await listBusinessRecords(database, context, {
        ...(q.connection_id ? { connectionId: q.connection_id } : {}),
        ...(q.stream ? { stream: q.stream } : {}),
        ...(q.cursor ? { after: q.cursor } : {}),
      });
    } catch (e) {
      if (e instanceof AppError && e.code === 'INVALID_INPUT') error = e.code;
      else throw e;
    }
  }
  const base = `/o/${organizationId}/records`,
    q = query.success ? query.data : {};
  const next = new URLSearchParams({
    ...(q.connection_id ? { connection_id: q.connection_id } : {}),
    ...(q.stream ? { stream: q.stream } : {}),
    cursor: result?.nextCursor ?? '',
  });
  return (
    <div className="stack">
      <PageHead
        title={t('Records from other tools')}
        description={t(
          "Selected fields last read from your connected systems. Your source's permissions decide what you can see here.",
        )}
      />
      <form method="get" className="card stack" action={base}>
        <Label htmlFor="record-stream">{t('Record kind')}</Label>
        <NativeSelect id="record-stream" name="stream" defaultValue={q.stream ?? ''}>
          <option value="">{t('All record kinds')}</option>
          {Object.entries(sourceStreamLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {t(label)}
            </option>
          ))}
        </NativeSelect>
        {q.connection_id ? (
          <input type="hidden" name="connection_id" value={q.connection_id} />
        ) : null}
        <div className="row">
          <button type="submit">{t('Apply filter')}</button>
          <Link href={base}>{t('Clear filters')}</Link>
        </div>
      </form>
      <ErrorNotice code={error} t={t} />
      {result?.items.length ? (
        <Card asChild>
          <section className="card" aria-labelledby="source-records-heading">
            <h2 id="source-records-heading">{t('Records you can read')}</h2>
            <ul className="list">
              {result.items.map((row) => (
                <li key={row.id}>
                  <div>
                    <Link href={`${base}/${row.id}`}>
                      {row.displayName ?? t('Untitled source record')}
                    </Link>
                    <p>
                      {row.connectionDisplayName} ·{' '}
                      {t(sourceStreamLabels[row.stream] ?? row.stream)}
                    </p>
                    <small>
                      {t.parts('Last read {date}', {
                        date: <LocalTime iso={row.updatedAt.toISOString()} language={t.language} />,
                      })}
                    </small>
                  </div>
                  <ClassificationBadge value={row.classification} t={t} />
                </li>
              ))}
            </ul>
          </section>
        </Card>
      ) : result ? (
        <Empty
          title={t('Nothing here yet')}
          action={
            can(context.role, 'connection.manage') ? (
              <ActionLink href={`/o/${organizationId}/connections`} variant="secondary">
                {t('Connect a tool')}
              </ActionLink>
            ) : (
              <ActionLink href={`/o/${organizationId}/objects`} variant="secondary">
                {t('See custom records')}
              </ActionLink>
            )
          }
        >
          {t(
            'Records from the tools your company connects appear here once they are shared with you or your team. Being an administrator does not add access.',
          )}
        </Empty>
      ) : null}
      {result?.nextCursor ? (
        <Link className="button secondary" href={`${base}?${next}`}>
          {t('Next records')}
        </Link>
      ) : null}
    </div>
  );
}
