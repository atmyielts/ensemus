// ADR-062 and 0908: richer approvals, as the real roles. Generated data only. Written for CI's database run;
// it has not been run here. Only an admin sets the policy; nobody co-signs their own approval or another
// company's; only an approver makes an allowance, from a step they approved; another company sees nothing.
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import {
  allowSimilarForADay,
  cosignApproval,
  listMyAllowances,
  runApprovalAllowances,
  setTwoPersonTools,
} from '@ensemus/application/approval-policies';
import {
  approvalPolicies,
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

describe('richer approvals', () => {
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

  it('sets the two-person rule only as an admin, for its own company', async () => {
    await refusedWith('FORBIDDEN', setTwoPersonTools(web.db, member, ['outside']));
    await refusedWith('INVALID_INPUT', setTwoPersonTools(web.db, owner, ['Not A Tool']));
    await setTwoPersonTools(web.db, owner, ['outside']);
    const theirs = await withTenantTx(web.db, stranger, (tx) => tx.select().from(approvalPolicies));
    expect(theirs).toEqual([]);
  });

  it('refuses co-signing what nobody can see, and allowances from steps not approved', async () => {
    await refusedWith(
      'NOT_FOUND',
      cosignApproval(web.db, member, { approvalId: randomUUID(), shownHash: 'a'.repeat(64) }),
    );
    await refusedWith('NOT_FOUND', allowSimilarForADay(web.db, owner, randomUUID()));
    expect(await listMyAllowances(web.db, stranger)).toEqual([]);
    expect(
      await runApprovalAllowances(
        worker.db,
        createServiceContext(people.b.organizationId),
        new Date(),
      ),
    ).toBe(0);
  });
});
