import { randomUUID } from 'node:crypto';
import { listMyOutcomeDrafts } from '@ensemus/application/outcomes';
import Link from 'next/link';
import { BackLink, Empty, PageHead } from '@/components/ui';
import { ComposeForm } from '@/components/experience/compose-form';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Write it in your own words');
export default async function ComposePage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireTenant(organizationId),
    drafts = await listMyOutcomeDrafts(database, context),
    base = `/o/${organizationId}`;
  return (
    <ClientWords t={t} areas={['outcome']}>
      <BackLink href={`${base}/work?view=list`}>{t('All work')}</BackLink>
      <PageHead
        title={t('Write it in your own words')}
        description={t(
          'Say what you want in a sentence. You get a private preview to check and edit, then decide whether to create the work.',
        )}
      />
      <p className="notice form-width">
        {t(
          'Only you can see these drafts. The details suggested for you come from simple rules, not AI.',
        )}
      </p>
      <ComposeForm
        organizationId={organizationId}
        requestKey={randomUUID()}
        today={new Date().toISOString().slice(0, 10)}
      />
      <section className="gap-above-large form-width" aria-labelledby="my-outcome-drafts">
        <h2 id="my-outcome-drafts">{t('Your recent drafts')}</h2>
        {drafts.length ? (
          <ul className="list card">
            {drafts.map((d) => (
              <li key={d.id}>
                <Link href={`${base}/compose/${d.id}`}>{d.preview.title}</Link>
                <small>
                  {d.status === 'draft'
                    ? t('Needs your review')
                    : d.status === 'authorized'
                      ? t('Work created')
                      : t('Discarded')}
                </small>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>
            {t(
              'No drafts yet. What you write is kept here until you create the work or discard it.',
            )}
          </Empty>
        )}
      </section>
    </ClientWords>
  );
}
