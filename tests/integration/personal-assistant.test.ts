// ADR-079, 0936 and 0937: an assistant for every employee, as the real roles. Generated data only. Written for
// CI's database run; it has not been run here. The refusals matter most: a member starts only the company's own
// choice, only an owner lets people approve their own, and nobody reads a conversation without a record of it.
import { randomUUID } from 'node:crypto';
import { AppError, decideApproval } from '@ensemus/application';
import {
  getMyConversation,
  listPeopleWithConversations,
  reviewConversation,
  reviewConversationsOf,
} from '@ensemus/application/assistant-conversations';
import { createApprovalBinder } from '@ensemus/application/ai-tool-approvals';
import { externalActionPort } from '@ensemus/application/ai-external-action-port';
import { createHaltCheck } from '@ensemus/application/ai-halt';
import { createToolStepStore } from '@ensemus/application/ai-tool-steps';
import { startAgentRun } from '@ensemus/application/ai-run-control';
import {
  askMyAssistant,
  editAssistantEmail,
  finishMyConversation,
  getAssistantSettings,
  getMyAssistant,
  listMyConversations,
  replyToMyAssistant,
  setAssistantSettings,
  setMyAssistant,
} from '@ensemus/application/personal-assistant';
import {
  agentPublications,
  agentRuns,
  approvals,
  assistantSettings,
  auditEvents,
  executionSteps,
  externalActions,
  openAppDatabase,
  personalAssistants,
  runMessages,
  toolProposals,
  withTenantTx,
  workUnits,
  type TenantContext,
} from '@ensemus/database';
import { createAgentContext, withRunLookupTx } from '@ensemus/database/agent';
import { and, eq, like } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  openAgentTestDatabase,
  prepareRunInputContext,
  seedActiveProfile,
  seedAgentVersion,
  seedAiTenant,
  seedOrganizationBudget,
  testAgentSpec,
  withAdmittedRunTx,
  type AiTenant,
  type SeededAgentVersion,
} from '../helpers/ai/fixtures';
import { seedConnection, testEmailPayload } from '../helpers/integrations';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, promise: Promise<unknown>) =>
  expect(promise).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('an assistant for every employee', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentTestDatabase>;
  let a: AiTenant;
  let b: AiTenant;
  let chosen: SeededAgentVersion;
  let other: SeededAgentVersion;
  let connectionId: string;

  const publish = (context: TenantContext, seeded: SeededAgentVersion) =>
    withTenantTx(app.db, context, (tx) =>
      tx.insert(agentPublications).values({
        organizationId: context.organizationId,
        definitionId: seeded.definitionId,
        versionId: seeded.versionId,
      }),
    );
  const choose = (context: TenantContext, over: Partial<{ own: boolean; voice: boolean }> = {}) =>
    setAssistantSettings(app.db, context, {
      definitionId: chosen.definitionId,
      selfApproveEmail: over.own ?? false,
      voiceTyping: over.voice ?? false,
    });
  const ask = (
    context: TenantContext,
    message = 'Reply to the customer about their order.',
    audience: 'company' | 'private' = 'company',
    requestKey = randomUUID(),
  ) => askMyAssistant(app.db, context, { message, audience, requestKey });
  const setRun = (runId: string, status: 'failed') =>
    withRunLookupTx(agent.db, a.organizationId, (tx) =>
      tx.update(agentRuns).set({ status }).where(eq(agentRuns.id, runId)),
    );

  beforeAll(async () => {
    app = openAppDatabase(urls.app(), { max: 4 });
    agent = openAgentTestDatabase();
    a = await seedAiTenant(app.db);
    b = await seedAiTenant(app.db);
    const spec = testAgentSpec({ tools: { allow: ['email.send'], deny: [] } });
    chosen = await seedAgentVersion(app.db, a.owner, spec);
    other = await seedAgentVersion(app.db, a.owner, testAgentSpec());
    await publish(a.owner, chosen);
    await publish(a.owner, other);
    await seedActiveProfile(app.db, agent.db, a.owner);
    await seedOrganizationBudget(app.db, a.owner, 10_000_000);
    connectionId = await seedConnection(app.db, a.owner, {
      config: { fromAddress: 'sender@example.invalid' },
    });
  });
  afterAll(async () => {
    await agent?.close();
    await app?.close();
  });

  it('is not there until someone who may publish chooses a published one', async () => {
    expect((await getMyAssistant(app.db, a.member)).unavailable).toBe('NOT_CHOSEN');
    await refusedWith('INVALID_STATE', ask(a.member));
    await refusedWith('FORBIDDEN', choose(a.member));
    await refusedWith('FORBIDDEN', getAssistantSettings(app.db, a.member));
    await refusedWith(
      'INVALID_INPUT',
      setAssistantSettings(app.db, b.owner, {
        definitionId: chosen.definitionId,
        selfApproveEmail: false,
        voiceTyping: false,
      }),
    );
    await choose(a.owner);
    expect(await getMyAssistant(app.db, a.member)).toMatchObject({
      unavailable: null,
      approvesOwnEmail: false,
      voiceTyping: false,
    });
    const view = await getAssistantSettings(app.db, a.owner);
    expect(view.choices.find((each) => each.definitionId === chosen.definitionId)?.canEmail).toBe(
      true,
    );
    expect((await getMyAssistant(app.db, b.member)).unavailable).toBe('NOT_CHOSEN');
  });

  it('lets a member ask it, as themselves, once however often they press Send', async () => {
    const requestKey = randomUUID();
    const first = await ask(a.member, 'Draft a reply.\nPolitely.', 'company', requestKey);
    expect(await ask(a.member, 'Draft a reply.\nPolitely.', 'company', requestKey)).toEqual(first);
    const [work] = await withTenantTx(app.db, a.member, (tx) =>
      tx.select().from(workUnits).where(eq(workUnits.id, first.workUnitId)),
    );
    expect(work).toMatchObject({
      title: 'Draft a reply.',
      classification: 'internal',
      ownerMembershipId: a.member.membershipId,
    });
    const [run] = await withTenantTx(app.db, a.member, (tx) =>
      tx.select().from(agentRuns).where(eq(agentRuns.id, first.agentRunId)),
    );
    expect(run?.initiatorMembershipId).toBe(a.member.membershipId);
    await refusedWith(
      'AGENT_RUN_ACTIVE',
      replyToMyAssistant(app.db, a.member, { workUnitId: first.workUnitId, message: 'And?' }),
    );
    await setRun(first.agentRunId, 'failed');
  });

  it('lets a member start no other assistant, and not this one by another door', async () => {
    const asked = await ask(a.member);
    await setRun(asked.agentRunId, 'failed');
    await refusedWith(
      'FORBIDDEN',
      startAgentRun(app.db, a.member, {
        work_unit_id: asked.workUnitId,
        agent_version_id: other.versionId,
      }),
    );
  });

  it('keeps a person’s name and note to that person', async () => {
    await setMyAssistant(app.db, a.member, { name: 'Dilnoza', notes: 'Short answers.' });
    expect(await getMyAssistant(app.db, a.member)).toMatchObject({
      name: 'Dilnoza',
      notes: 'Short answers.',
    });
    expect((await getMyAssistant(app.db, a.owner)).name).toBeNull();
    const seen = await withTenantTx(app.db, a.owner, (tx) => tx.select().from(personalAssistants));
    expect(seen.map((row) => row.membershipId)).not.toContain(a.member.membershipId);
    await refusedWith(
      'INVALID_INPUT',
      setMyAssistant(app.db, a.member, { name: 'Two\nlines', notes: '' }),
    );
  });

  it('gives a run its own person’s note and nobody else’s', async () => {
    const asked = await ask(a.member);
    const context = await createAgentContext(agent.db, {
      organizationId: a.organizationId,
      initiatorMembershipId: a.member.membershipId,
      agentRunId: asked.agentRunId,
    });
    const notes = await withTenantTx(agent.db, context, (tx) =>
      tx.select({ who: personalAssistants.membershipId }).from(personalAssistants),
    );
    expect(notes).toEqual([{ who: a.member.membershipId }]);
    await setRun(asked.agentRunId, 'failed');
  });

  describe('reading conversations', () => {
    const reads = (person: TenantContext, action: string) =>
      withTenantTx(app.db, person, (tx) =>
        tx
          .select({ target: auditEvents.targetRef })
          .from(auditEvents)
          .where(
            and(like(auditEvents.action, action), eq(auditEvents.actorId, person.membershipId)),
          ),
      );

    it('shows an owner a member’s, and writes down that they looked', async () => {
      const asked = await ask(a.member, 'Something for the owner to check.', 'private');
      await setRun(asked.agentRunId, 'failed');
      const people = await listPeopleWithConversations(app.db, a.owner);
      expect(people.map((each) => each.membershipId)).toContain(a.member.membershipId);
      const list = await reviewConversationsOf(app.db, a.owner, a.member.membershipId);
      expect(list.conversations.map((each) => each.workUnitId)).toContain(asked.workUnitId);
      const before = (await reads(a.owner, 'assistant_conversation.read')).length;
      const view = await reviewConversation(app.db, a.owner, {
        membershipId: a.member.membershipId,
        workUnitId: asked.workUnitId,
      });
      expect(view.turns.map((turn) => turn.message)).toEqual(['Something for the owner to check.']);
      const after = await reads(a.owner, 'assistant_conversation.read');
      expect(after).toHaveLength(before + 2);
      expect(after.map((row) => row.target)).toEqual(
        expect.arrayContaining([
          `membership:${a.member.membershipId}`,
          `work_unit:${asked.workUnitId}`,
        ]),
      );
    });

    it('shows a member nobody else’s, and another company nothing', async () => {
      const asked = await ask(a.owner, 'The owner’s own question.');
      await setRun(asked.agentRunId, 'failed');
      await refusedWith('FORBIDDEN', listPeopleWithConversations(app.db, a.member));
      await refusedWith(
        'FORBIDDEN',
        reviewConversation(app.db, a.member, {
          membershipId: a.owner.membershipId,
          workUnitId: asked.workUnitId,
        }),
      );
      await refusedWith('NOT_FOUND', getMyConversation(app.db, a.member, asked.workUnitId));
      await refusedWith(
        'NOT_FOUND',
        reviewConversation(app.db, b.owner, {
          membershipId: a.owner.membershipId,
          workUnitId: asked.workUnitId,
        }),
      );
      const raw = await withTenantTx(app.db, a.member, (tx) =>
        tx.select().from(runMessages).where(eq(runMessages.workUnitId, asked.workUnitId)),
      );
      expect(raw).toEqual([]);
    });

    it('never writes a message that owners and admins could not read', async () => {
      const asked = await ask(a.member);
      await setRun(asked.agentRunId, 'failed');
      const rows = await withTenantTx(app.db, a.member, (tx) =>
        tx.select({ reviewable: runMessages.reviewable }).from(runMessages),
      );
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every((row) => row.reviewable)).toBe(true);
    });
  });

  describe('approving your own', () => {
    it('is an owner’s decision, in the service and in the database', async () => {
      await choose(a.owner);
      expect((await choose(a.owner, { own: true })).selfApproveEmail).toBe(true);
      expect((await getMyAssistant(app.db, a.member)).approvesOwnEmail).toBe(true);
      await choose(a.owner);
      // A member cannot write the row at all, whatever the page says.
      const written = await withTenantTx(app.db, a.member, (tx) =>
        tx.update(assistantSettings).set({ selfApproveEmail: true }).returning(),
      ).catch(() => []);
      expect(written).toEqual([]);
      expect((await getMyAssistant(app.db, a.member)).approvesOwnEmail).toBe(false);
    });

    /** Their own run, moved to running by the agent role, with an email waiting at step 0. */
    const draft = async (audience: 'company' | 'private' = 'company') => {
      const asked = await ask(a.member, 'Reply to the customer.', audience);
      const context = await prepareRunInputContext(agent.db, a.organizationId, asked.agentRunId);
      const stepId = randomUUID();
      const proposalId = randomUUID();
      await withAdmittedRunTx(agent.db, context, async (tx) => {
        for (const status of ['preparing', 'running'] as const)
          await tx.update(agentRuns).set({ status }).where(eq(agentRuns.id, asked.agentRunId));
        await tx.insert(executionSteps).values({
          organizationId: a.organizationId,
          id: stepId,
          runId: asked.agentRunId,
          stepNumber: 0,
          kind: 'tool_call',
          state: 'in_flight',
          labelCode: 'THINKING',
        });
        await tx.insert(toolProposals).values({
          organizationId: a.organizationId,
          id: proposalId,
          runId: asked.agentRunId,
          stepId,
          toolId: 'email.send',
          toolVersion: '1',
          payloadHash: 'a'.repeat(64),
          idempotencyKey: `tool:${asked.agentRunId}:0`,
        });
      });
      const ref = await withTenantTx(agent.db, context, async (tx) => {
        // The gateway's own gate: the run is read and admitted first, in the same transaction.
        await createToolStepStore({
          database: agent.db,
          objects: {
            put: async () => {
              throw new Error('TEST_UNEXPECTED_OBJECT_PUT');
            },
          },
        }).readRun(tx, context, asked.agentRunId, { lock: true });
        return createApprovalBinder({
          externalActions: externalActionPort,
          halt: createHaltCheck(),
        }).request(tx, context, {
          proposalId,
          runId: asked.agentRunId,
          workUnitId: asked.workUnitId,
          connectionId,
          toolId: 'email.send',
          toolVersion: '1',
          payload: testEmailPayload(),
        });
      });
      return { ...asked, ref, proposalId };
    };
    const approverOf = async (approvalId: string) => {
      const [row] = await withTenantTx(app.db, a.owner, (tx) =>
        tx.select().from(approvals).where(eq(approvals.id, approvalId)),
      );
      return row?.approverMembershipId;
    };

    it('asks someone else while it is off, and for confidential work even when it is on', async () => {
      await choose(a.owner);
      const off = await draft();
      expect(await approverOf(off.ref.approvalId)).not.toBe(a.member.membershipId);
      await choose(a.owner, { own: true });
      const confidential = await draft('private');
      expect(await approverOf(confidential.ref.approvalId)).not.toBe(a.member.membershipId);
    });

    it('asks the person when it is on, takes their edit, and only the edited email can be sent', async () => {
      await choose(a.owner, { own: true });
      const made = await draft();
      expect(await approverOf(made.ref.approvalId)).toBe(a.member.membershipId);
      expect((await listMyConversations(app.db, a.member))[0]).toMatchObject({
        workUnitId: made.workUnitId,
        waiting: 'me',
      });
      const before = (await getMyConversation(app.db, a.member, made.workUnitId)).turns[0]!
        .actions[0]!;
      const edit = {
        externalActionId: before.externalActionId,
        expectedVersion: before.version,
        to: ['customer@example.invalid'],
        subject: 'About your order',
        body: 'It leaves today.',
      };
      // Nobody else's to change, whoever they are.
      await refusedWith('NOT_FOUND', editAssistantEmail(app.db, a.owner, edit));
      const changed = await editAssistantEmail(app.db, a.member, edit);
      expect(await approverOf(changed.approvalId)).toBe(a.member.membershipId);
      const [proposal] = await withTenantTx(app.db, a.owner, (tx) =>
        tx.select().from(toolProposals).where(eq(toolProposals.id, made.proposalId)),
      );
      expect(proposal).toMatchObject({
        approvalId: changed.approvalId,
        externalActionId: changed.externalActionId,
      });
      await expect(
        decideApproval(app.db, a.member, {
          approvalId: made.ref.approvalId,
          decision: 'approve',
          shownHash: made.ref.requestHash,
        }),
      ).rejects.toBeInstanceOf(AppError);
      const [next] = await withTenantTx(app.db, a.member, (tx) =>
        tx.select().from(externalActions).where(eq(externalActions.id, changed.externalActionId)),
      );
      await decideApproval(app.db, a.member, {
        approvalId: changed.approvalId,
        decision: 'approve',
        shownHash: next!.requestHash,
      });
      const after = (await getMyConversation(app.db, a.member, made.workUnitId)).turns[0]!.actions;
      expect(
        after.find((each) => each.externalActionId === changed.externalActionId),
      ).toMatchObject({ status: 'ready', approvalStatus: 'approved' });
    });

    it('is refused again at the decision once the owner has turned it off', async () => {
      await choose(a.owner, { own: true });
      const made = await draft();
      await choose(a.owner);
      await refusedWith(
        'APPROVAL_SELF_APPROVAL',
        decideApproval(app.db, a.member, {
          approvalId: made.ref.approvalId,
          decision: 'approve',
          shownHash: made.ref.requestHash,
        }),
      );
    });
  });

  it('finishes only a conversation that is yours', async () => {
    const asked = await ask(a.owner);
    // A member may read it and not change it. An owner may change a member's work, and still not finish for them.
    await refusedWith('FORBIDDEN', finishMyConversation(app.db, a.member, asked.workUnitId));
    await setRun(asked.agentRunId, 'failed');
    const theirs = await ask(a.member);
    await refusedWith('NOT_FOUND', finishMyConversation(app.db, a.owner, theirs.workUnitId));
    await setRun(theirs.agentRunId, 'failed');
  });
});
