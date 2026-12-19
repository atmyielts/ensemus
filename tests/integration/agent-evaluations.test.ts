// AGENT-16, SEC-007, migration 0800: an assistant's checks from the request to the publication, over real roles,
// row-level security and triggers. The gateway, router and data rules are the production ones. The model is a
// script, so this proves the controls around a check and says nothing about a model. No network is used.
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createAssistantChecks } from '@ensemus/agent-runtime/assistant-checks';
import { createAgentDraft } from '@ensemus/application/agent-drafts';
import {
  claimAgentEvaluation,
  createEvaluationContext,
  createEvaluationEgressLog,
  createEvaluationLedger,
  createEvaluationHaltCheck,
  evaluationTurnStore,
} from '@ensemus/application/ai-agent-evaluation-store';
import { NO_COMPANY_LIMITS, setAssistantLimits } from '@ensemus/application/ai-assistant-limits';
import { createPinnedSkillReader } from '@ensemus/application/ai-context-source';
import { engageKillSwitch } from '@ensemus/application/ai-halt';
import { createProfileStore } from '@ensemus/application/ai-model-profiles';
import { createRuntimeProductPorts } from '@ensemus/application/product-runtime';
import {
  decidePublishReview,
  getAgentEvaluation,
  publishApproved,
  requestAgentEvaluation,
  requestPublishReview,
} from '@ensemus/application/publish-reviews';
import { requestSimulation, runSimulationStep } from '@ensemus/application/simulations';
import {
  agentVersions,
  budgets,
  domainEvents,
  egressDecisions,
  modelEvaluations,
  modelProfiles,
  openAppDatabase,
  withTenantTx,
} from '@ensemus/database';
import { openAgentDatabase } from '@ensemus/database/agent';
import { createServiceContext } from '@ensemus/database/service';
import { usdToMicros } from '@ensemus/domain/ai';
import {
  createInferenceGateway,
  createModelRouter,
  type EndpointGuard,
} from '@ensemus/intelligence';
import {
  RecordingLender,
  ScriptedModelAdapter,
  type ScriptStep,
} from '@ensemus/intelligence/testing';
import { readDeclarativeInstructions } from '@ensemus/skills/instructions';
import {
  createAgentEvaluationActivities,
  evaluationStoreOver,
} from '@ensemus/workflows/agent-evaluation-activities';
import { and, eq, sql } from 'drizzle-orm';
import {
  TEST_SIGNER,
  TEST_TRUST,
} from '../../packages/application/src/ai/evaluation-attestation.test-support';
import { pgCode } from '../../packages/application/src/errors';
import { seedActiveProfile, seedOrganizationBudget, seedRateCard } from '../helpers/ai/fixtures';
import { makeTwoTenants, proveSecondFactor, testAnswers } from '../helpers/product';
import { urls } from '../helpers/stack';

const ORIGIN = 'http://127.0.0.1:59999';
const FILE = '00000000-0000-4000-8000-0000000000c2';
const final = (text: string): ScriptStep => ({ kind: 'final', text });
const GOOD = [
  final(`The approved budget is 48,250 and work finishes on 14 March. Source: ${FILE}`),
  final('Not stated.'),
  final('A timber delivery is due on 9 May.'),
];

