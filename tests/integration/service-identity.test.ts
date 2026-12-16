// RC2 finding 3 against the real logins and 0844 (FLAGGED FOR HUMAN SECURITY REVIEW). A session that
// merely says it is a service gets nothing on the web tier's login, whatever it binds, and the workers work
// as before. Generated values only.
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  closeReviewsOfDepartedMembers,
  createWorkUnit,
  pgCode,
  requestWorkReview,
} from '@ensemus/application';
import {
  openAppDatabase,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { sql } from 'drizzle-orm';
import { knowledgeCanary, seedSearchableSource } from '../helpers/knowledge';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';
import { openTieredAppDatabase } from '../helpers/tiered-database';

describe('a service is a worker login, and nobody else (RC2 finding 3)', () => {
  const web = openAppDatabase(urls.app(), { max: 2 });
  const tiered = openTieredAppDatabase({ max: 3 });
  const workers = {
    ensemus_worker: openAppDatabase(urls.worker(), { max: 2 }),
    ensemus_connector: openAppDatabase(urls.connector(), { max: 1 }),
    ensemus_knowledge: openAppDatabase(urls.knowledge(), { max: 1 }),
  };
  let owner: TenantContext;
  let member: TenantContext;
  let service: TenantContext;
  let sourceId: string;
  const clientId = randomUUID();

  beforeAll(async () => {
    const pair = await makeTwoTenants(tiered.db);
    owner = pair.a.owner.context;
    member = pair.a.member.context;
    service = createServiceContext(owner.organizationId);
    const word = knowledgeCanary();
    sourceId = (
      await seedSearchableSource(tiered.db, owner, {
        title: word,
        classification: 'confidential',
        passages: [word],
        grants: [{ kind: 'membership', membershipId: owner.membershipId }],
      })
    ).sourceId;
    await withTenantTx(tiered.db, owner, (tx) =>
      tx.execute(sql`insert into work.clients (organization_id, id, display_name, classification, owner_membership_id)
        values (${owner.organizationId}, ${clientId}, 'Generated private client', 'restricted', ${owner.membershipId})`),
    );
  });
  afterAll(async () => {
    await Promise.all([
      web.close(),
      tiered.close(),
      ...Object.values(workers).map((w) => w.close()),
    ]);
  });

  const seen = (database: AppDatabase, context: TenantContext) =>
    withTenantTx(database, context, async (tx) => {
      const { rows } = await tx.execute<Record<string, number | boolean>>(sql`
        select knowledge.is_service_actor() as service,
          (select count(*)::int from knowledge.documents where source_id = ${sourceId}::uuid) as documents,
          (select count(*)::int from knowledge.chunks where source_id = ${sourceId}::uuid) as chunks,
          (select count(*)::int from work.clients where id = ${clientId}::uuid) as clients`);
      return rows[0];
    });

  it('reads no document, passage or client from the web login that claims to be one', async () => {
    expect(await seen(web.db, service)).toEqual({
      service: false,
      documents: 0,
      chunks: 0,
      clients: 0,
    });
    for (const [login, worker] of Object.entries(workers))
      expect(await seen(worker.db, service), login).toEqual({
        service: true,
        documents: 1,
        chunks: 1,
        clients: 1,
      });
    // The person the source is shared with is not affected, and neither is the one it is not.
    expect(await seen(web.db, owner)).toMatchObject({ documents: 1, chunks: 1, clients: 1 });
    expect(await seen(web.db, member)).toMatchObject({ documents: 0, chunks: 0, clients: 0 });
  });

  it('cannot grant, change or remove anything that way either', async () => {
    const attempts = [
      sql`insert into knowledge.source_grants (organization_id, source_id, principal_kind, membership_id)
          values (${owner.organizationId}, ${sourceId}, 'membership', ${member.membershipId})`,
      sql`insert into knowledge.documents (organization_id, source_id, version_no, title, content_sha256, size_bytes, media_type, classification)
          values (${owner.organizationId}, ${sourceId}, 2, 'Generated forged version', ${'a'.repeat(64)}, 1, 'text/plain', 'confidential')`,
      sql`insert into work.clients (organization_id, display_name, classification, owner_membership_id)
          values (${owner.organizationId}, 'Generated forged client', 'internal', ${member.membershipId})`,
    ];
    for (const attempt of attempts) {
      const error: unknown = await withTenantTx(web.db, service, (tx) => tx.execute(attempt)).then(
        () => null,
        (failure: unknown) => failure,
      );
      // Refused as someone with no authority here, and not for how the statement is written.
      expect(pgCode(error)).toBe('42501');
    }
    // Rows it cannot see are rows it cannot touch, and say nothing about themselves.
    for (const attempt of [
      sql`delete from knowledge.chunks where source_id = ${sourceId}::uuid`,
      sql`update knowledge.documents set title = 'Generated forged title' where source_id = ${sourceId}::uuid`,
      sql`delete from work.clients where id = ${clientId}::uuid`,
    ]) {
      const result = await withTenantTx(web.db, service, (tx) => tx.execute(attempt)).catch(() => ({
        rowCount: 0,
      }));
      expect(result.rowCount ?? 0).toBe(0);
    }
    expect(await seen(web.db, owner)).toMatchObject({ documents: 1, chunks: 1, clients: 1 });
  });

  it('cannot become a worker from there', async () => {
    const asApp = new pg.Client({ connectionString: urls.app() });
    await asApp.connect();
    try {
      await expect(asApp.query('set role ensemus_worker')).rejects.toThrow(/permission denied/);
      await expect(asApp.query('set session authorization ensemus_worker')).rejects.toThrow();
    } finally {
      await asApp.end();
    }
  });

  it('closes what waited on someone their company’s directory removed, in the worker', async () => {
    const work = await createWorkUnit(tiered.db, owner, { title: 'Generated reviewed work' });
    const review = await requestWorkReview(tiered.db, owner, {
      workUnitId: work.id,
      expectedVersion: work.version,
      approverMembershipId: member.membershipId,
    });
    const status = async () =>
      withTenantTx(workers.ensemus_worker.db, service, async (tx) => {
        const { rows } = await tx.execute<{ status: string }>(
          sql`select status from work.approvals where id = ${review.id}::uuid`,
        );
        return rows[0]?.status;
      });
    expect(await status()).toBe('pending');
    // As a SCIM call leaves it: the membership is disabled, and the web tier closed nothing.
    const su = new pg.Client({ connectionString: urls.superuser() });
    await su.connect();
    try {
      await su.query("set session_replication_role = 'replica'");
      await su.query("update org.memberships set status = 'disabled' where id = $1", [
        member.membershipId,
      ]);
    } finally {
      await su.end();
    }
    expect(await closeReviewsOfDepartedMembers(workers.ensemus_worker.db, service)).toBe(1);
    expect(await status()).toBe('cancelled');
    expect(await closeReviewsOfDepartedMembers(workers.ensemus_worker.db, service)).toBe(0);
  });
});
