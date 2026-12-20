import { Card } from '@/components/ui/card';
import { AppError } from '@ensemus/application';
import { listFacts } from '@ensemus/application/knowledge/facts';
import Link from 'next/link';
import {
  PageHead,
  Empty,
  ErrorNotice,
  ClassificationBadge,
  StatusBadge,
  ActionLink,
} from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Company facts');
export default async function FactsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId),
    q = await searchParams,
    t = await getText();
  let error: string | undefined;
  const page = await listFacts(database, context, {
    ...(q.cursor ? { after: q.cursor } : {}),
  }).catch((failure: unknown) => {
    if (!(failure instanceof AppError) || failure.code !== 'INVALID_INPUT') throw failure;
    error = 'INVALID_INPUT';
    return listFacts(database, context, {});
  });
  const search = `/o/${organizationId}/knowledge/search`,
    empty = !page.items.length;
  return (
    <>
      <PageHead
        title={t('Company facts')}
        description={t(
          'Short statements, such as a deadline or a contact, each backed by a passage from your documents. A fact is trusted once a second person has checked it.',
        )}
        actions={
          empty ? undefined : <ActionLink href={search}>{t('Propose from a passage')}</ActionLink>
        }
      />
      <ErrorNotice code={error} t={t} />
      {empty ? (
        <Empty
          title={t('No facts yet')}
          action={<ActionLink href={search}>{t('Find a passage')}</ActionLink>}
        >
          {t(
            'Every fact starts from a passage in one of your documents. Find the passage, then propose the fact from it.',
          )}
        </Empty>
      ) : (
        <Card asChild>
          <section className="card" aria-labelledby="facts-heading">
            <h2 id="facts-heading" className="visually-hidden">
              {t('Facts')}
            </h2>
            <ul className="list">
              {page.items.map((fact) => (
                <li key={fact.id}>
                  <div>
                    <Link href={`/o/${organizationId}/knowledge/facts/${fact.id}`}>
                      {typeof fact.claim === 'string' ? fact.claim : t('Structured claim')}
                    </Link>
                    <br />
                    <small>
                      {t(
                        fact.origin === 'model'
                          ? 'Proposed by an assistant'
                          : 'Proposed by a person',
                      )}{' '}
                      {t.count(
                        fact.evidence.length,
                        '· backed by 1 passage',
                        '· backed by {count} passages',
                      )}
                      {fact.evidence.some((e) => e.stale) && (
                        <> {t('· A document has a newer version. Check the passage again.')}</>
                      )}
                    </small>
                  </div>
                  <div className="row">
                    <ClassificationBadge value={fact.classification} t={t} />
                    <StatusBadge status={fact.trustState} t={t} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </Card>
      )}
      {page.next && (
        <p className="link-line">
          <Link href={`?cursor=${encodeURIComponent(page.next)}`}>{t('More facts')}</Link>
        </p>
      )}
    </>
  );
}
