import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { AppError } from '@ensemus/application';
import { searchCompany } from '@ensemus/application/knowledge/company-search';
import Link from 'next/link';
import { DestinationList, PageHead, Empty, ErrorNotice } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { findPlaces } from '@/lib/find-places';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { hiddenAreas } from '@/server/skill-runtime';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Search the company');
const KIND: Record<string, string> = phrases({
  client: 'Client',
  project: 'Project',
  person: 'Person',
  team: 'Team',
  document: 'Source passage',
  record: 'Custom record',
  fact: 'Fact',
});
export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId),
    query = await searchParams,
    t = await getText();
  const q = typeof query.q === 'string' ? query.q : '';
  let error: string | undefined;
  const hits = q.trim()
    ? await searchCompany(database, context, { query: q }).catch((failure: unknown) => {
        if (!(failure instanceof AppError) || failure.code !== 'INVALID_INPUT') throw failure;
        error = 'INVALID_INPUT';
        return [];
      })
    : [];
  const places = findPlaces(
    t,
    { base: `/o/${organizationId}`, role: context.role, hidden: hiddenAreas() },
    q,
  );
  const kindName = (kind: string) =>
    kind === 'work_unit' ? t('Work', undefined, 'one') : t(KIND[kind] ?? 'Record');
  return (
    <div className="stack">
      <PageHead
        title={t('Search the company')}
        description={t(
          'Find work, people, teams, clients, projects, custom records, facts and passages in documents. You only see what you are allowed to see.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <form method="get" role="search" className="card inline-form company-search-form">
        <Label>
          {t('Search')}
          <Input
            type="search"
            name="q"
            required
            maxLength={200}
            defaultValue={q.slice(0, 200)}
            placeholder={t('A name, a word or a phrase')}
          />
        </Label>
        <SubmitButton>{t('Search')}</SubmitButton>
      </form>
      {places.length > 0 && (
        <section aria-labelledby="places-heading">
          <h2 id="places-heading">{t('Go to')}</h2>
          <DestinationList label={t('Go to')} items={places} />
        </section>
      )}
      {q.trim() &&
        (!hits.length && places.length > 0 ? (
          <p className="muted">{t('No work, people or documents match that search.')}</p>
        ) : !hits.length ? (
          <Empty title={t('Nothing matches that search')}>
            {t(
              'Try a shorter word, or part of a name. Results only include things you have access to.',
            )}
          </Empty>
        ) : (
          <section className="stack" aria-labelledby="results-heading">
            <div className="section-heading">
              <h2 id="results-heading">{t('Results')}</h2>
              <p>{t.count(hits.length, '1 match', '{count} matches')}</p>
            </div>
            <Card asChild>
              <div className="card">
                <ol className="list result-list">
                  {hits.map((hit) => (
                    <li key={`${hit.kind}:${hit.id}`}>
                      <div className="result-title">
                        <Link href={hit.path}>{hit.title}</Link>
                        <span className="badge tag">{kindName(hit.kind)}</span>
                      </div>
                      {hit.excerpt && <p className="result-snippet">{hit.excerpt}</p>}
                    </li>
                  ))}
                </ol>
              </div>
            </Card>
          </section>
        ))}
    </div>
  );
}
