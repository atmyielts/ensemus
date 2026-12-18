// ADR-063 and 0909: personal digests, as the real roles. Generated data only. Written for CI's database run;
// it has not been run here. A person changes only their own; a chat must be their own; another company's
// pass sends nothing.
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import { listMyDigests, runDigests, saveMyDigest } from '@ensemus/application/digests';
import {
  digestSubscriptions,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('digests', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  it('is each person’s own', async () => {
    await saveMyDigest(web.db, member, {
      channel: 'email',
      frequency: 'daily',
      hour: 8,
      timeZone: 'Asia/Tashkent',
    });
    expect(await listMyDigests(web.db, owner)).toEqual([]);
    expect(
      await withTenantTx(web.db, people.b.owner.context, (tx) =>
        tx.select().from(digestSubscriptions),
      ),
    ).toEqual([]);
    await expect(
      saveMyDigest(web.db, member, {
        channel: 'telegram',
        alertChannelId: randomUUID(),
        frequency: 'daily',
        hour: 8,
        timeZone: 'Asia/Tashkent',
      }),
    ).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND',
    );
  });

  it('is sent once when due, and never by another company’s pass', async () => {
    const later = new Date(Date.now() + 2 * 86_400_000);
    expect(await runDigests(worker.db, createServiceContext(people.b.organizationId), later)).toBe(
      0,
    );
    expect(await runDigests(worker.db, createServiceContext(people.a.organizationId), later)).toBe(
      1,
    );
    expect(await runDigests(worker.db, createServiceContext(people.a.organizationId), later)).toBe(
      0,
    );
  });
});
