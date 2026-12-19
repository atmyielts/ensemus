// ADR-062 and 0908: richer approvals, as the real roles. Generated data only. Written for CI's database run;
// it has not been run here. Only an admin sets the policy; nobody co-signs their own approval or another
// company's; only an approver makes an allowance, from a step they approved; another company sees nothing.
import { randomUUID } from 'node:crypto';
import { AppError, createWorkUnit, decideApproval, requestApproval } from '@ensemus/application';
import {
  allowSimilarForADay,
  cosignApproval,
  endAllowance,
  listMyAllowances,
  runApprovalAllowances,
  setTwoPersonTools,
} from '@ensemus/application/approval-policies';
import {
  approvalPolicies,
  approvals,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { eq } from 'drizzle-orm';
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

  it('approves steps like an approved one for its approver, on public or internal work only', async () => {
    const service = createServiceContext(people.a.organizationId);
    const ask = async (classification: 'internal' | 'confidential') => {
      const work = await createWorkUnit(web.db, member, {
        title: `Generated ${randomUUID()}`,
        classification,
      });
      return requestApproval(web.db, member, {
        workUnitId: work.id,
        action: {
          toolName: 'artifact.draft.create',
          toolVersion: '1',
          targetRef: null,
          payload: { title: 'Generated' },
        },
        approverMembershipId: owner.membershipId,
        expiresAt: new Date(Date.now() + 3_600_000),
      });
    };
    const statusOf = async (id: string) =>
      (
        await withTenantTx(web.db, owner, (tx) =>
          tx.select({ status: approvals.status }).from(approvals).where(eq(approvals.id, id)),
        )
      )[0]?.status;
    const first = await ask('internal');
    await decideApproval(web.db, owner, {
      approvalId: first.id,
      decision: 'approve',
      shownHash: first.actionHash,
    });
    await allowSimilarForADay(web.db, owner, first.id);
    const second = await ask('internal');
    const secret = await ask('confidential');
    expect(await runApprovalAllowances(worker.db, service, new Date())).toBe(1);
    expect(await statusOf(second.id)).toBe('approved');
    expect(await statusOf(secret.id)).toBe('pending');
    // Ended by its person, it approves nothing more.
    const [allowance] = await listMyAllowances(web.db, owner);
    await endAllowance(web.db, owner, allowance!.id);
    const third = await ask('internal');
    expect(await runApprovalAllowances(worker.db, service, new Date())).toBe(0);
    expect(await statusOf(third.id)).toBe('pending');
  });
});
