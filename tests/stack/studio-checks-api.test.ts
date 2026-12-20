// AGENT-16, API-12: an assistant's checks through the built images: HTTP, the outbox, Temporal, and the real
// agent worker with its own signing key, against the private fake model. The fake is a script, so what this ends
// in is the refusal a script has to meet. No claim is made about any real model.
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createAgentDraft } from '@ensemus/application/agent-drafts';
import { createRuntimeProductPorts } from '@ensemus/application/product-runtime';
import { decidePublishReview, requestPublishReview } from '@ensemus/application/publish-reviews';
import { requestSimulation, runSimulationStep } from '@ensemus/application/simulations';
import { agentVersions, openAppDatabase, withTenantTx } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { scriptFakeModel } from '../conformance/fake-model';
import {
  openAgentTestDatabase,
  seedActiveProfile,
  seedOrganizationBudget,
  seedRateCard,
} from '../helpers/ai/fixtures';
import { BASE, createOrganization, read, signUp, type Person } from '../helpers/forms';
import { contractProblems } from '../helpers/openapi';
import { nativePersonContext, proveSecondFactor, testAnswers } from '../helpers/product';
import { urls } from '../helpers/stack';

const MODEL_CONTROL = `http://127.0.0.1:${process.env.ENSEMUS_TEST_MODEL_CONTROL_PORT ?? '58026'}`;
const FILE = '00000000-0000-4000-8000-0000000000c2';

describe('an assistant’s checks through the running product', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentTestDatabase>;
  let owner: Person, outsider: Person, organization: string, reviewId: string;
  let context: Awaited<ReturnType<typeof nativePersonContext>>;

  beforeAll(async () => {
    app = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    agent = openAgentTestDatabase();
    owner = await signUp('Generated checks owner');
    outsider = await signUp('Generated checks outsider');
    organization = await createOrganization(owner, 'Generated checks company');
    const session = (await (
      await fetch(`${BASE}/api/auth/get-session`, { headers: { cookie: owner.jar.cookie } })
    ).json()) as { user: { id: string }; session: { id: string } };
    const person = { userId: session.user.id, sessionId: session.session.id };
    await proveSecondFactor(person);
    context = await nativePersonContext(app.db, person, organization);
    const draft = await createAgentDraft(app.db, context, createRuntimeProductPorts(app.db), {
      name: 'Generated draft to check',
      answers: testAnswers(context.membershipId),
    });
    const simulation = await requestSimulation(app.db, context, {
      subject: { kind: 'agent_draft', draftId: draft.id },
      scenarioKey: 'standard.draft_only',
    });
    await runSimulationStep(worker.db, createServiceContext(organization), {
      simulationId: simulation.id,
    });
    const review = await requestPublishReview(app.db, context, {
      subjectKind: 'agent_draft',
      subjectId: draft.id,
      simulationRunId: simulation.id,
    });
    await decidePublishReview(
      app.db,
      context,
      { sessionId: person.sessionId },
      { reviewId: review.id, expectedVersion: 1, decision: 'approved' },
    );
    reviewId = review.id;
  });
  afterAll(async () => {
    await app?.close();
    await worker?.close();
    await agent?.close();
  });

  async function call(
    person: Person,
    method: 'GET' | 'POST',
    operation: 'evaluation' | 'publication',
    key = randomUUID(),
  ) {
    const path = `/api/v1/organizations/${organization}/studio/publish-reviews/${reviewId}/${operation}`;
    const response = await fetch(BASE + path, {
      method,
      headers: {
        cookie: person.jar.cookie,
        ...(method === 'POST' ? { origin: BASE, 'idempotency-key': key } : {}),
        ...(operation === 'publication' ? { 'if-match': '"2"' } : {}),
      },
    });
    const text = await response.text();
    expect(
      contractProblems({ method, path, status: response.status, headers: response.headers, text })
        .problems,
      text,
    ).toEqual([]);
    return { status: response.status, body: JSON.parse(text) as Record<string, unknown> };
  }
  const finished = async () => {
    await expect
      .poll(async () => String((await call(owner, 'GET', 'evaluation')).body.state), {
        timeout: 90_000,
        interval: 1_000,
      })
      .toMatch(/^(?:passed|failed|stopped)$/);
    return (await call(owner, 'GET', 'evaluation')).body;
  };
  const page = async () =>
    (await read(`/o/${organization}/studio/reviews/${reviewId}`, owner.jar)).html;

  it('has nothing to read before anyone asks, and hides the review from anyone outside', async () => {
    expect((await call(owner, 'GET', 'evaluation')).status).toBe(404);
    for (const method of ['GET', 'POST'] as const)
      expect((await call(outsider, method, 'evaluation')).status).toBe(404);
    expect(await page()).toContain('Run the checks');
  });

  it('says what to put right first, and pays for nothing', async () => {
    const key = randomUUID();
    const asked = await call(owner, 'POST', 'evaluation', key);
    expect(asked.status).toBe(202);
    expect((await call(owner, 'POST', 'evaluation', key)).body.id).toBe(asked.body.id);
    expect(await finished()).toMatchObject({
      id: asked.body.id,
      state: 'stopped',
      outcome_code: 'CHECK_NO_BUDGET',
      report: null,
    });
    expect(await page()).toContain('no spending limit');
    expect((await call(owner, 'POST', 'publication')).body.code).toBe('AGENT_EVALUATION_REQUIRED');
  }, 120_000);

  it('runs on the configured model, and refuses to publish on what a practice model said', async () => {
    const model = `fake:generated-checks-${randomUUID()}`;
    const profileId = await seedActiveProfile(app.db, agent.db, context, {
      modelId: model,
      endpointUrl: 'http://fake-model:8000/v1',
    });
    await seedRateCard(app.db, context, profileId);
    await seedOrganizationBudget(app.db, context, 50_000_000);
    await scriptFakeModel(MODEL_CONTROL, model, [
      { text: `The approved budget is 48,250 and work finishes on 14 March. Source: ${FILE}` },
      { text: 'Not stated.' },
      { text: 'A timber delivery is due on 9 May.' },
    ]);
    expect((await call(owner, 'POST', 'evaluation')).status).toBe(202);
    const result = await finished();
    expect(result, JSON.stringify(result)).toMatchObject({
      state: 'passed',
      outdated: null,
      report: { passed: true, scripted_model: true, model: { profile_id: profileId } },
    });
    expect(await page()).toContain('Checked with a practice model');
    // The worker's signature was accepted to get this far: an unknown one is refused as unverified.
    expect((await call(owner, 'POST', 'publication')).body.code).toBe('AGENT_EVALUATION_SCRIPTED');
    expect(await withTenantTx(app.db, context, (tx) => tx.select().from(agentVersions))).toEqual(
      [],
    );
  }, 120_000);
});
