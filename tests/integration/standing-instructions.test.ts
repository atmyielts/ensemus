// ADR-070 and 0914: what the platform worker may read while it acts for a person, as the real roles.
// Generated data only. Written for CI's database run; it has not been run here. The refusals matter most: no
// named instruction, someone else's, a paused or settled one, other work, confidential work, another company
// and the web tier all read nothing.
import { randomUUID } from 'node:crypto';
import { addDelegatedWorkComment, AppError, createWorkUnit } from '@ensemus/application';
import { createRule, listRules, setRuleActive } from '@ensemus/application/automation-rules';
import {
  automationFirings,
  openAppDatabase,
  withTenantTx,
  workUnits,
  type TenantContext,
} from '@ensemus/database';
import {
  createDelegatedContext,
  createServiceContext,
  withStandingInstruction,
} from '@ensemus/database/service';
import { and, eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('reading work on a standing instruction', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let owner: TenantContext;
  let stranger: TenantContext;
  let service: TenantContext;
  let asOwner: TenantContext;
  let asMember: TenantContext;
  let asStranger: TenantContext;
  let ruleId = '';
  let workId = '';
  let otherWorkId = '';

  const sees = async (context: TenantContext, id: string) =>
    (
      await withTenantTx(worker.db, context, (tx) =>
        tx.select({ id: workUnits.id }).from(workUnits).where(eq(workUnits.id, id)),
      )
    ).length === 1;
  const onRule = (person: TenantContext, ref = ruleId) =>
    withStandingInstruction(person, { kind: 'rule', ref });
  const claim = async (workUnitId: string) => {
    const fireKey = `test:${randomUUID()}`;
    await withTenantTx(worker.db, service, (tx) =>
      tx.insert(automationFirings).values({
        organizationId: service.organizationId,
        ruleId,
        fireKey,
        workUnitId,
      }),
    );
    return fireKey;
  };
  const settle = (fireKey: string) =>
    withTenantTx(worker.db, service, (tx) =>
      tx
        .update(automationFirings)
        .set({ outcome: 'done', resultCode: 'DONE', settledAt: sql`now()` })
        .where(and(eq(automationFirings.ruleId, ruleId), eq(automationFirings.fireKey, fireKey))),
    );

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    const people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    stranger = people.b.owner.context;
    service = createServiceContext(people.a.organizationId);
    asOwner = await createDelegatedContext(worker.db, people.a.organizationId, owner.membershipId);
    asMember = await createDelegatedContext(
      worker.db,
      people.a.organizationId,
      people.a.member.context.membershipId,
    );
    asStranger = await createDelegatedContext(
      worker.db,
      people.b.organizationId,
      stranger.membershipId,
    );
    ruleId = (
      await createRule(web.db, owner, {
        name: 'Generated',
        definition: {
          trigger: { kind: 'overdue', days: 1 },
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      })
    ).id;
    workId = (await createWorkUnit(web.db, owner, { title: 'Generated work' })).id;
    otherWorkId = (await createWorkUnit(web.db, owner, { title: 'Generated other work' })).id;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  it('reads nothing as a person without a named, live instruction about that work', async () => {
    expect(await sees(asOwner, workId)).toBe(false);
    // A rule with nothing claimed on this work names nothing.
    expect(await sees(onRule(asOwner), workId)).toBe(false);
    expect(await sees(onRule(asOwner, randomUUID()), workId)).toBe(false);
    for (const kind of ['telegram', 'allowance', 'retry', 'inbox'] as const)
      expect(
        await sees(withStandingInstruction(asOwner, { kind, ref: randomUUID() }), workId),
      ).toBe(false);
  });

  it('reads exactly the claimed work, only as the rule’s own person, until it is settled', async () => {
    const key = await claim(workId);
    expect(await sees(onRule(asOwner), workId)).toBe(true);
    expect(await sees(onRule(asOwner), otherWorkId)).toBe(false);
    // The same work without the name, under another kind, as a colleague, and from another company.
    expect(await sees(asOwner, workId)).toBe(false);
    expect(
      await sees(withStandingInstruction(asOwner, { kind: 'retry', ref: ruleId }), workId),
    ).toBe(false);
    expect(await sees(onRule(asMember), workId)).toBe(false);
    expect(await sees(onRule(asStranger), workId)).toBe(false);
    await settle(key);
    expect(await sees(onRule(asOwner), workId)).toBe(false);
  });

  it('stops when the rule is paused', async () => {
    await claim(workId);
    expect(await sees(onRule(asOwner), workId)).toBe(true);
    const rule = async () => (await listRules(web.db, owner)).find((row) => row.id === ruleId)!;
    await setRuleActive(web.db, owner, {
      id: ruleId,
      version: (await rule()).version,
      active: false,
    });
    expect(await sees(onRule(asOwner), workId)).toBe(false);
    await setRuleActive(web.db, owner, {
      id: ruleId,
      version: (await rule()).version,
      active: true,
    });
    expect(await sees(onRule(asOwner), workId)).toBe(true);
  });

  it('never reads confidential work, though its person could', async () => {
    const work = await createWorkUnit(web.db, owner, {
      title: 'Generated confidential work',
      classification: 'confidential',
    });
    await claim(work.id);
    expect(await sees(onRule(asOwner), work.id)).toBe(false);
  });

  it('comments only where it may read, and only as that person', async () => {
    const comment = (person: TenantContext, workUnitId: string) =>
      addDelegatedWorkComment(worker.db, person, {
        workUnitId,
        requestKey: randomUUID(),
        body: 'Generated comment',
      });
    const refused = (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND';
    await expect(comment(asOwner, otherWorkId)).rejects.toSatisfy(refused);
    await expect(comment(onRule(asOwner), otherWorkId)).rejects.toSatisfy(refused);
    await claim(otherWorkId);
    await expect(comment(onRule(asMember), otherWorkId)).rejects.toSatisfy(refused);
    await comment(onRule(asOwner), otherWorkId);
  });

  it('keeps the work a firing names', async () => {
    const key = await claim(workId);
    await expect(
      withTenantTx(worker.db, service, (tx) =>
        tx
          .update(automationFirings)
          .set({ workUnitId: otherWorkId })
          .where(and(eq(automationFirings.ruleId, ruleId), eq(automationFirings.fireKey, key))),
      ),
    ).rejects.toThrow();
  });

  it('gives the web tier nothing, whatever it names', async () => {
    const answer = await withTenantTx(web.db, owner, async (tx) => {
      await tx.execute(sql`select set_config('app.standing_instruction_kind', 'rule', true),
        set_config('app.standing_instruction_ref', ${ruleId}, true)`);
      const found = await tx.execute<{ allowed: boolean }>(
        sql`select work.standing_instruction_reader(${workId}::uuid) as allowed`,
      );
      return found.rows[0]?.allowed;
    });
    expect(answer).toBe(false);
    // Only a delegated person can name one at all.
    expect(() => withStandingInstruction(owner, { kind: 'rule', ref: ruleId })).toThrow();
    expect(() => withStandingInstruction(service, { kind: 'rule', ref: ruleId })).toThrow();
  });
});
