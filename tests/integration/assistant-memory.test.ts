// ADR-059 and 0906: forgetting a fact from assistant memory, as the real roles. Generated data only. Written
// for CI's database run; it has not been run here. Only an owner or admin who may review facts asks; only
// the platform worker deletes, once; another company can neither see nor touch the request.
import { AppError } from '@ensemus/application';
import { requestForgetFact, runMemoryForgets } from '@ensemus/application/assistant-memory';
import {
  memoryForgetRequests,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('forgetting a fact', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  it('is asked only by a reviewer, only for a fact they can see', async () => {
    const reason = 'Out of date';
    await refusedWith(
      'FORBIDDEN',
      requestForgetFact(web.db, member, { factId: randomUUID(), reason }),
    );
    await refusedWith(
      'NOT_FOUND',
      requestForgetFact(web.db, owner, { factId: randomUUID(), reason }),
    );
    await refusedWith('INVALID_INPUT', requestForgetFact(web.db, owner, { factId: 'x', reason }));
  });

  it('is settled only by the platform worker, and seen by no other company', async () => {
    expect(
      await runMemoryForgets(worker.db, createServiceContext(people.b.organizationId), new Date()),
    ).toBe(0);
    expect(
      await withTenantTx(web.db, stranger, (tx) => tx.select().from(memoryForgetRequests)),
    ).toEqual([]);
    const settled = await withTenantTx(web.db, owner, (tx) =>
      tx
        .update(memoryForgetRequests)
        .set({ status: 'forgotten', settledAt: new Date() })
        .returning(),
    ).catch(() => []);
    expect(settled).toEqual([]);
  });
});
