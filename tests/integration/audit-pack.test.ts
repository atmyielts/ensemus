// ADR-067: the audit export pack, as the real roles. Generated data only. Written for CI's database run; it
// has not been run here. Only an owner or admin makes one, it holds only their own company's entries, its
// checksum matches its CSV, and making it is itself recorded.
import { createHash } from 'node:crypto';
import { AppError } from '@ensemus/application';
import { buildAuditPack } from '@ensemus/application/audit-pack';
import { openAppDatabase, type TenantContext } from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('audit export pack', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  const today = new Date().toISOString().slice(0, 10);

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
  });
  afterAll(async () => {
    await web?.close();
  });

  it('is made only by an owner or admin', async () => {
    await expect(buildAuditPack(web.db, member, { from: today, to: today })).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'FORBIDDEN',
    );
  });

  it('holds only its own company, matches its checksum, and is itself recorded', async () => {
    const first = await buildAuditPack(web.db, owner, { from: today, to: today });
    expect(first.manifest.organization_id).toBe(people.a.organizationId);
    expect(first.manifest.csv_sha256).toBe(createHash('sha256').update(first.csv).digest('hex'));
    const second = await buildAuditPack(web.db, owner, { from: today, to: today });
    expect(second.csv).toContain('audit.exported');
    expect(second.csv).not.toContain(people.b.organizationId);
  });
});
