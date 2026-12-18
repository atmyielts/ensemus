// ADR-043: repeating work that starts an assistant, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here.
import { randomUUID } from 'node:crypto';
import { createWorkSchedule, getWorkSchedule } from '@ensemus/application';
import { startScheduledAgentRunInTx } from '@ensemus/application/ai-run-control';
import { fireDueWorkSchedules } from '@ensemus/application/work-schedule-due';
import {
  agentPublications,
  agentRuns,
  openAppDatabase,
  withTenantTx,
  workScheduleOccurrences,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext, createServiceContext } from '@ensemus/database/service';
import type { Recurrence } from '@ensemus/domain/recurrence';
import { eq } from 'drizzle-orm';
import pg from 'pg';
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
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { urls } from '../helpers/stack';

const RULE: Recurrence = {
  frequency: 'weekly',
  every: 1,
  weekdays: [1],
  startsOn: '2026-01-05',
  at: '09:00',
  timeZone: 'Asia/Tashkent',
};
const MINUTE = 60_000;

describe('repeating work that starts an assistant', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentTestDatabase>;
  let a: AiTenant;
  let b: AiTenant;
  let version: SeededAgentVersion;
  let other: SeededAgentVersion;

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
    worker = openAppDatabase(urls.worker());
    agent = openAgentTestDatabase();
    a = await seedAiTenant(app.db);
    b = await seedAiTenant(app.db);
    version = await seedAgentVersion(app.db, a.owner, testAgentSpec());
    await publish(a.owner, version);
    await seedActiveProfile(app.db, agent.db, a.owner);
    await seedOrganizationBudget(app.db, a.owner, 1_000_000);
    other = await seedAgentVersion(app.db, b.owner, testAgentSpec());
    await publish(b.owner, other);
  });
  afterAll(async () => {
    await agent?.close();
    await worker?.close();
    await app?.close();
  });

  const save = (context: TenantContext, agentVersionId?: string) =>
    createWorkSchedule(app.db, context, {
      title: `Generated ${randomUUID()}`,
      classification: 'internal',
      completionCriteria: [],
      rule: RULE,
      ...(agentVersionId ? { agentVersionId } : {}),
    });
  const asSuperuser = async (tenant: AiTenant, statement: string, values: unknown[]) => {
    const client = new pg.Client({ connectionString: urls.superuser() });
    await client.connect();
    try {
      await inFixtureTenant(client, tenant.organizationId, () => client.query(statement, values));
    } finally {
      await client.end();
    }
  };
  const fire = (tenant: AiTenant, at: Date) =>
    fireDueWorkSchedules(worker.db, createServiceContext(tenant.organizationId), at);

  it('makes the work and starts the assistant on it, as the person who saved it', async () => {
    const schedule = await save(a.owner, version.versionId);
    expect(schedule.agentVersionId).toBe(version.versionId);
    await fire(a, new Date(schedule.nextDueAt.getTime() + MINUTE));

    const { schedule: after, occurrences } = await getWorkSchedule(app.db, a.owner, schedule.id);
    expect(after.status).toBe('active');
    expect(occurrences).toHaveLength(1);
    const [made] = occurrences;
    expect(made).toMatchObject({ outcome: 'created', runStopCode: null });
    const [run] = await withTenantTx(app.db, a.owner, (tx) =>
      tx.select().from(agentRuns).where(eq(agentRuns.id, made!.agentRunId!)),
    );
    expect(run).toMatchObject({
      workUnitId: made!.workUnitId,
      agentVersionId: version.versionId,
      initiatorMembershipId: a.owner.membershipId,
      status: 'queued',
    });
  });

  it('refuses at save time an assistant that is not published here, or a person who may not run one', async () => {
    // Another company's version is a reference to nothing here.
    await expect(save(a.owner, other.versionId)).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    const unpublished = await seedAgentVersion(app.db, a.owner, testAgentSpec());
    await expect(save(a.owner, unpublished.versionId)).rejects.toMatchObject({
      code: 'INVALID_STATE',
    });
    await expect(save(a.member, version.versionId)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('keeps the work, records why, and pauses when the assistant can no longer start', async () => {
    const withdrawn = await seedAgentVersion(app.db, a.owner, testAgentSpec());
    await publish(a.owner, withdrawn);
    const schedule = await save(a.owner, withdrawn.versionId);
    // Withdrawn after the schedule was saved, the way a publisher retires a version.
    await asSuperuser(
      a,
      'UPDATE ai.agent_publications SET active_until = now() WHERE version_id = $1',
      [withdrawn.versionId],
    );
    await fire(a, new Date(schedule.nextDueAt.getTime() + MINUTE));

    const { schedule: paused, occurrences } = await getWorkSchedule(app.db, a.owner, schedule.id);
    expect(paused).toMatchObject({ status: 'paused', stopCode: 'INVALID_STATE' });
    expect(occurrences).toHaveLength(1);
    expect(occurrences[0]).toMatchObject({
      outcome: 'created',
      agentRunId: null,
      runStopCode: 'INVALID_STATE',
    });
    expect(occurrences[0]!.workUnitId).toBeTruthy();
  });

  it('starts nothing for a schedule that is not the delegated person’s own', async () => {
    const schedule = await save(a.owner, version.versionId);
    const member = await createDelegatedContext(worker.db, a.organizationId, a.member.membershipId);
    await expect(
      withTenantTx(worker.db, member, (tx) =>
        startScheduledAgentRunInTx(tx, member, {
          scheduleId: schedule.id,
          workUnitId: randomUUID(),
        }),
      ),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('refuses a person, rather than the worker, starting one this way', async () => {
    const schedule = await save(a.owner, version.versionId);
    await expect(
      withTenantTx(app.db, a.owner, (tx) =>
        startScheduledAgentRunInTx(tx, a.owner, {
          scheduleId: schedule.id,
          workUnitId: randomUUID(),
        }),
      ),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('lets nobody name a run on an occurrence that is not the schedule’s own', async () => {
    const schedule = await save(a.owner);
    const service = createServiceContext(a.organizationId);
    await expect(
      withTenantTx(worker.db, service, (tx) =>
        tx.insert(workScheduleOccurrences).values({
          organizationId: a.organizationId,
          scheduleId: schedule.id,
          dueAt: new Date(),
          outcome: 'skipped',
          stopCode: 'GENERATED',
          agentRunId: randomUUID(),
        }),
      ),
    ).rejects.toThrow();
  });
});
