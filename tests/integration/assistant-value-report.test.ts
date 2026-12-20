// The assistant value report, as the real roles. Generated data only. Written for CI's database run; it has
// not been run here.
import { AppError, createWorkUnit } from '@ensemus/application';
import { startAgentRun } from '@ensemus/application/ai-run-control';
import { getAssistantValueReport } from '@ensemus/application/ai-value-report';
import {
  agentPublications,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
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

const thisMonth = () => new Date().toISOString().slice(0, 7);

describe('what assistants did', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAgentTestDatabase>;
  let a: AiTenant;
  let b: AiTenant;
  let version: SeededAgentVersion;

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
  });
  afterAll(async () => {
    await agent?.close();
    await app?.close();
  });

  it('counts a run this month for its assistant, and nothing for another company', async () => {
    const work = await createWorkUnit(app.db, a.owner, {
      title: 'Generated report work',
      objective: 'Generated.',
      classification: 'internal',
    });
    await startAgentRun(app.db, a.owner, {
      work_unit_id: work.id,
      agent_version_id: version.versionId,
    });
    const rows = await getAssistantValueReport(app.db, a.owner, thisMonth());
    const mine = rows.find((row) => row.definitionId === version.definitionId);
    expect(mine).toMatchObject({ runs: 1, stillGoing: 1, finished: 0 });
    expect(await getAssistantValueReport(app.db, b.owner, thisMonth())).toEqual([]);
  });

  it('refuses someone who does not manage assistants, and a month that is not one', async () => {
    await expect(getAssistantValueReport(app.db, a.member, thisMonth())).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'FORBIDDEN',
    );
    await expect(getAssistantValueReport(app.db, a.owner, '2026-13')).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'INVALID_INPUT',
    );
  });
});
