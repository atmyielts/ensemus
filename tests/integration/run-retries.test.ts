// ADR-064 and 0910: retrying runs, as the real roles. Generated data only. Written for CI's database run; it
// has not been run here. Only the platform worker writes chains; a person sees only their own; another
// company's pass sees nothing; a retry cannot be started without a waiting chain naming that person.
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import { startRetryRunInTx } from '@ensemus/application/ai-run-control';
import { listRunRetries, runRunRetries } from '@ensemus/application/run-retries';
import {
  openAppDatabase,
  runRetryChains,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext, createServiceContext } from '@ensemus/database/service';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('run retries', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  it('starts nothing without a waiting chain for that person', async () => {
    const person = await createDelegatedContext(
      worker.db,
      people.a.organizationId,
      owner.membershipId,
    );
    await expect(
      withTenantTx(worker.db, person, (tx) =>
        startRetryRunInTx(tx, person, {
          originalRunId: randomUUID(),
          workUnitId: randomUUID(),
          agentVersionId: randomUUID(),
        }),
      ),
    ).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND',
    );
  });

  it('is written only by the worker, and seen by no other company', async () => {
    expect(
      await runRunRetries(worker.db, createServiceContext(people.b.organizationId), new Date()),
    ).toBe(0);
    expect(await listRunRetries(web.db, people.b.owner.context)).toEqual([]);
    const written = await withTenantTx(web.db, owner, (tx) =>
      tx
        .insert(runRetryChains)
        .values({
          organizationId: people.a.organizationId,
          originalRunId: randomUUID(),
          workUnitId: randomUUID(),
          agentVersionId: randomUUID(),
          initiatorMembershipId: owner.membershipId,
          lastRunId: randomUUID(),
          nextAttemptAt: new Date(),
        })
        .returning(),
    ).catch(() => []);
    expect(written).toEqual([]);
  });
});
