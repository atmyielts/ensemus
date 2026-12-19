// Owned by the retrieve slice (UX-22's service, QA-002). See docs/06-delivery/m5-slices.md. One box over
// what a person may see. Each kind filters inside its query, by the same rules its own pages use.
import { withTenantTx, type AppDatabase, type TenantContext } from '@ensemus/database';
import { sql } from 'drizzle-orm';
import { AppError } from '../errors';
import { readableWork } from '../work-access';
import { requireSearchPerson, searchLimit, searchQuery } from './retrieval';

export const COMPANY_SEARCH_KINDS = [
  'work_unit',
  'client',
  'project',
  'person',
  'team',
  'document',
  'record',
  'fact',
] as const;
export type CompanySearchKind = (typeof COMPANY_SEARCH_KINDS)[number];

export type CompanySearchHit = {
  kind: CompanySearchKind;
  id: string;
  /** What to show. Only ever a name the viewer can already see, or for a document an excerpt. */
  title: string;
  excerpt: string | null;
  /** A path inside this organization, with no origin, and never built from anything a user typed. */
  path: string;
};

/**
 * Work through `knowledge.can_read_work`, documents through the ACL, people and teams as the People page
 * shows them. A custom record by its own reader rule, and a fact only with its subject and every source
 * behind it readable, which is what the facts page asks. Two tenants holding the same name see only their own (QA-002). Refuses a service context.
 */