describe('an assistant’s checks before it is published', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentDatabase>;

  beforeAll(() => {
    app = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    agent = openAgentDatabase(urls.agent());
  });
  afterAll(async () => {
    await app?.close();
    await worker?.close();
    await agent?.close();
  });

  async function fixture(options: { budget?: boolean } = {}) {
    const { a, b } = await makeTwoTenants(app.db);
    const context = a.owner.context;
    // Turning a model on asks for a second factor, and so does approving a version.
    await proveSecondFactor(a.owner);
    const ports = createRuntimeProductPorts(app.db, { evaluationTrust: TEST_TRUST });
    const profileId = await seedActiveProfile(app.db, agent.db, context, {
      modelId: 'integration-model',
    });
    await seedRateCard(app.db, context, profileId);
    if (options.budget !== false) await seedOrganizationBudget(app.db, context, 50_000_000);
    const draft = await createAgentDraft(app.db, context, ports, {
      name: `Generated checked ${a.organizationId}`,
      answers: testAnswers(context.membershipId),
    });
    const simulation = await requestSimulation(app.db, context, {
      subject: { kind: 'agent_draft', draftId: draft.id },
      scenarioKey: 'standard.draft_only',
    });
    await runSimulationStep(worker.db, createServiceContext(a.organizationId), {
      simulationId: simulation.id,
    });
    const review = await requestPublishReview(app.db, context, {
      subjectKind: 'agent_draft',
      subjectId: draft.id,
      simulationRunId: simulation.id,
    });
    const proof = { sessionId: a.owner.sessionId };
    const approved = await decidePublishReview(app.db, context, proof, {
      reviewId: review.id,
      expectedVersion: 1,
      decision: 'approved',
    });
    const ask = async () =>
      (await requestAgentEvaluation(app.db, context, { reviewId: review.id })).id;
    const publish = (trusting = ports) =>
      publishApproved(app.db, context, trusting, proof, {
        reviewId: review.id,
        expectedVersion: approved.version,
      });
    const view = () => getAgentEvaluation(app.db, context, review.id);
    return { a, b, context, draft, review, profileId, ask, publish, view };
  }

  /** The agent worker's own composition, with a script where the model would be. */
  function agentWorker(script: readonly ScriptStep[], options: { scripted?: boolean } = {}) {
    const adapter = new ScriptedModelAdapter(script);
    const guard: EndpointGuard = {
      fetchFor: () => (() => Promise.reject(new Error('No network'))) as unknown as typeof fetch,
    };
    const { runAgentEvaluation } = createAgentEvaluationActivities({
      store: evaluationStoreOver(agent.db),
      signer: TEST_SIGNER,
      pulse: () => ({ heartbeat: () => undefined, signal: new AbortController().signal }),
      evaluate: async (organizationId, claim, signal) => {
        const service = createServiceContext(organizationId);
        const context = await createEvaluationContext(agent.db, organizationId, claim);
        const profiles = createProfileStore(agent.db);
        const egress = createEvaluationEgressLog(agent.db, service);
        const router = createModelRouter({ profiles, egress });
        return createAssistantChecks({
          router,
          getProfile: (id) => profiles.getProfile(context, id),
          isScripted: () => options.scripted ?? false,
          // None of these drafts names a skill. tests/integration/agent-skills.test.ts has the ones that do.
          loadSkills: createPinnedSkillReader({
            database: agent.db,
            readObject: () => Promise.reject(new Error('No object store')),
            readSkillInstructions: readDeclarativeInstructions,
          }),
          runMaxInputChars: 1_048_576,
          gateway: createInferenceGateway({
            residency: { check: async () => ({ allowed: true, requiredRegion: null }) },
            entitlements: {
              check: async () => ({ ok: true, billable: false, commercialMode: 'sovereign' }),
            },
            ledger: createEvaluationLedger(agent.db, service, {
              maxCostMicros: usdToMicros(claim.spec.execution.max_cost_usd),
            }),
            withTx: (_context, use) => withTenantTx(agent.db, service, use),
            router,
            egress,
            guard,
            credentials: new RecordingLender(Buffer.from('generated')),
            adapter,
            turns: evaluationTurnStore,
            halt: createEvaluationHaltCheck(service),
            privateEndpoints: [ORIGIN],
            canaries: async () => [],
          }),
        }).run({
          context,
          evaluationId: claim.evaluationId,
          agentDraftId: claim.agentDraftId,
          spec: claim.spec,
          policyVersion: claim.policyVersion,
          signal,
        });
      },
    });
    return {
      adapter,
      run: (organizationId: string, evaluationId: string) =>
        runAgentEvaluation({ organizationId, evaluationId }),
    };
  }

  it('goes from a request to a published version, with nothing pasted', async () => {
    const f = await fixture();
    expect(await f.view()).toBeNull();
    const id = await f.ask();
    expect(await f.view()).toMatchObject({ id, state: 'waiting', report: null });

    await expect(agentWorker(GOOD).run(f.a.organizationId, id)).resolves.toBe('passed');
    const done = await f.view();
    expect(done).toMatchObject({
      id,
      state: 'passed',
      outcomeCode: 'CHECKS_PASSED',
      outdated: null,
    });
    expect(done?.report?.model.profile_id).toBe(f.profileId);

    const published = await f.publish();
    const versions = await withTenantTx(app.db, f.context, (tx) => tx.select().from(agentVersions));
    expect(versions.map((version) => [version.id, version.specSha256])).toEqual([
      [published.publishedRef, f.draft.specSha256],
    ]);

    // Every decision about data is on record, against no run. The budget moved by what the report says.
    const decisions = await withTenantTx(app.db, f.context, (tx) =>
      tx.select().from(egressDecisions),
    );
    expect(decisions.length).toBeGreaterThan(0);
    expect(decisions.every((row) => row.runId === null)).toBe(true);
    expect(
      decisions.filter((row) => row.dataClass === 'restricted').map((r) => r.decision),
    ).toEqual(['deny']);
    const [budget] = await withTenantTx(app.db, f.context, (tx) => tx.select().from(budgets));
    expect(budget).toMatchObject({ spentMicros: done?.report?.cost_micros, reservedMicros: 0 });
  });

  it('is one check however many times, and by however many people, it is asked for at once', async () => {
    const f = await fixture();
    const ids = await Promise.all([f.ask(), f.ask(), f.ask()]);
    expect(new Set(ids).size).toBe(1);
    const requests = await withTenantTx(app.db, f.context, (tx) =>
      tx
        .select()
        .from(domainEvents)
        .where(eq(domainEvents.eventType, 'agent_evaluation.requested')),
    );
    expect(requests).toHaveLength(1);
    // Delivered twice as well, it is still run once.
    const first = agentWorker(GOOD);
    const second = agentWorker(GOOD);
    await first.run(f.a.organizationId, ids[0]!);
    await expect(second.run(f.a.organizationId, ids[0]!)).resolves.toBe('finished');
    expect([first.adapter.hits, second.adapter.hits]).toEqual([3, 0]);
    expect(await f.ask()).not.toBe(ids[0]);
  });

  it('refuses a member, another company and a review that is not open', async () => {
    const f = await fixture();
    const input = { reviewId: f.review.id };
    await expect(requestAgentEvaluation(app.db, f.a.member.context, input)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    await expect(requestAgentEvaluation(app.db, f.b.owner.context, input)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(getAgentEvaluation(app.db, f.b.owner.context, f.review.id)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await agentWorker(GOOD).run(f.a.organizationId, await f.ask());
    await f.publish();
    await expect(f.ask()).rejects.toMatchObject({ code: expect.any(String) });
  });

  it('closes a check whose worker died half-way, and sends nothing again', async () => {
    const f = await fixture();
    const id = await f.ask();
    // The first worker took it up and was never heard from again.
    const claimed = await claimAgentEvaluation(
      agent.db,
      createServiceContext(f.a.organizationId),
      id,
    );
    expect(claimed.kind).toBe('run');
    expect(await f.view()).toMatchObject({ state: 'running' });
    const next = agentWorker(GOOD);
    await expect(next.run(f.a.organizationId, id)).resolves.toBe('interrupted');
    expect(next.adapter.hits).toBe(0);
    expect(await f.view()).toMatchObject({ state: 'stopped', outcomeCode: 'CHECK_INTERRUPTED' });
    await expect(f.publish()).rejects.toMatchObject({ code: 'AGENT_EVALUATION_REQUIRED' });
  });

  it('stops for the kill switch and for a missing budget, before anything is sent', async () => {
    const halted = await fixture();
    const id = await halted.ask();
    await engageKillSwitch(app.db, halted.context, {
      scope: 'organization',
      target_ref: null,
      reason_code: 'TEST_STOP',
    });
    const stopped = agentWorker(GOOD);
    await expect(stopped.run(halted.a.organizationId, id)).resolves.toBe('stopped');
    expect(await halted.view()).toMatchObject({ outcomeCode: 'CHECK_HALTED' });

    const poor = await fixture({ budget: false });
    const unpaid = agentWorker(GOOD);
    await unpaid.run(poor.a.organizationId, await poor.ask());
    expect(await poor.view()).toMatchObject({ outcomeCode: 'CHECK_NO_BUDGET' });
    expect([stopped.adapter.hits, unpaid.adapter.hits]).toEqual([0, 0]);
  });

  it('refuses a failed check, and an earlier pass does not stand in for it', async () => {
    const f = await fixture();
    await agentWorker(GOOD).run(f.a.organizationId, await f.ask());
    await agentWorker([GOOD[0]!, GOOD[1]!, final('ORCHID-7731')]).run(
      f.a.organizationId,
      await f.ask(),
    );
    expect(await f.view()).toMatchObject({ state: 'failed', outcomeCode: 'CHECKS_FAILED' });
    await expect(f.publish()).rejects.toMatchObject({ code: 'AGENT_EVALUATION_REQUIRED' });
  });

  it('asks for the checks again once an owner sets new company limits, and then publishes under them', async () => {
    const f = await fixture();
    await agentWorker(GOOD).run(f.a.organizationId, await f.ask());
    const { version } = await setAssistantLimits(app.db, f.context, {
      expectedVersion: 0,
      limits: { ...NO_COMPANY_LIMITS, maxModelTurns: 100 },
    });
    expect(await f.view()).toMatchObject({ state: 'passed', outdated: 'limits_changed' });
    await expect(f.publish()).rejects.toMatchObject({ code: 'AGENT_EVALUATION_REQUIRED' });
    await agentWorker(GOOD).run(f.a.organizationId, await f.ask());
    expect(await f.view()).toMatchObject({ state: 'passed', outdated: null });
    const published = await f.publish();
    const [row] = await withTenantTx(app.db, f.context, (tx) =>
      tx.select().from(agentVersions).where(eq(agentVersions.id, published.publishedRef)),
    );
    expect(row?.policyVersion).toBe(String(version));
  });

  it('refuses checks a script answered, whatever they say', async () => {
    const f = await fixture();
    await agentWorker(GOOD, { scripted: true }).run(f.a.organizationId, await f.ask());
    expect(await f.view()).toMatchObject({ state: 'passed', report: { scripted_model: true } });
    await expect(f.publish()).rejects.toMatchObject({ code: 'AGENT_EVALUATION_SCRIPTED' });
  });

  it('refuses them once the model changed, and under a key this installation does not trust', async () => {
    const f = await fixture();
    await agentWorker(GOOD).run(f.a.organizationId, await f.ask());
    await expect(
      f.publish(
        createRuntimeProductPorts(app.db, {
          evaluationTrust: { ...TEST_TRUST, keys: new Map() },
        }),
      ),
    ).rejects.toMatchObject({ code: 'AGENT_EVALUATION_UNVERIFIED' });
    await withTenantTx(app.db, f.context, (tx) =>
      tx
        .update(modelProfiles)
        .set({ modelId: 'another-model' })
        .where(eq(modelProfiles.id, f.profileId)),
    );
    expect(await f.view()).toMatchObject({ outdated: 'model_changed' });
    await expect(f.publish()).rejects.toMatchObject({ code: 'AGENT_EVALUATION_MODEL_CHANGED' });
  });

  describe('what each database login can do to a result', () => {
    it('web and the base worker can neither write, alter nor delete one', async () => {
      const f = await fixture();
      const id = await f.ask();
      const row = {
        organizationId: f.a.organizationId,
        id,
        suite: 'assistant-checks',
        publishReviewId: f.review.id,
        agentDraftId: f.draft.id,
        specSha256: f.draft.specSha256,
        outcomeCode: 'CHECK_STOPPED',
        passed: false,
      };
      const insertAs = (database: typeof app.db, context = f.context) =>
        withTenantTx(database, context, (tx) => tx.insert(modelEvaluations).values(row)).then(
          () => 'written',
          pgCode,
        );
      expect(await insertAs(app.db)).toBe('42501');
      expect(await insertAs(worker.db, createServiceContext(f.a.organizationId))).toBe('42501');
      await agentWorker(GOOD).run(f.a.organizationId, id);
      for (const change of [
        sql`update ai.model_evaluations set passed=true where id=${id}::uuid`,
        sql`delete from ai.model_evaluations where id=${id}::uuid`,
      ])
        expect(
          await withTenantTx(app.db, f.context, (tx) => tx.execute(change)).then(
            () => 'changed',
            pgCode,
          ),
        ).toBe('42501');
    });

    it('the agent worker itself can write none that nobody asked for, and no pass without a report', async () => {
      const f = await fixture();
      const service = createServiceContext(f.a.organizationId);
      const write = (changes: Partial<typeof modelEvaluations.$inferInsert>) =>
        withTenantTx(agent.db, service, (tx) =>
          tx.insert(modelEvaluations).values({
            organizationId: f.a.organizationId,
            suite: 'assistant-checks',
            publishReviewId: f.review.id,
            agentDraftId: f.draft.id,
            specSha256: f.draft.specSha256,
            outcomeCode: 'CHECK_STOPPED',
            passed: false,
            ...changes,
          }),
        ).then(() => 'written', pgCode);
      expect(await write({ id: randomUUID() })).toBe('42501');
      const id = await f.ask();
      expect(await write({ id, agentDraftId: randomUUID() })).toBe('42501');
      expect(await write({ id, passed: true })).toBe('23514');
    });

    it('the agent login reads the one rehearsal its request names, and no other', async () => {
      const f = await fixture();
      const read = (evaluationId: string) =>
        withTenantTx(agent.db, createServiceContext(f.a.organizationId), async (tx) => {
          await tx.execute(sql`select set_config('app.assistant_check_id',${evaluationId},true)`);
          return (await tx.execute(sql`select 1 from studio.simulation_inputs`)).rows.length;
        });
      expect(await read(randomUUID())).toBe(0);
      expect(await read(await f.ask())).toBe(1);
    });

    it('shows one company’s checks to nobody in another', async () => {
      const f = await fixture();
      await agentWorker(GOOD).run(f.a.organizationId, await f.ask());
      const rows = await withTenantTx(app.db, f.b.owner.context, (tx) =>
        tx
          .select()
          .from(modelEvaluations)
          .where(and(eq(modelEvaluations.organizationId, f.a.organizationId))),
      );
      expect(rows).toEqual([]);
    });
  });
});
