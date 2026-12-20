// ADR-074, migration 0932: the limits a company sets for its assistants, as the real roles. Who may write a
// version, what each other login gets, and what a change does to what is already published or running.
// Generated data only, and no model or network.
import { randomUUID } from 'node:crypto';
import { agentSpecSha256, publishAgentVersion } from '@ensemus/application/ai-agents';
import {
  getAssistantLimits,
  NO_COMPANY_LIMITS,
  setAssistantLimits,
} from '@ensemus/application/ai-assistant-limits';
import { createChildRun } from '@ensemus/application/ai-delegation';
import {
  agentRuns,
  auditEvents,
  openAppDatabase,
  policyBundles,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { and, desc, eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  reportV2,
  signedReport,
  TEST_TRUST,
} from '../../packages/application/src/ai/evaluation-attestation.test-support';
import { pgCode } from '../../packages/application/src/errors';
import {
  openAgentTestDatabase,
  seedActiveProfile,
  seedAiTenant,
  seedOrganizationBudget,
  seedRateCard,
  testAgentSpec,
  type AiTenant,
} from '../helpers/ai/fixtures';
import { delegatedChildHarness } from '../helpers/delegated-child';
import { qualifyDelegationForSuite } from '../helpers/delegation-capability';
import { makeTwoTenants, proveSecondFactor } from '../helpers/product';
import { urls } from '../helpers/stack';

const sha = 'a'.repeat(64);
const versionsOf = (database: AppDatabase, context: TenantContext) =>
  withTenantTx(database, context, (tx) =>
    tx
      .select()
      .from(policyBundles)
      .where(eq(policyBundles.organizationId, context.organizationId))
      .orderBy(desc(policyBundles.version)),
  );

describe('company limits for assistants', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentTestDatabase>;
  let tenants: Awaited<ReturnType<typeof makeTwoTenants>>;

  beforeAll(async () => {
    app = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    agent = openAgentTestDatabase();
    tenants = await makeTwoTenants(app.db);
  });
  afterAll(async () => {
    await agent?.close();
    await worker?.close();
    await app?.close();
  });
  const owner = () => tenants.a.owner.context;

  it('asks an owner for a fresh second factor, and refuses everyone else', async () => {
    const input = { expectedVersion: 0, limits: { ...NO_COMPANY_LIMITS, maxModelTurns: 5 } };
    await expect(setAssistantLimits(app.db, owner(), input)).rejects.toMatchObject({
      code: 'MFA_REQUIRED',
    });
    await proveSecondFactor(tenants.a.owner);
    await proveSecondFactor(tenants.a.admin);
    await proveSecondFactor(tenants.a.member);
    for (const context of [
      tenants.a.admin.context,
      tenants.a.member.context,
      createServiceContext(tenants.a.organizationId),
    ]) {
      await expect(getAssistantLimits(app.db, context)).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
      await expect(setAssistantLimits(app.db, context, input)).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
    }
    expect(await versionsOf(app.db, owner())).toEqual([]);
  });

  it('writes a version, says who set it, and keeps what else the policy holds', async () => {
    expect(await getAssistantLimits(app.db, owner())).toEqual({
      latestVersion: 0,
      version: null,
      limits: NO_COMPANY_LIMITS,
      history: [],
    });
    const denyClasses = { customer_private_inference: ['internal'] };
    await withTenantTx(app.db, owner(), (tx) =>
      tx.insert(policyBundles).values({
        organizationId: tenants.a.organizationId,
        version: 1,
        sha256: sha,
        document: { denyClasses },
        active: true,
        createdByMembershipId: owner().membershipId,
      }),
    );
    const limits = { ...NO_COMPANY_LIMITS, maxDelegationDepth: 1, maxCostUsd: '2.5' };
    expect(await setAssistantLimits(app.db, owner(), { expectedVersion: 1, limits })).toEqual({
      version: 2,
      changed: true,
    });
    const view = await getAssistantLimits(app.db, owner());
    expect(view).toMatchObject({ latestVersion: 2, version: 2, limits });
    expect(view.history.map((row) => [row.version, row.active])).toEqual([
      [2, true],
      [1, false],
    ]);
    expect(view.history[0]?.createdBy).toBeTruthy();
    const [written] = await versionsOf(app.db, owner());
    expect(written?.document).toMatchObject({ denyClasses });
    const audit = await withTenantTx(app.db, owner(), (tx) =>
      tx
        .select()
        .from(auditEvents)
        .where(
          and(
            eq(auditEvents.action, 'assistant_limits.changed'),
            eq(auditEvents.targetRef, `policy_bundle:${written?.id}`),
          ),
        ),
    );
    expect(audit).toHaveLength(1);

    // The same again writes nothing. A page that was open too long, and a number too high, are refused.
    expect(await setAssistantLimits(app.db, owner(), { expectedVersion: 2, limits })).toEqual({
      version: 2,
      changed: false,
    });
    await expect(
      setAssistantLimits(app.db, owner(), { expectedVersion: 1, limits }),
    ).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
    await expect(
      setAssistantLimits(app.db, owner(), {
        expectedVersion: 2,
        limits: { ...limits, maxDelegationDepth: 6 },
      }),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    expect(await versionsOf(app.db, owner())).toHaveLength(2);
  });

  it('is one company’s own: another sees none of it and is not changed by it', async () => {
    const other = tenants.b.owner.context;
    expect(await getAssistantLimits(app.db, other)).toMatchObject({ version: null, history: [] });
    await proveSecondFactor(tenants.b.owner);
    await expect(
      withTenantTx(app.db, other, (tx) =>
        tx.insert(policyBundles).values({
          organizationId: tenants.a.organizationId,
          version: 99,
          sha256: sha,
          document: {},
          active: false,
          createdByMembershipId: other.membershipId,
        }),
      ),
    ).rejects.toSatisfy((error: unknown) => ['42501', 'EN423'].includes(pgCode(error) ?? ''));
  });

  it('cannot be written by the worker, an assistant, a service, an API key or an admin, in SQL', async () => {
    const before = await versionsOf(app.db, owner());
    const row = (context: TenantContext) => ({
      organizationId: tenants.a.organizationId,
      version: 50,
      sha256: sha,
      document: { organization_policy: { agent_limits: { max_delegation_depth: 5 } } },
      active: false,
      createdByMembershipId:
        context.actorType === 'service' ? owner().membershipId : context.membershipId,
    });
    const refused = (error: unknown) => ['42501', 'EN405'].includes(pgCode(error) ?? '');
    const attempts: readonly [string, AppDatabase, TenantContext][] = [
      ['the worker, with an owner’s own session', worker.db, owner()],
      ['an assistant’s login', agent.db, owner()],
      ['a service', app.db, createServiceContext(tenants.a.organizationId)],
      ['a worker’s service', worker.db, createServiceContext(tenants.a.organizationId)],
      ['an admin with a second factor', app.db, tenants.a.admin.context],
    ];
    for (const [name, database, context] of attempts) {
      await expect(
        withTenantTx(database, context, (tx) => tx.insert(policyBundles).values(row(context))),
        name,
      ).rejects.toSatisfy(refused);
      await expect(
        withTenantTx(database, context, (tx) =>
          tx.update(policyBundles).set({ active: false }).where(eq(policyBundles.active, true)),
        ),
        name,
      ).rejects.toSatisfy(refused);
    }
    await expect(
      withTenantTx(app.db, owner(), async (tx) => {
        await tx.execute(sql`select set_config('app.api_key_id',${randomUUID()},true)`);
        await tx.insert(policyBundles).values(row(owner()));
      }),
    ).rejects.toSatisfy(refused);
    expect(await versionsOf(app.db, owner())).toEqual(before);
  });

  it('never brings back a version that was set aside', async () => {
    await expect(
      withTenantTx(app.db, owner(), async (tx) => {
        await tx.update(policyBundles).set({ active: false }).where(eq(policyBundles.active, true));
        await tx.update(policyBundles).set({ active: true }).where(eq(policyBundles.version, 1));
      }),
    ).rejects.toSatisfy((error: unknown) => pgCode(error) === '42501');
  });

  it('lets an assistant that asks another one be published once a level is allowed, and no deeper', async () => {
    const context = tenants.b.owner.context;
    const publish = (depth: number, policyVersion: string) => {
      const spec = testAgentSpec({
        id: `hands-on-${randomUUID().slice(0, 8)}`,
        tools: { allow: ['work.read', 'agent.delegate'], deny: [] },
        execution: { ...testAgentSpec().execution, max_delegation_depth: depth },
      });
      return publishAgentVersion(app.db, context, {
        spec,
        evaluationReport: signedReport(
          reportV2(agentSpecSha256(spec), policyVersion, {
            suite_ref: testAgentSpec().evaluation.suite_ref,
          }),
        ),
        policyVersion,
        evaluationTrust: TEST_TRUST,
      });
    };
    await expect(publish(1, 'default')).rejects.toMatchObject({ code: 'AGENT_SPEC_INVALID' });
    await setAssistantLimits(app.db, context, {
      expectedVersion: 0,
      limits: { ...NO_COMPANY_LIMITS, maxDelegationDepth: 1 },
    });
    expect(await publish(1, '1')).toMatchObject({ policy_version: '1' });
    await expect(publish(2, '1')).rejects.toMatchObject({ code: 'AGENT_SPEC_INVALID' });
  });
});

describe('a change of limits and a run already going', () => {
  const app = openAppDatabase(urls.app());
  const agent = openAgentTestDatabase(4);
  let a: AiTenant;
  let profileId: string;
  let rateCardId: string;
  let capability: Awaited<ReturnType<typeof qualifyDelegationForSuite>>;

  beforeAll(async () => {
    capability = await qualifyDelegationForSuite('assistant-limits');
    a = await seedAiTenant(app.db, { commercialMode: 'sovereign' });
    profileId = await seedActiveProfile(app.db, agent.db, a.owner);
    rateCardId = await seedRateCard(app.db, a.owner, profileId);
    await seedOrganizationBudget(app.db, a.owner, 1_000_000);
  });
  afterAll(async () => {
    await capability?.restore();
    await agent.close();
    await app.close();
  });
  const harness = delegatedChildHarness({
    app: app.db,
    agent: agent.db,
    tenant: () => a,
    profileId: () => profileId,
    rateCardId: () => rateCardId,
  });
  const setDepth = async (maxDelegationDepth: number) => {
    const { latestVersion } = await getAssistantLimits(app.db, a.owner);
    return setAssistantLimits(app.db, a.owner, {
      expectedVersion: latestVersion,
      limits: { ...NO_COMPANY_LIMITS, maxDelegationDepth },
    });
  };
  const lastDenial = async (runId: string) =>
    (
      await withTenantTx(app.db, a.owner, (tx) =>
        tx
          .select({ reason: auditEvents.safeReason })
          .from(auditEvents)
          .where(
            and(
              eq(auditEvents.targetRef, `agent_run:${runId}`),
              eq(auditEvents.action, 'agent_run.delegation_denied'),
            ),
          ),
      )
    ).map((row) => row.reason);

  it('takes handing on away at once, and gives it back to that run by no later change', async () => {
    const before = await harness.fixture();
    const limitsOf = async () =>
      withTenantTx(app.db, a.owner, async (tx) => {
        const [run] = await tx.select().from(agentRuns).where(eq(agentRuns.id, before.runId));
        return [
          run?.maxModelTurns,
          run?.maxToolCalls,
          run?.maxTotalTokens,
          run?.maxCostMicros,
          run?.timeoutSeconds,
          run?.maxDelegationDepth,
        ];
      });
    const held = await limitsOf();
    const ask = () =>
      createChildRun(agent.db, before.context, { parentRunId: before.runId, stepNumber: 2 });

    await setDepth(0);
    expect(await ask()).toMatchObject({ kind: 'denied', code: 'DELEGATION_DEPTH' });
    await setDepth(5);
    expect(await ask()).toMatchObject({ kind: 'denied', code: 'DELEGATION_DEPTH' });
    expect(await lastDenial(before.runId)).toContain('DELEGATION_DEPTH');
    // Everything else it may do was fixed when it began, and no change of company limits moves it.
    expect(await limitsOf()).toEqual(held);
  });

  it('lets a run begun and published under limits that allow it hand on', async () => {
    const after = await harness.fixture();
    expect(
      await createChildRun(agent.db, after.context, { parentRunId: after.runId, stepNumber: 2 }),
    ).toMatchObject({ kind: 'created', childRunId: after.childRunId });
  });
});