export async function searchCompany(
  database: AppDatabase,
  context: TenantContext,
  input: { query: string; kinds?: readonly CompanySearchKind[]; limit?: number },
): Promise<readonly CompanySearchHit[]> {
  if (context.actorType === 'service') throw new AppError('FORBIDDEN');
  const query = searchQuery(input.query, 200);
  const limit = searchLimit(input.limit);
  const kinds = input.kinds ?? COMPANY_SEARCH_KINDS;
  if (
    kinds.length > COMPANY_SEARCH_KINDS.length ||
    kinds.some((kind) => !COMPANY_SEARCH_KINDS.includes(kind))
  )
    throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    await requireSearchPerson(tx, context);
    if (!query || !kinds.length) return [];
    const org = context.organizationId;
    const base = `/o/${org}`;
    // All kinds rank inside their authorized query, before the shared limit. There is no total that
    // could count hidden documents or restricted work, and no email is searched behind the People UI.
    const result = await tx.execute<CompanySearchHit>(sql`
      with hits as (
        select 'work_unit'::text as kind, w.id, w.title, null::text as excerpt,
               ${base + '/work/'} || w.id::text as path,
               ts_rank_cd(to_tsvector('simple', w.title), websearch_to_tsquery('simple', ${query})) as score
          from work.work_units w
         where ${kinds.includes('work_unit')} and w.organization_id = ${org}::uuid
           and ${readableWork(sql`w.id`, sql`app.current_membership_id()`)}
           and to_tsvector('simple', w.title) @@ websearch_to_tsquery('simple', ${query})
        union all
        select 'client', c.id, c.display_name, case when c.archived_at is null then null::text else 'Archived' end,
               ${base + '/clients/'} || c.id::text,
               ts_rank_cd(to_tsvector('simple', c.display_name), websearch_to_tsquery('simple', ${query}))
          from work.clients c
         where ${kinds.includes('client')} and c.organization_id = ${org}::uuid
           and knowledge.can_read_fact_subject('client:' || c.id::text)
           and to_tsvector('simple', c.display_name) @@ websearch_to_tsquery('simple', ${query})
        union all
        select 'project', p.id, p.name,
               case when p.archived_at is null and not exists(select 1 from work.clients pc
                 where pc.organization_id = p.organization_id and pc.id = p.client_id and pc.archived_at is not null)
                 then null::text else 'Archived' end,
               ${base + '/projects/'} || p.id::text,
               ts_rank_cd(to_tsvector('simple', p.name), websearch_to_tsquery('simple', ${query}))
          from work.projects p
         where ${kinds.includes('project')} and p.organization_id = ${org}::uuid
           and knowledge.can_read_fact_subject('project:' || p.id::text)
           and to_tsvector('simple', p.name) @@ websearch_to_tsquery('simple', ${query})
        union all
        select 'person', m.id, u.name, null::text, ${base + '/people/'} || m.id::text,
               ts_rank_cd(to_tsvector('simple', u.name), websearch_to_tsquery('simple', ${query}))
          from org.memberships m join identity.users u on u.id = m.user_id
         where ${kinds.includes('person')} and m.organization_id = ${org}::uuid
           and to_tsvector('simple', u.name) @@ websearch_to_tsquery('simple', ${query})
        union all
        select 'team', t.id, t.name, null::text, ${base + '/people/teams/'} || t.id::text,
               ts_rank_cd(to_tsvector('simple', t.name), websearch_to_tsquery('simple', ${query}))
          from org.teams t
         where ${kinds.includes('team')} and t.organization_id = ${org}::uuid
           and to_tsvector('simple', t.name) @@ websearch_to_tsquery('simple', ${query})
        union all
        select 'document', d.id, d.title, left(passage.text_body, 240), ${base + '/knowledge/sources/'} || d.source_id::text,
               greatest(ts_rank_cd(to_tsvector('simple', d.title), websearch_to_tsquery('simple', ${query})), passage.score)
          from knowledge.documents d
          join knowledge.sources s on s.organization_id = d.organization_id and s.id = d.source_id
          join lateral (
            select c.text_body, ts_rank_cd(c.lexemes, websearch_to_tsquery('english', ${query})) as score
              from knowledge.chunks c
             where c.organization_id = d.organization_id and c.document_id = d.id
               and c.source_id in (select knowledge.readable_source_ids(app.current_membership_id()))
             order by score desc, c.id limit 1
          ) passage on true
         where ${kinds.includes('document')} and d.organization_id = ${org}::uuid
           and d.state = 'searchable' and d.superseded_at is null and s.state = 'active'
           and d.source_id in (select knowledge.readable_source_ids(app.current_membership_id()))
           and (to_tsvector('simple', d.title) @@ websearch_to_tsquery('simple', ${query}) or passage.score > 0)
        union all
        select 'record', r.id, r.display_name, t.display_name, ${base + '/objects/records/'} || r.id::text,
               ts_rank_cd(to_tsvector('simple', r.display_name), websearch_to_tsquery('simple', ${query}))
          from objects.records r
          join objects.types t on t.organization_id = r.organization_id and t.id = r.type_id
         where ${kinds.includes('record')} and r.organization_id = ${org}::uuid and r.deleted_at is null
           and objects.record_readable(r.id, app.current_membership_id())
           and to_tsvector('simple', r.display_name) @@ websearch_to_tsquery('simple', ${query})
        union all
        select 'fact', f.id,
               case when jsonb_typeof(f.claim) = 'string' then left(f.claim #>> '{}', 300) else 'Structured claim' end,
               null::text, ${base + '/knowledge/facts/'} || f.id::text,
               ts_rank_cd(jsonb_to_tsvector('simple', f.claim, '["string","numeric"]'), websearch_to_tsquery('simple', ${query}))
          from knowledge.facts f
         where ${kinds.includes('fact')} and f.organization_id = ${org}::uuid
           and f.trust_state not in ('rejected', 'superseded')
           and (f.valid_until is null or f.valid_until > now())
           and knowledge.can_read_fact_subject(f.subject_ref)
           and exists (select 1 from knowledge.fact_evidence e
                 where e.organization_id = f.organization_id and e.fact_id = f.id)
           and not exists (select 1 from knowledge.fact_evidence e
                 where e.organization_id = f.organization_id and e.fact_id = f.id
                   and not exists (select 1 from knowledge.chunks c
                     join knowledge.documents d on d.organization_id = c.organization_id and d.id = c.document_id
                    where c.organization_id = e.organization_id and c.id = e.chunk_id
                      and c.content_sha256 = e.content_sha256 and d.state = 'searchable'
                      and e.source_id in (select knowledge.readable_source_ids(app.current_membership_id()))))
           and jsonb_to_tsvector('simple', f.claim, '["string","numeric"]') @@ websearch_to_tsquery('simple', ${query})
      ) select kind, id, title, excerpt, path from hits order by score desc, kind, id limit ${limit}
    `);
    return result.rows;
  });
}
