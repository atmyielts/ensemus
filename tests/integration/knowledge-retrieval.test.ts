// Real roles, generated documents. Written before the service; execution is owed after integration.
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppError } from '@ensemus/application';
import { retrieveHybrid, searchLexical } from '@ensemus/application/knowledge/retrieval';
import { ensureEmbeddingSpace } from '@ensemus/application/knowledge/embeddings';
import { seedQualifiedKnowledgeRoute } from '../helpers/knowledge-models';
import {
  getSource,
  raiseSourceClassification,
  setSourceGrants,
} from '@ensemus/application/knowledge/sources';
import {
  createOrganization,
  knowledgeDocuments,
  knowledgeEmbeddings,
  openAppDatabase,
  resolveTenantContext,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { eq } from 'drizzle-orm';
import { EXACT_VECTOR_SEARCH_MAX_ROWS } from '@ensemus/domain/knowledge';
import { knowledgeCanary, seedMember, seedSearchableSource, sha256 } from '../helpers/knowledge';
import { urls } from '../helpers/stack';
import { openTieredAppDatabase } from '../helpers/tiered-database';

describe('authorized lexical and hybrid retrieval', () => {
  let database: ReturnType<typeof openAppDatabase>;
  let auth: pg.Client;
  let owner: TenantContext;
  let reader: TenantContext;
  let foreign: TenantContext;
  beforeAll(async () => {
    database = openTieredAppDatabase();
    auth = new pg.Client({ connectionString: urls.auth() });
    await auth.connect();
    const createOwner = async () => {
      const id = randomUUID();
      await auth.query('insert into identity.users (id,name,email) values ($1,$2,$3)', [
        id,
        'Same person',
        `${id}@example.invalid`,
      ]);
      const org = await createOrganization(database.db, {
        userId: id,
        name: 'Same company',
        commercialMode: 'sovereign',
      });
      return resolveTenantContext(database.db, id, org.organizationId);
    };
    owner = await createOwner();
    foreign = await createOwner();
    const member = await seedMember(database.db, owner, auth);
    reader = await resolveTenantContext(database.db, member.userId, owner.organizationId);
  });
  afterAll(async () => {
    await auth.end();
    await database.close();
  });
  const seed = (text: string, membershipId = reader.membershipId) =>
    seedSearchableSource(database.db, owner, {
      passages: [text],
      grants: [{ kind: 'membership', membershipId }],
    });

  it('refuses service search and reveals nothing when an owner names a source without a grant', async () => {
    const word = knowledgeCanary();
    const source = await seed(word);
    await expect(
      searchLexical(database.db, createServiceContext(owner.organizationId), { query: word }),
    ).rejects.toEqual(new AppError('FORBIDDEN'));
    expect(
      await searchLexical(database.db, owner, { query: word, sourceIds: [source.sourceId] }),
    ).toEqual([]);
    expect(
      await searchLexical(database.db, foreign, { query: word, sourceIds: [source.sourceId] }),
    ).toEqual([]);
    expect(await retrieveHybrid(database.db, owner, { query: word, queryVector: null })).toEqual({
      mode: 'lexical',
      passages: [],
    });
  });
  it('uses exact ACL scope, English full text, stable ranks and bound query text', async () => {
    const word = knowledgeCanary();
    const source = await seed(`${word} running horses. <script>untrusted</script>`);
    const hits = await searchLexical(database.db, reader, {
      query: `${word} running`,
      sourceIds: [source.sourceId.toUpperCase()],
    });
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({
      sourceId: source.sourceId,
      text: `${word} running horses. <script>untrusted</script>`,
      lexicalRank: 1,
      vectorRank: null,
    });
    expect(await searchLexical(database.db, reader, { query: word, sourceIds: [] })).toEqual([]);
    expect(
      await searchLexical(database.db, reader, { query: "'; DROP TABLE knowledge.chunks; --" }),
    ).toEqual([]);
    expect(await searchLexical(database.db, reader, { query: word })).toHaveLength(1);
  });
  it('revoking a grant takes effect on the very next search', async () => {
    const word = knowledgeCanary();
    const source = await seed(word);
    expect(await searchLexical(database.db, reader, { query: word })).toHaveLength(1);
    const grants = (await getSource(database.db, owner, source.sourceId)).grants;
    await setSourceGrants(database.db, owner, {
      sourceId: source.sourceId,
      expectedVersion: 1,
      add: [],
      removeGrantIds: grants.map((grant) => grant.id),
    });
    expect(await searchLexical(database.db, reader, { query: word })).toEqual([]);
    expect(await retrieveHybrid(database.db, reader, { query: word, queryVector: null })).toEqual({
      mode: 'lexical',
      passages: [],
    });
  });
  it('carries the strongest current source and document class, and hides superseded chunks', async () => {
    const word = knowledgeCanary();
    const source = await seed(word);
    await raiseSourceClassification(database.db, owner, {
      sourceId: source.sourceId,
      expectedVersion: 1,
      classification: 'restricted',
    });
    expect((await searchLexical(database.db, reader, { query: word }))[0]?.classification).toBe(
      'restricted',
    );
    await withTenantTx(database.db, createServiceContext(owner.organizationId), (tx) =>
      tx
        .update(knowledgeDocuments)
        .set({ supersededAt: new Date() })
        .where(eq(knowledgeDocuments.id, source.documentId)),
    );
    expect(await searchLexical(database.db, reader, { query: word })).toEqual([]);
  });
  it('fuses exact vectors only in the active space and falls back when none is authorized', async () => {
    const word = knowledgeCanary();
    const lexical = await seed(word);
    const semanticText = knowledgeCanary();
    const semantic = await seed(semanticText);
    const hidden = await seed(knowledgeCanary(), owner.membershipId);
    const retiredRoute = await seedQualifiedKnowledgeRoute(database.db, owner, {
      dimension: 2,
      modelId: 'generated-two',
      vectorSpaceVersion: '1',
    });
    const retired = (
      await ensureEmbeddingSpace(
        database.db,
        createServiceContext(owner.organizationId),
        retiredRoute,
      )
    ).id;
    const activeRoute = await seedQualifiedKnowledgeRoute(database.db, owner, {
      dimension: 3,
      modelId: 'generated-three',
      vectorSpaceVersion: '1',
    });
    const spaceId = (
      await ensureEmbeddingSpace(
        database.db,
        createServiceContext(owner.organizationId),
        activeRoute,
      )
    ).id;
    await withTenantTx(database.db, createServiceContext(owner.organizationId), async (tx) => {
      await tx.insert(knowledgeEmbeddings).values([
        {
          organizationId: owner.organizationId,
          chunkId: semantic.chunkIds[0]!,
          sourceId: semantic.sourceId,
          spaceId,
          dimension: 3,
          embedding: [1, 0, 0],
          contentSha256: sha256(semanticText),
        },
        {
          organizationId: owner.organizationId,
          chunkId: lexical.chunkIds[0]!,
          sourceId: lexical.sourceId,
          spaceId: retired,
          dimension: 2,
          embedding: [1, 0],
          contentSha256: sha256(word),
        },
        {
          organizationId: owner.organizationId,
          chunkId: hidden.chunkIds[0]!,
          sourceId: hidden.sourceId,
          spaceId,
          dimension: 3,
          embedding: [1, 0, 0],
          contentSha256: sha256('hidden'),
        },
      ]);
    });
    const hybrid = await retrieveHybrid(database.db, reader, {
      query: word,
      queryVector: { spaceId, vector: [1, 0, 0] },
    });
    expect(hybrid.mode).toBe('hybrid');
    expect(hybrid.passages.map((hit) => hit.sourceId).sort()).toEqual(
      [lexical.sourceId, semantic.sourceId].sort(),
    );
    expect(hybrid.passages.find((hit) => hit.sourceId === semantic.sourceId)?.vectorRank).toBe(1);
    expect(
      (
        await retrieveHybrid(database.db, reader, {
          query: word,
          queryVector: { spaceId, vector: [1, 0, 0] },
          sourceIds: [lexical.sourceId],
        })
      ).mode,
    ).toBe('lexical');
    expect(
      (
        await retrieveHybrid(database.db, reader, {
          query: word,
          queryVector: { spaceId: retired, vector: [1, 0] },
        })
      ).mode,
    ).toBe('lexical');
    await expect(
      retrieveHybrid(database.db, reader, {
        query: word,
        queryVector: { spaceId, vector: [1, 0] },
      }),
    ).rejects.toEqual(new AppError('INVALID_INPUT'));
    await expect(
      retrieveHybrid(database.db, reader, {
        query: word,
        queryVector: { spaceId, vector: [NaN, 0, 0] },
      }),
    ).rejects.toEqual(new AppError('INVALID_INPUT'));
  });
  it('walks the HNSW index past a large authorized set, and never past the ACL', async () => {
    // ADR-029 D6 addendum. More authorized vectors than the exact threshold, in an indexed width, so
    // retrieval takes the approximate path; a hidden source holds the query's exact vector as well.
    const dimension = 384;
    const vectorOf = (n: number) =>
      Array.from({ length: dimension }, (_, d) => Math.sin((n + 1) * (d + 1) * 0.37));
    const word = knowledgeCanary();
    const readable = await seedSearchableSource(database.db, owner, {
      passages: [word],
      grants: [{ kind: 'membership', membershipId: reader.membershipId }],
      generatedChunks: EXACT_VECTOR_SEARCH_MAX_ROWS + 50,
    });
    const hidden = await seed(knowledgeCanary(), owner.membershipId);
    const route = await seedQualifiedKnowledgeRoute(database.db, owner, {
      dimension,
      modelId: 'generated-hnsw',
      vectorSpaceVersion: '1',
    });
    const service = createServiceContext(owner.organizationId);
    const spaceId = (await ensureEmbeddingSpace(database.db, service, route)).id;
    // Build the exact production index once over the full fixture. Incremental HNSW maintenance
    // spends most of this test's limit on seeding. A transaction keeps both data and index changes
    // atomic. The actual inserts still go through the native tenant service role and its guards.
    const fixture = new pg.Client({ connectionString: urls.superuser() });
    await fixture.connect();
    try {
      await fixture.query('begin');
      const index = await fixture.query<{ definition: string }>(`
        select pg_get_indexdef('knowledge.knowledge_embeddings_hnsw_384'::regclass) as definition
        where exists (select 1 from pg_roles where rolname='ensemus_delegation_qualification_ci')
      `);
      const definition = index.rows[0]?.definition;
      if (!definition) throw new Error('A qualification database and its HNSW index are required');
      await fixture.query('drop index knowledge.knowledge_embeddings_hnsw_384');

      await fixture.query('set local session authorization ensemus_worker');
      await fixture.query(
        "select set_config('app.organization_id',$1,true),set_config('app.actor_type','service',true)",
        [owner.organizationId],
      );
      await fixture.query(
        `insert into knowledge.embeddings (organization_id, chunk_id, source_id, space_id,
           dimension, embedding, content_sha256)
         select c.organization_id, c.id, c.source_id, $1::uuid, $2::integer,
                (select array_agg(sin((c.ordinal + 1) * d * 0.37) order by d)
                   from generate_series(1, $2::integer) d)::public.vector,
                c.content_sha256
           from knowledge.chunks c
          where c.organization_id=$3::uuid and c.document_id=$4::uuid`,
        [spaceId, dimension, owner.organizationId, readable.documentId],
      );
      await fixture.query(
        `insert into knowledge.embeddings (organization_id, chunk_id, source_id, space_id,
           dimension, embedding, content_sha256)
         values ($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::integer,$6::public.vector,$7)`,
        [
          owner.organizationId,
          hidden.chunkIds[0]!,
          hidden.sourceId,
          spaceId,
          dimension,
          `[${vectorOf(4321).join(',')}]`,
          sha256('hidden'),
        ],
      );

      await fixture.query('reset session authorization');
      await fixture.query("set local maintenance_work_mem='128 MB'");
      // The test container's shared-memory mount has less space than a parallel HNSW build.
      // Building the same index serially keeps that workspace in the fixture backend.
      await fixture.query('set local max_parallel_maintenance_workers=0');
      await fixture.query(definition);
      // This fixture queries immediately after bulk loading, before autoanalyze can run.
      await fixture.query(
        'analyze knowledge.embeddings, knowledge.chunks, knowledge.documents, knowledge.sources',
      );
      await fixture.query('commit');
    } catch (error) {
      await fixture.query('rollback');
      throw error;
    } finally {
      await fixture.end();
    }
    const result = await retrieveHybrid(database.db, reader, {
      query: word,
      queryVector: { spaceId, vector: vectorOf(4321) },
    });
    expect(result.vectorSearch).toBe('approximate');
    const vectorHits = result.passages.filter((hit) => hit.vectorRank !== null);
    expect(vectorHits.length).toBeGreaterThan(0);
    expect(result.passages.every((hit) => hit.sourceId === readable.sourceId)).toBe(true);
    // The nearest authorized vector is the one generated from the same seed.
    expect(vectorHits.find((hit) => hit.vectorRank === 1)?.text).toBe('generated passage 4321');
    // The owner, who cannot read the readable source, gets neither it nor anything approximate.
    const ownerResult = await retrieveHybrid(database.db, owner, {
      query: word,
      queryVector: { spaceId, vector: vectorOf(4321) },
    });
    expect(ownerResult.vectorSearch).toBe('exact');
    expect(ownerResult.passages.map((hit) => hit.sourceId)).toEqual([hidden.sourceId]);
  }, 300_000);
});
