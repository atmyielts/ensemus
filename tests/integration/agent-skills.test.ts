// ADR-042: which skills an assistant may name, checked against the database. Generated data only.
import { randomUUID } from 'node:crypto';
import {
  addTrustedSigner,
  publishSkillVersion,
  uploadSkillBundle,
  yankSkillVersion,
  type ObjectStore,
} from '@ensemus/application';
import { listSkillsForAgents, readAgentSkillsInTx } from '@ensemus/application/ai-agent-skills';
import { openAppDatabase, withTenantTx } from '@ensemus/database';
import { SANDBOX_DEFAULT_CEILINGS } from '@ensemus/domain/sandbox';
import { readDeclarativeInstructions } from '@ensemus/skills/instructions';
import { buildTestBundle, generateTestKey } from '@ensemus/skills/testing';
import { createSkillVerificationActivities } from '@ensemus/workflows/skill-verification-activities';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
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
