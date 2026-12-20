import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { AppError, listDirectory, listTeams, listWorkUnits } from '@ensemus/application';
import { listSources } from '@ensemus/application/knowledge/sources';
import { traverseGraph, type GraphTraversal } from '@ensemus/application/knowledge/graph';
import { GRAPH_NODE_TYPES, type GraphNodeType } from '@ensemus/domain/knowledge';
import Link from 'next/link';
import { PageHead, Empty, ErrorNotice } from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { phrase, phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
export const generateMetadata = titled('Related company records');
const KIND: Record<string, string> = phrases({
  client: 'Client',
  project: 'Project',
  membership: 'Person',
  team: 'Team',
  knowledge_source: 'Source',
});
/** How one record is linked to the next. In English, the link's own name reads as words. */
const RELATION: Record<string, string> = phrases({
  for_client: 'for client',
  in_project: 'in project',
  part_of: 'part of',
  accountable_for: 'accountable for',
  assigned_to: 'assigned to',
  member_of: 'member of',
  documents: phrase('documents'),
  account_lead_for: 'account lead for',
  responsible_for: 'responsible for',
  related_to: 'related to',
});
export default async function GraphPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId),
    query = await searchParams,
    t = await getText(),
    [sources, work, people, teams] = await Promise.all([
      listSources(database, context, {}),
      listWorkUnits(database, context),
      listDirectory(database, context),
      listTeams(database, context),
    ]);
  let result: GraphTraversal | undefined, error: string | undefined;
  if (query.from) {
    const [type, id] = query.from.split(':');
    if (!id || !GRAPH_NODE_TYPES.includes(type as GraphNodeType)) error = 'INVALID_INPUT';
    else
      result = await traverseGraph(database, context, {
        from: { type: type as GraphNodeType, id },
      }).catch((failure: unknown) => {
        if (!(failure instanceof AppError)) throw failure;
        error = failure.code;
        return undefined;
      });
  }
  const choices = [
    ...sources.items
      .filter((s) => s.canRead && s.state === 'active')
      .map((s) => ({
        id: `knowledge_source:${s.id}`,
        label: t('Source: {title}', { title: s.title ?? '' }),
      })),
    ...work.items.map((w) => ({
      id: `work_unit:${w.id}`,
      label: t('Work: {title}', { title: w.title }),
    })),
    ...people
      .filter((p) => p.status === 'active')
      .map((p) => ({
        id: `membership:${p.membershipId}`,
        label: t('Person: {name}', { name: p.name }),
      })),
    ...teams.map((team) => ({
      id: `team:${team.id}`,
      label: t('Team: {name}', { name: team.name }),
    })),
  ];
  const label = (type: string, id: string) =>
    result?.nodes.find((n) => n.type === type && n.id === id)?.label ?? t('Record');
  const kindName = (type: string) =>
    type === 'work_unit' ? t('Work', undefined, 'one') : t(KIND[type] ?? 'Record');
  return (
    <>
      <PageHead
        title={t('Related records')}
        description={t(
          'Pick a document, piece of work, person or team to see what it is connected to. You only ever see records you are allowed to see.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <form method="get" className="card inline-form graph-form">
        <Label>
          {t('Start from')}
          <NativeSelect name="from" required defaultValue={query.from ?? ''}>
            <option value="">{t('Choose a record')}</option>
            {choices.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </NativeSelect>
        </Label>
        <SubmitButton>{t('Show related records')}</SubmitButton>
      </form>
      {result && (
        <>
          {result.truncated && (
            <p className="notice">
              {t(
                'There are more connections than fit here, so only the closest ones are shown. Start from a nearer record to see the rest.',
              )}
            </p>
          )}
          {result.nodes.length < 2 ? (
            <Empty title={t('Nothing connected yet')}>
              {t('No other records you can see are connected to this one.')}
            </Empty>
          ) : (
            <Card asChild>
              <section className="card" aria-labelledby="related-heading">
                <div className="section-heading">
                  <h2 id="related-heading">{t('Connected records')}</h2>
                  <p>{t('Up to three steps away. Choose one to start from it instead.')}</p>
                </div>
                <ul className="list">
                  {result.nodes.map((n) => (
                    <li key={`${n.type}:${n.id}`}>
                      <div>
                        <Link href={`?from=${n.type}:${n.id}`}>{n.label}</Link>
                        <br />
                        <small>
                          {n.depth === 0
                            ? t('Where you started')
                            : t.count(n.depth, '1 step away', '{count} steps away')}
                        </small>
                      </div>
                      <span className="badge tag">{kindName(n.type)}</span>
                    </li>
                  ))}
                </ul>
                <details className="gap-above">
                  <summary>{t('How they are connected')}</summary>
                  <ul>
                    {result.edges.map((e, i) => (
                      <li key={i}>
                        {label(e.from.type, e.from.id)} ·{' '}
                        {t(RELATION[e.relation] ?? e.relation.replaceAll('_', ' '))} ·{' '}
                        {label(e.to.type, e.to.id)}
                      </li>
                    ))}
                  </ul>
                </details>
              </section>
            </Card>
          )}
        </>
      )}
    </>
  );
}
