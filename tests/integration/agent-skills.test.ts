// ADR-042: which skills an assistant may name, checked against the database. Generated data only.
import { randomUUID } from 'node:crypto';
import {
  addTrustedSigner,
  publishSkillVersion,
  uploadSkillBundle,
  yankSkillVersion,
  type ObjectStore,
} from '@ensemus/application';
import {
  describeAgentSkills,
  listSkillsForAgents,
  readAgentSkillsInTx,
} from '@ensemus/application/ai-agent-skills';
import { agentSpecSha256, publishAgentVersion } from '@ensemus/application/ai-agents';
import { createPinnedSkillReader } from '@ensemus/application/ai-context-source';
import { openAppDatabase, withTenantTx } from '@ensemus/database';
import { createAgentContext, openAgentDatabase } from '@ensemus/database/agent';
import { SANDBOX_DEFAULT_CEILINGS } from '@ensemus/domain/sandbox';
import { readDeclarativeInstructions } from '@ensemus/skills/instructions';
import { buildTestBundle, generateTestKey } from '@ensemus/skills/testing';
import { createSkillVerificationActivities } from '@ensemus/workflows/skill-verification-activities';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  reportV2,
  signedReport,
  TEST_TRUST,
} from '../../packages/application/src/ai/evaluation-attestation.test-support';
import { testAgentSpec } from '../helpers/ai/fixtures';
import { makeTwoTenants, proveSecondFactor } from '../helpers/product';
import { seedPackage } from '../helpers/skills';
import { urls } from '../helpers/stack';

const enabled = { isEnabled: async () => true };
const WORDS = 'List decisions first, then owners and dates. Generated test words.';

