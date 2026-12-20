// An assistant's track record, as the real roles. Generated data only. Written for CI's database run; it has
// not been run here.
import { AppError, createWorkUnit } from '@ensemus/application';
import { startAgentRun } from '@ensemus/application/ai-run-control';
import { getAssistantTrackRecord } from '@ensemus/application/ai-track-record';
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

describe('an assistant track record', () => {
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

  it('counts a run for its version, keeps it new, and shows another company nothing', async () => {
    const work = await createWorkUnit(app.db, a.owner, {
      title: 'Generated record work',
      objective: 'Generated.',
      classification: 'internal',
    });
    await startAgentRun(app.db, a.owner, {
      work_unit_id: work.id,
      agent_version_id: version.versionId,
    });
    const record = await getAssistantTrackRecord(app.db, a.owner, version.definitionId);
    const mine = record.versions.find((row) => row.versionId === version.versionId);
    expect(mine).toMatchObject({ runs: 1, stillGoing: 1, stage: 'new' });
    await expect(getAssistantTrackRecord(app.db, b.owner, version.definitionId)).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND',
    );
  });

  it('refuses someone who does not manage assistants, and an ID that is not one', async () => {
    await expect(getAssistantTrackRecord(app.db, a.member, version.definitionId)).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'FORBIDDEN',
    );
    await expect(getAssistantTrackRecord(app.db, a.owner, 'not-an-id')).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND',
    );
  });
});
