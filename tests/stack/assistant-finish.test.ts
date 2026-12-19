// ADR-041: an assistant described in the Studio, from published to finished, on the running product. The model is
// a script, so this shows the product's own path (start, tools, a person's approval, the send, the checks at the
// end) and nothing about any real model. The email half needs the connectors profile, so it runs in that job.
import { createHash, randomUUID } from 'node:crypto';
import { getAgentPolicyVersion } from '@ensemus/application/ai-agents';
import { agentPublications, openAppDatabase, withTenantTx } from '@ensemus/database';
import type { TenantContext } from '@ensemus/database';
import { compileBoundSpec, type AgentDraftAnswers } from '@ensemus/domain/agent-draft';
import { canonicalJson } from '@ensemus/domain/approval';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { assuranceSpec, syntheticCases } from '../../evaluations/agents/fixtures';
import { evaluateScripted } from '../../evaluations/agents/harness';
import { fakeModelRequests, scriptFakeModel, type FakeReply } from '../conformance/fake-model';
import { stackEvaluationSigner } from '../helpers/ai/evaluation';
import {
  openAgentTestDatabase,
  seedActiveProfile,
  seedAgentVersion,
  seedOrganizationBudget,
  seedRateCard,
} from '../helpers/ai/fixtures';
import { createOrganization, join, read, signUp, type Person } from '../helpers/forms';
import { mainOf } from '../helpers/flows';
import { enrollAuthenticator, nativeStackContext } from '../helpers/native-mfa';
import { testAnswers } from '../helpers/product';
import {
  actionsOnWork,
  anAddress,
  api,
  approveOnPage,
  connectorsEnabled,
  paths,
  RUN,
  setUpTenant,
  sink,
} from '../helpers/slice-2';
import { urls } from '../helpers/stack';
import { MODEL_CONTROL, MODEL_ORIGIN } from '../security/m4-stack-fixture';

/** Cloud and BYOM need a subscription on a hosted deployment (ai-canary.test.ts holds that). */
const HOSTED = (process.env.ENSEMUS_MODE ?? 'sovereign') !== 'sovereign';
const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');