describe('skills an assistant may follow', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let tenants: Awaited<ReturnType<typeof makeTwoTenants>>;
  const files = new Map<string, Buffer>();
  const store: ObjectStore = {
    async putSingleAttempt(key, body) {
      files.set(key, Buffer.from(body));
      return { transport: 'written' };
    },
    async get(key) {
      const body = files.get(key);
      if (!body) throw Error('MISSING');
      return body;
    },
    async exists(key) {
      return files.has(key);
    },
    async put() {
      throw Error('UNEXPECTED_TRANSITION');
    },
    async delete() {
      throw Error('UNEXPECTED_TRANSITION');
    },
  };

  beforeAll(async () => {
    app = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    tenants = await makeTwoTenants(app.db);
  });
  afterAll(async () => {
    await worker?.close();
    await app?.close();
  });

  const owner = () => tenants.a.owner.context;
  const admin = () => tenants.a.admin.context;
  const org = () => owner().organizationId;

  /** Uploaded by one admin, verified by the worker, published by another. */
  async function publishedSkill(options: { publish?: boolean } = {}) {
    const pkg = await seedPackage(app.db, owner());
    const key = generateTestKey();
    await addTrustedSigner(app.db, owner(), enabled, {
      displayName: `QA signer ${randomUUID().slice(0, 8)}`,
      publicKey: key.publicKey,
    });
    const { bytes } = buildTestBundle({
      name: pkg.name,
      key,
      instructions: WORDS,
    });
    const uploaded = await uploadSkillBundle(app.db, store, owner(), enabled, {
      packageId: pkg.id,
      bytes,
    });
    const verifier = createSkillVerificationActivities({
      database: worker.db,
      store,
      ceilings: SANDBOX_DEFAULT_CEILINGS,
      reviewKeys: new Map(),
    });
    await verifier.checkSkillBundle({ organizationId: org(), skillVersionId: uploaded.id });
    if (options.publish === false) return { id: uploaded.id, name: pkg.name, published: null };
    const published = await publishSkillVersion(app.db, admin(), enabled, {
      skillVersionId: uploaded.id,
      expectedVersion: 3,
    });
    return { id: uploaded.id, name: pkg.name, published };
  }

  const read = (ids: readonly string[], context = owner()) =>
    withTenantTx(app.db, context, (tx) =>
      readAgentSkillsInTx(tx, context.organizationId, ids, { lockTrust: true }),
    );

  it('finds a published declarative skill, and its bytes give the reviewed words', async () => {
    const skill = await publishedSkill();
    const [facts] = await read([skill.id]);
    expect(facts).toMatchObject({
      skillVersionId: skill.id,
      name: skill.name,
      semver: '1.0.0',
      maxClassification: 'internal',
    });
    expect(readDeclarativeInstructions(files.get(facts!.bundleObjectKey)!, facts!)).toBe(WORDS);
    expect(
      (await listSkillsForAgents(app.db, owner())).map((choice) => choice.skillVersionId),
    ).toContain(skill.id);
  });

  it('refuses a version that is not published yet, and one that does not exist', async () => {
    const waiting = await publishedSkill({ publish: false });
    await expect(read([waiting.id])).rejects.toMatchObject({ code: 'SKILL_VERSION_NOT_USABLE' });
    await expect(read([randomUUID()])).rejects.toMatchObject({ code: 'SKILL_VERSION_NOT_USABLE' });
    expect(
      (await listSkillsForAgents(app.db, owner())).some((c) => c.skillVersionId === waiting.id),
    ).toBe(false);
  });

  it('refuses the whole list once one skill in it is withdrawn', async () => {
    const kept = await publishedSkill();
    const withdrawn = await publishedSkill();
    expect(await read([kept.id, withdrawn.id])).toHaveLength(2);
    await yankSkillVersion(app.db, admin(), {
      skillVersionId: withdrawn.id,
      expectedVersion: withdrawn.published!.version,
      code: 'SECURITY_ISSUE',
    });
    await expect(read([kept.id, withdrawn.id])).rejects.toMatchObject({
      code: 'SKILL_VERSION_NOT_USABLE',
    });
    expect(
      (await listSkillsForAgents(app.db, owner())).some((c) => c.skillVersionId === withdrawn.id),
    ).toBe(false);
  });

  it('never finds another organization’s skill', async () => {
    const skill = await publishedSkill();
    const other = tenants.b.owner.context;
    await expect(read([skill.id], other)).rejects.toMatchObject({
      code: 'SKILL_VERSION_NOT_USABLE',
    });
    expect(
      (await listSkillsForAgents(app.db, other)).some((c) => c.skillVersionId === skill.id),
    ).toBe(false);
  });

  it('gives the checks before publishing the same words, with exactly which version they were', async () => {
    const skill = await publishedSkill();
    const agent = openAgentDatabase(urls.agent());
    try {
      const [facts] = await read([skill.id]);
      const reader = createPinnedSkillReader({
        database: agent.db,
        readObject: async (key) => files.get(key)!,
        readSkillInstructions: readDeclarativeInstructions,
      });
      // As a check asks: the agent login, acting for who asked, with no run of its own.
      const contextFor = (context: typeof tenants.a.owner.context) =>
        createAgentContext(agent.db, {
          organizationId: context.organizationId,
          initiatorMembershipId: context.membershipId,
          agentRunId: randomUUID(),
        });
      const mine = await contextFor(owner());
      expect(await reader(mine, [skill.id])).toEqual([
        {
          skillVersionId: skill.id,
          name: skill.name,
          semver: '1.0.0',
          digest: facts!.digest,
          instructions: WORDS,
          maxClassification: 'internal',
        },
      ]);
      await expect(
        reader(await contextFor(tenants.b.owner.context), [skill.id]),
      ).rejects.toMatchObject({ code: 'SKILL_VERSION_NOT_USABLE' });
      // Bytes that are not the ones that were signed are no skill at all.
      const key = facts!.bundleObjectKey;
      const good = files.get(key)!;
      files.set(key, Buffer.concat([good, Buffer.from('x')]));
      await expect(reader(mine, [skill.id])).rejects.toMatchObject({
        code: 'SKILL_VERSION_NOT_USABLE',
      });
      files.set(key, good);
    } finally {
      await agent.close();
    }
  });

  it('publishes an assistant that follows a skill only on checks made with that exact version', async () => {
    await proveSecondFactor(tenants.a.owner);
    const skill = await publishedSkill();
    const [facts] = await read([skill.id]);
    const spec = testAgentSpec({ id: `skilled-${randomUUID().slice(0, 8)}`, skills: [skill.id] });
    const publish = (skills?: { version_id: string; digest: string }[]) =>
      publishAgentVersion(app.db, owner(), {
        spec,
        evaluationReport: signedReport(
          reportV2(agentSpecSha256(spec), 'default', skills ? { skills } : {}),
        ),
        policyVersion: 'default',
        evaluationTrust: TEST_TRUST,
      });
    const refusal = { code: 'AGENT_EVALUATION_REQUIRED' };
    await expect(publish()).rejects.toMatchObject(refusal);
    await expect(
      publish([{ version_id: randomUUID(), digest: facts!.digest }]),
    ).rejects.toMatchObject(refusal);
    await expect(publish([{ version_id: skill.id, digest: 'f'.repeat(64) }])).rejects.toMatchObject(
      refusal,
    );
    expect(await publish([{ version_id: skill.id, digest: facts!.digest }])).toMatchObject({
      version_number: 1,
    });
  });

  it('names the skills of a draft for a person, and says when one cannot be used', async () => {
    const skill = await publishedSkill();
    const gone = randomUUID();
    const named = await describeAgentSkills(app.db, owner(), [skill.id, gone]);
    expect(named).toMatchObject([
      { skillVersionId: skill.id, semver: '1.0.0', usable: true },
      { skillVersionId: gone, displayName: null, usable: false },
    ]);
    expect(named[0]?.displayName).toBeTruthy();
    expect(await describeAgentSkills(app.db, tenants.b.owner.context, [skill.id])).toMatchObject([
      { displayName: null, usable: false },
    ]);
  });

  it('refuses more than five, or the same one twice', async () => {
    const skill = await publishedSkill();
    await expect(read([skill.id, skill.id.toUpperCase()])).rejects.toMatchObject({
      code: 'SKILL_VERSION_NOT_USABLE',
    });
    await expect(read(Array.from({ length: 6 }, () => randomUUID()))).rejects.toMatchObject({
      code: 'SKILL_VERSION_NOT_USABLE',
    });
  });
});
