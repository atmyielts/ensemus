import { AUDIT_PACK_MAX_DAYS, AUDIT_PACK_MAX_ROWS } from '@ensemus/domain/audit-pack';
import { notFound } from 'next/navigation';
import { BackLink, ErrorNotice, PageHead } from '@/components/ui';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { numberText } from '@/lib/moment-words';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Audit export');

export default async function AuditExportPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context } = await requireTenant(organizationId);
  if (context.role !== 'owner' && context.role !== 'admin') notFound();
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
  return (
    <>
      <BackLink href={`/o/${organizationId}/settings`}>{t('Administration')}</BackLink>
      <PageHead
        title={t('Audit export')}
        description={t(
          'Download who did what, and who tried what, over a range of days, as one file. It holds the entries as CSV and a manifest with their {checksum}, so an auditor can check nothing was changed. Making it is itself recorded.',
          { checksum: 'SHA-256' },
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      <section className="card fields">
        <form action={`/o/${organizationId}/automation/audit/pack`} method="get" className="fields">
          <Label htmlFor="audit-from">{t('From', undefined, 'first day')}</Label>
          <input id="audit-from" name="from" type="date" required defaultValue={monthAgo} />
          <Label htmlFor="audit-to">{t('To (inclusive)')}</Label>
          <input id="audit-to" name="to" type="date" required defaultValue={today} />
          <p className="muted">
            {t('Up to {days} days and {entries} entries in one file.', {
              days: AUDIT_PACK_MAX_DAYS,
              entries: numberText(AUDIT_PACK_MAX_ROWS, t.language),
            })}
          </p>
          <div>
            <Button type="submit">{t('Download')}</Button>
          </div>
        </form>
      </section>
    </>
  );
}