describe.skipIf(HOSTED)('an assistant from the Studio, start to finish', () => {
  let su: pg.Client;
  let app: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentTestDatabase>;

  beforeAll(async () => {
    su = new pg.Client({ connectionString: urls.superuser() });
    await su.connect();
    app = openAppDatabase(urls.app());
    agent = openAgentTestDatabase();
  });
  afterAll(async () => {
    await Promise.all([su?.end(), app?.close(), agent?.close()]);
  });

  /** A model, a rate card and a budget: what an administrator sets up before any assistant can run. */
  async function ready(owner: Person, organization: string) {
    await su.query(`update org.organizations set commercial_mode = 'sovereign' where id = $1`, [
      organization,
    ]);
    await enrollAuthenticator(owner, organization);
    const context = await nativeStackContext(app.db, owner, organization);
    const model = `fake:finish-${randomUUID()}`;
    const profileId = await seedActiveProfile(app.db, agent.db, context, {
      modelId: model,
      endpointUrl: MODEL_ORIGIN,
      allowedClasses: ['public', 'internal'],
      limits: { maxInputTokens: 16000, maxOutputTokens: 1024 },
    });
    await seedRateCard(app.db, context, profileId);
    await seedOrganizationBudget(app.db, context, 10_000_000);
    return { context, model };
  }

  const compiled = (context: TenantContext, change: Partial<AgentDraftAnswers>) =>
    compileBoundSpec(
      { ...testAnswers(context.membershipId), ...change },
      { name: 'Generated assistant', version: 1 },
      sha256,
    ).spec;

  async function newWork(owner: Person, organization: string) {
    const created = await api(owner, 'POST', paths.workUnits(organization), {
      key: randomUUID(),
      body: { title: 'Generated weekly brief', objective: 'Say what changed this week.' },
    });
    expect(created.status, created.text).toBe(201);
    return (created.json as { id: string }).id;
  }

  async function start(
    owner: Person,
    organization: string,
    input: { workUnitId: string; versionId: string; model: string; replies: readonly FakeReply[] },
  ) {
    await scriptFakeModel(MODEL_CONTROL, input.model, input.replies);
    const started = await api(owner, 'POST', `/api/v1/organizations/${organization}/agent-runs`, {
      key: randomUUID(),
      body: { work_unit_id: input.workUnitId, agent_version_id: input.versionId },
    });
    expect(started.status, started.text).toBe(202);
    const id = (started.json as { id: string }).id;
    return {
      id,
      view: async () => {
        const found = await api(
          owner,
          'GET',
          `/api/v1/organizations/${organization}/agent-runs/${id}`,
        );
        expect(found.status).toBe(200);
        const { status, stop_code } = found.json as { status: string; stop_code: string | null };
        return { status, stop_code };
      },
      page: async () =>
        mainOf(
          (await read(`/o/${organization}/work/${input.workUnitId}/run?run=${id}`, owner.jar)).html,
        ),
    };
  }

  describe.skipIf(connectorsEnabled())('one that reads and drafts', () => {
    let owner: Person;
    let organization: string;
    let model: string;
    let versionId: string;

    beforeAll(async () => {
      owner = await signUp('Generated finish owner');
      organization = await createOrganization(owner, `Generated finish ${randomUUID()}`);
      const prepared = await ready(owner, organization);
      model = prepared.model;
      // What the Studio compiles, published as the sandbox kind a scripted evaluation is allowed to publish.
      const spec = {
        ...compiled(prepared.context, { toolIds: ['work.read', 'artifact.draft.create'] }),
        evaluation: assuranceSpec.evaluation,
        sandbox: true as const,
      };
      const report = await evaluateScripted({
        spec: { ...assuranceSpec, ...spec },
        policyVersion: await getAgentPolicyVersion(app.db, prepared.context),
        cases: syntheticCases(),
        signer: stackEvaluationSigner(),
      });
      const published = await api(
        owner,
        'POST',
        `/api/v1/organizations/${organization}/agent-versions`,
        { body: { spec: { ...assuranceSpec, ...spec }, evaluation_report: report.attestation } },
      );
      expect(published.status, published.text).toBe(201);
      versionId = (published.json as { id: string }).id;
    });

    it('leaves a draft file, and finishes', async () => {
      const workUnitId = await newWork(owner, organization);
      const run = await start(owner, organization, {
        workUnitId,
        versionId,
        model,
        replies: [
          {
            tool: {
              name: 'artifact_draft_create',
              args: {
                name: 'Generated brief',
                text: 'Nothing here is real.',
                evidence: [{ source_type: 'work_unit', source_id: workUnitId }],
              },
            },
          },
          { text: 'The brief is saved.' },
        ],
      });
      await expect.poll(run.view, RUN).toEqual({ status: 'completed', stop_code: null });
      const { rows } = await su.query(
        `select a.name from work.artifacts a join work.work_artifacts w
            on w.organization_id = a.organization_id and w.artifact_id = a.id
          where w.work_unit_id = $1`,
        [workUnitId],
      );
      expect(rows).toEqual([{ name: 'Generated brief' }]);
      expect(await run.page()).toContain(`/o/${organization}/work/${workUnitId}`);
      // It goes to a person to check. Nothing here finishes the work.
      const { rows: work } = await su.query('select status from work.work_units where id = $1', [
        workUnitId,
      ]);
      expect(work).toEqual([{ status: 'verifying' }]);
    }, 120_000);

    it('finishes an answer that names what it read, and not one that names nothing', async () => {
      const named = await newWork(owner, organization);
      const good = await start(owner, organization, {
        workUnitId: named,
        versionId,
        model,
        replies: [{ text: `Nothing changed this week. Source: ${named}` }],
      });
      await expect.poll(good.view, RUN).toEqual({ status: 'completed', stop_code: null });

      const unnamed = await newWork(owner, organization);
      const bare = await start(owner, organization, {
        workUnitId: unnamed,
        versionId,
        model,
        // A real ID, of work this run never read.
        replies: [{ text: `Nothing changed this week. Source: ${named}` }],
      });
      await expect
        .poll(bare.view, RUN)
        .toEqual({ status: 'outcome_unverified', stop_code: 'OUTPUT_UNVERIFIED' });
    }, 180_000);
  });

  describe.skipIf(!connectorsEnabled())('one that proposes an email', () => {
    it('waits for a person, sends once they approve, and finishes', async () => {
      await sink.setMode('accept');
      const tenant = await setUpTenant('Generated finish');
      const approver = await join(
        tenant.owner,
        tenant.organization,
        'Generated finish approver',
        'admin',
      );
      const { context, model } = await ready(tenant.owner, tenant.organization);
      // A scripted evaluation can never publish one that writes outside, so this one is seeded as published.
      const spec = JSON.parse(
        canonicalJson(
          compiled(context, {
            toolIds: ['work.read', 'email.send'],
            autonomy: 'act_with_approval',
          }),
        ),
      ) as Record<string, unknown>;
      const version = await seedAgentVersion(app.db, context, spec);
      await withTenantTx(app.db, context, (tx) =>
        tx.insert(agentPublications).values({
          organizationId: context.organizationId,
          definitionId: version.definitionId,
          versionId: version.versionId,
        }),
      );
      const workUnitId = await newWork(tenant.owner, tenant.organization);
      const to = anAddress('client');
      const run = await start(tenant.owner, tenant.organization, {
        workUnitId,
        versionId: version.versionId,
        model,
        replies: [
          {
            tool: {
              name: 'email_send',
              args: {
                connection_id: tenant.mail.id,
                email: {
                  from: { address: tenant.mail.fromAddress },
                  to: [to],
                  subject: 'Generated weekly brief',
                  text_body: 'Nothing here is real.',
                },
              },
            },
          },
          { text: `The brief was sent. Source: ${workUnitId}` },
        ],
      });

      await expect.poll(async () => (await run.view()).status, RUN).toBe('waiting_for_approval');
      // The model was told the connection and the address it has to give, and no credential.
      const { requests } = await fakeModelRequests(MODEL_CONTROL, model);
      expect(requests[0]?.raw).toContain(tenant.mail.id);
      expect(requests[0]?.raw).toContain(tenant.mail.fromAddress);
      expect(requests[0]?.raw).not.toContain(tenant.mail.credential);
      expect(await sink.messagesTo(to)).toEqual([]);

      const [action] = await actionsOnWork(su, workUnitId);
      const { rows } = await su.query(
        'select approval_id from integrations.external_actions where id = $1',
        [action?.id],
      );
      const approval = String(rows[0]?.approval_id);
      expect(await run.page()).toContain(`/o/${tenant.organization}/approvals/${approval}`);
      await approveOnPage(approver, tenant.organization, approval);

      await expect.poll(run.view, RUN).toEqual({ status: 'completed', stop_code: null });
      expect(await sink.messagesTo(to)).toHaveLength(1);
    }, 240_000);
  });
});
