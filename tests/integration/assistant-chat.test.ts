// ADR-046 and 0865: saying something to an assistant, as the real roles. Generated data only. Written for
// CI's database run; it has not been run here.
import { randomUUID } from 'node:crypto';
import { AppError, createWorkUnit } from '@ensemus/application';
import { listMyChat } from '@ensemus/application/ai-chat';
import { sendAssistantMessage, startAgentRun } from '@ensemus/application/ai-run-control';
import {
  agentPublications,
  agentRuns,
  openAppDatabase,
  runMessages,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createAgentContext, withRunLookupTx } from '@ensemus/database/agent';
import { asc, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  openAgentTestDatabase,
  seedActiveProfile,
  seedAgentVersion,
  seedAiTenant,
  seedOrganizationBudget,
  testAgentSpec,
  type AiTenant,
  type SeededAgentVersion,
} from '../helpers/ai/fixtures';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, promise: Promise<unknown>) =>
  expect(promise).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('saying something to an assistant', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentTestDatabase>;
  let a: AiTenant;
  let b: AiTenant;
  let version: SeededAgentVersion;
  let foreign: SeededAgentVersion;

  const publish = (context: TenantContext, seeded: SeededAgentVersion) =>
    withTenantTx(app.db, context, (tx) =>
      tx.insert(agentPublications).values({
        organizationId: context.organizationId,
        definitionId: seeded.definitionId,
        versionId: seeded.versionId,
      }),
    );

  beforeAll(async () => {
    app = openAppDatabase(urls.app(), { max: 4 });
    agent = openAgentTestDatabase();
    a = await seedAiTenant(app.db);
    b = await seedAiTenant(app.db);
    version = await seedAgentVersion(app.db, a.owner, testAgentSpec());
    await publish(a.owner, version);
    await seedActiveProfile(app.db, agent.db, a.owner);
    await seedOrganizationBudget(app.db, a.owner, 1_000_000);
    foreign = await seedAgentVersion(app.db, b.owner, testAgentSpec());
    await publish(b.owner, foreign);
  });
  afterAll(async () => {
    await agent?.close();
    await app?.close();
  });

  const work = async (tenant: AiTenant) =>
    (
      await createWorkUnit(app.db, tenant.owner, {
        title: `Generated ${randomUUID()}`,
        objective: 'Generated objective.',
        classification: 'internal',
      })
    ).id;
  const send = (context: TenantContext, workUnitId: string, message: unknown, seeded = version) =>
    sendAssistantMessage(app.db, context, {
      workUnitId,
      agentVersionId: seeded.versionId,
      message,
    });
  const finish = (tenant: AiTenant, runId: string) =>
    withRunLookupTx(agent.db, tenant.organizationId, (tx) =>
      tx.update(agentRuns).set({ status: 'failed' }).where(eq(agentRuns.id, runId)),
    );
  const agentReads = async (tenant: AiTenant, runId: string) => {
    const context = await createAgentContext(agent.db, {
      organizationId: tenant.organizationId,
      initiatorMembershipId: tenant.owner.membershipId,
      agentRunId: runId,
    });
    return withTenantTx(agent.db, context, (tx) =>
      tx.select({ body: runMessages.body }).from(runMessages).orderBy(asc(runMessages.createdAt)),
    );
  };

  it('starts a run with the message, and shows it to its sender beside that run', async () => {
    const workUnitId = await work(a);
    const run = await send(a.owner, workUnitId, '  Draft the March summary.  ');
    expect(run.status).toBe('queued');
    const chat = await listMyChat(app.db, a.owner, workUnitId);
    expect(chat).toEqual([
      expect.objectContaining({ runId: run.id, message: 'Draft the March summary.', files: [] }),
    ]);
  });

  it('lets a run read its own person’s messages on that work, up to itself, and nothing else', async () => {
    const workUnitId = await work(a);
    const elsewhere = await work(a);
    const first = await send(a.owner, workUnitId, 'First words.');
    await finish(a, first.id);
    const other = await send(a.owner, elsewhere, 'About other work.');
    await finish(a, other.id);
    const second = await send(a.owner, workUnitId, 'Second words.');

    expect((await agentReads(a, second.id)).map((row) => row.body)).toEqual([
      'First words.',
      'Second words.',
    ]);
    // An earlier run never reads what was said after it.
    expect((await agentReads(a, first.id)).map((row) => row.body)).toEqual(['First words.']);
  });

  it('shows a person nobody else’s messages', async () => {
    const workUnitId = await work(a);
    const run = await send(a.owner, workUnitId, 'Only mine.');
    await finish(a, run.id);
    expect(await listMyChat(app.db, a.member, workUnitId)).toEqual([]);
    const seen = await withTenantTx(app.db, a.member, (tx) =>
      tx.select().from(runMessages).where(eq(runMessages.agentRunId, run.id)),
    );
    expect(seen).toEqual([]);
  });

  it('refuses another company’s assistant, another company’s work and a run already live', async () => {
    const workUnitId = await work(a);
    await refusedWith('INVALID_INPUT', send(a.owner, workUnitId, 'Hello.', foreign));
    await refusedWith('NOT_FOUND', send(b.owner, workUnitId, 'Hello.', foreign));
    const live = await send(a.owner, workUnitId, 'Hello.');
    await refusedWith('AGENT_RUN_ACTIVE', send(a.owner, workUnitId, 'Again.'));
    await finish(a, live.id);
  });

  it('refuses empty, oversized and control-character messages, and someone who may not run assistants', async () => {
    const workUnitId = await work(a);
    await refusedWith('INVALID_INPUT', send(a.owner, workUnitId, '   '));
    await refusedWith('INVALID_INPUT', send(a.owner, workUnitId, 'x'.repeat(4001)));
    await refusedWith('INVALID_INPUT', send(a.owner, workUnitId, 'bell \u0007'));
    await refusedWith('INVALID_INPUT', send(a.owner, workUnitId, 42));
    await expect(send(a.member, workUnitId, 'Hello.')).rejects.toBeInstanceOf(AppError);
  });

  it('never lets a message be written beside a run it did not start, nor changed afterwards', async () => {
    const workUnitId = await work(a);
    const plain = await startAgentRun(app.db, a.owner, {
      work_unit_id: workUnitId,
      agent_version_id: version.versionId,
    });
    // A later transaction: the run is no longer being born, so the database refuses the message.
    await expect(
      withTenantTx(app.db, a.owner, (tx) =>
        tx.insert(runMessages).values({
          organizationId: a.organizationId,
          agentRunId: plain.id,
          workUnitId,
          membershipId: a.owner.membershipId,
          body: 'Slipped in later.',
        }),
      ),
    ).rejects.toThrow();
    await finish(a, plain.id);
    const run = await send(a.owner, workUnitId, 'As said.');
    await expect(
      withTenantTx(app.db, a.owner, (tx) =>
        tx.update(runMessages).set({ body: 'Changed.' }).where(eq(runMessages.agentRunId, run.id)),
      ),
    ).rejects.toThrow();
  });
});
