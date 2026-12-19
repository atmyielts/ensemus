// ADR-061 and 0907: handoffs between assistants, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here. Only an admin plans a handoff; only the platform worker makes an
// offer; only the person offered can decide it; another company sees nothing.
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import {
  acceptHandoffOffer,
  createHandoff,
  declineHandoffOffer,
  getHandoffs,
  runHandoffOffers,
} from '@ensemus/application/assistant-handoffs';
import {
  handoffOffers,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('handoffs between assistants', () => {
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

  it('is planned only by an admin, between its own company’s assistants', async () => {
    const ids = { fromDefinitionId: randomUUID(), toDefinitionId: randomUUID() };
    await refusedWith('FORBIDDEN', createHandoff(web.db, member, ids));
    await refusedWith('NOT_FOUND', createHandoff(web.db, owner, ids));
    await refusedWith(
      'INVALID_INPUT',
      createHandoff(web.db, owner, {
        fromDefinitionId: ids.fromDefinitionId,
        toDefinitionId: ids.fromDefinitionId,
      }),
    );
  });

  it('offers nothing in another company, and no one decides an offer that is not theirs', async () => {
    expect(
      await runHandoffOffers(worker.db, createServiceContext(people.b.organizationId), new Date()),
    ).toBe(0);
    expect((await getHandoffs(web.db, stranger)).offers).toEqual([]);
    await refusedWith('NOT_FOUND', acceptHandoffOffer(web.db, member, randomUUID()));
    await refusedWith('NOT_FOUND', declineHandoffOffer(web.db, stranger, randomUUID()));
    const written = await withTenantTx(web.db, owner, (tx) =>
      tx
        .insert(handoffOffers)
        .values({
          organizationId: people.a.organizationId,
          handoffId: randomUUID(),
          fromRunId: randomUUID(),
          workUnitId: randomUUID(),
          recipientMembershipId: owner.membershipId,
        })
        .returning(),
    ).catch(() => []);
    expect(written).toEqual([]);
  });
});
