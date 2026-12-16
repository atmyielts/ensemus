// COMM-05 out, QA-024, SEC-016, ADR-030 D6, D7 and D10. Real PostgreSQL and real roles, with an object store in
// memory. Every archive here is opened with its private key and searched: what matters is what is in the parts,
// which nothing but the holder of that key could otherwise see.
//
// Needs migrations 0300 and 0301 in the journal, which the final merge stitches. Until then this cannot pass, and
// it has never run. Generated values only: `@example.invalid`, generated keys, and canaries made up here.
import { createHash, generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join as joinPath } from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { Context } from '@temporalio/activity';
import {
  acceptInvitation,
  addTrustedSigner,
  addArtifact,
  addTeamMember,
  approveMeetingProvider,
  applyBusinessRecordPage,
  beginExport,
  cancelSandboxRun,
  SOURCE_PORTABILITY_SECTIONS,
  createClient,
  createInvitation,
  createMeeting,
  createPublisher,
  createProject,
  createTeam,
  createWorkUnit,
  deleteArtifact,
  exportNextBatch,
  ExportStoreUnavailable,
  failExport,
  finishExport,
  getOrganizationExport,
  getMeetingSettings,
  getPublisher,
  getWorkUnit,
  inspectOrganizationArchive,
  listOrganizationExports,
  listImportedDefinitions,
  listResidencyRequirements,
  listMeetings,
  listMeetingProviderApprovals,
  openExportArchive,
  proposeRecordUpdate,
  purgeAbandonedSkillUpload,
  purgeExpiredExports,
  recordMeetingConsent,
  requestMeetingNotesImport,
  requestOrganizationExport,
  requestOrganizationImport,
  requestSandboxRun,
  runOrganizationImport,
  setResidencyRequirement,
  requestWorkReview,
  revokeMeetingProvider,
  transitionWorkUnit,
  updateMeetingSettings,
  uploadSkillBundle,
  type ExportDeps,
  type ExportStep,
  type ObjectStore,
  type PortabilitySection,
} from '@ensemus/application';
import { createSandboxWorkerControl } from '@ensemus/application/sandbox-worker-control';
import {
  exportManifestSchema,
  validatePortableRecord,
  type ExportManifest,
} from '@ensemus/contracts/portability-records';
import {
  connections,
  businessRecords,
  createOrganization,
  domainEvents,
  externalResourceAcl,
  externalResources,
  interactiveSessionOf,
  notifications,
  openAppDatabase,
  organizationExportParts,
  organizationExports,
  sandboxRuns,
  sealedSecrets,
  skillBundleUploads,
  skillVersions,
  webhookEndpoints,
  withTenantTx,
  workArtifacts,
  workAssignments,
  workDependencies,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { canonicalJson } from '@ensemus/domain/approval';
import { storeSecret } from '@ensemus/secrets/seal';
import {
  artifactPartPath,
  BUSINESS_RECORD_PORTABILITY_INVENTORY,
  BUSINESS_RECORD_PORTABILITY_VERSION,
  EXPORT_MANIFEST_PATH,
  EXPORT_OBJECT_PREFIX,
  FEDERATION_PORTABILITY_INVENTORY,
  FEDERATION_PORTABILITY_VERSION,
  MARKETPLACE_PUBLISHER_PORTABILITY_INVENTORY,
  MARKETPLACE_PUBLISHER_PORTABILITY_VERSION,
  MEETING_CONFIGURATION_PORTABILITY_INVENTORY,
  MEETING_CONFIGURATION_PORTABILITY_VERSION,
  MEETING_HISTORY_PORTABILITY_INVENTORY,
  MEETING_HISTORY_PORTABILITY_VERSION,
  SANDBOX_HISTORY_PORTABILITY_INVENTORY,
  SANDBOX_HISTORY_PORTABILITY_VERSION,
  SKILL_BUNDLE_PORTABILITY_INVENTORY,
  SKILL_BUNDLE_PORTABILITY_VERSION,
  SKILL_METADATA_PORTABILITY_INVENTORY,
  SKILL_METADATA_PORTABILITY_VERSION,
  RESIDENCY_PORTABILITY_INVENTORY,
  RESIDENCY_PORTABILITY_VERSION,
  SKILL_UPLOAD_CLEANUP_PORTABILITY_INVENTORY,
  SKILL_UPLOAD_CLEANUP_PORTABILITY_VERSION,
  isArchivePath,
  skillBundlePartPath,
  type ExportSection,
} from '@ensemus/domain/portability';
import { SANDBOX_DEFAULT_CEILINGS } from '@ensemus/domain/sandbox';
import { skillBundleObjectKey } from '@ensemus/domain/skill';
import {
  exportTargetRef,
  ORGANIZATION_EXPORT_READY,
  ORGANIZATION_EXPORT_REQUESTED,
} from '@ensemus/domain/sovereign-events';
import { createScriptedRunner } from '@ensemus/sandbox/testing';
import { buildTestBundle, generateTestKey } from '@ensemus/skills/testing';
import { open } from '@ensemus/sovereign/sealed';
import { readTarEntries } from '@ensemus/sovereign/tar';
import { createPortabilityActivities } from '@ensemus/workflows/portability-activities';
import { createSandboxRunActivities } from '@ensemus/workflows/sandbox-run-activities';
import { createSkillVerificationActivities } from '@ensemus/workflows/skill-verification-activities';
import { and, eq, sql } from 'drizzle-orm';
import {
  seedExportRow,
  sha256Hex,
  testRecipient,
  nativeSovereignContext,
} from '../helpers/sovereign';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import {
  recordConsent,
  seedMeeting,
  seedMeetingSuggestions,
  TEST_NOTICE,
  TEST_TERMS,
} from '../helpers/expansion';
import {
  clearDeploymentProfile,
  enableFederation,
  seedGrant,
  setDeploymentProfile,
} from '../helpers/federation';
import { seedConnection, seedExternalAction } from '../helpers/integrations';
import { proveSecondFactor } from '../helpers/product';
import { seedPackage, seedSigner } from '../helpers/skills';
import { secret, urls } from '../helpers/stack';
import { archiveReader, buildTar, sealManifest, sealPart } from './fixtures/archive-builder';
import { openArchive } from '../../workers/workflow/src/tools/open-archive';
import { openTieredAppDatabase } from '../helpers/tiered-database';

/** A store in memory, which remembers what was asked of it and can be told to fail. */
class MemoryStore implements ObjectStore {
  readonly objects = new Map<string, Buffer>();
  readonly puts: string[] = [];
  readonly gets: string[] = [];
  failNextPut = false;
  async put(key: string, body: Buffer) {
    if (this.failNextPut) {
      this.failNextPut = false;
      throw new Error('store text that must not travel');
    }
    this.puts.push(key);
    this.objects.set(key, body);
  }
  async putSingleAttempt(key: string, body: Buffer) {
    await this.put(key, body);
    return { transport: 'written' } as const;
  }
  async get(key: string, maxBytes?: number) {
    this.gets.push(key);
    const body = this.objects.get(key);
    if (!body) throw new Error('missing');
    if (maxBytes !== undefined && body.length > maxBytes) throw new Error('OBJECT_TOO_LARGE');
    return body;
  }
  async delete(key: string) {
    this.objects.delete(key);
  }
  async exists(key: string) {
    return this.objects.has(key);
  }
  // Test-only memory forms of the admitted single-DELETE and positive-absence capabilities the
  // runtime store provides (0508), so deleting a file takes its bytes on the production path.
  async deleteForPurge(key: string): Promise<{ transport: 'deleted'; capabilityVerified: true }> {
    this.objects.delete(key);
    return { transport: 'deleted', capabilityVerified: true };
  }
  async isPhysicallyAbsent(key: string) {
    return !this.objects.has(key);
  }
  async *listPages(prefix: string) {
    yield [...this.objects.keys()].filter((key) => key.startsWith(prefix));
  }
  exportKeys() {
    return [...this.objects.keys()].filter((key) => key.startsWith(EXPORT_OBJECT_PREFIX));
  }
}

const NOW = () => new Date();
const deps: ExportDeps = {
  sections: SOURCE_PORTABILITY_SECTIONS,
  sourceRelease: 'test-release',
  retentionHours: 24,
};

type Opened = { manifest: ExportManifest; parts: Map<string, Buffer>; text: string; bytes: Buffer };

describe('organization export', () => {
  let app: ReturnType<typeof openAppDatabase>;
  let serviceDatabase: ReturnType<typeof openAppDatabase>;
  let auth: pg.Client;
  let su: pg.Client;
  const db = () => app.db;
  const workerDb = () => serviceDatabase.db;
  const recipient = testRecipient();

  async function makeUser(label: string) {
    const id = randomUUID();
    // Its own random part, not the account ID: a person's email is in an archive by schema, and the
    // account behind them must not be, so an email built from the ID would carry it there.
    const email = `${label}-${randomUUID()}@example.invalid`;
    await auth.query('insert into identity.users (id, name, email) values ($1, $2, $3)', [
      id,
      label,
      email,
    ]);
    return { id, email };
  }

  /** Two tenants get the same organization name, on purpose. */
  async function newOrg(): Promise<TenantContext> {
    const user = await makeUser('owner');
    const { organizationId } = await createOrganization(db(), {
      userId: user.id,
      name: 'Same Name Ltd',
      commercialMode: 'sovereign',
    });
    return nativeSovereignContext(db(), user.id, organizationId);
  }

  async function join(context: TenantContext, label: string, role: 'admin' | 'member') {
    const user = await makeUser(label);
    const { token } = await createInvitation(db(), context, { email: user.email, role });
    await auth.query('update identity.users set email_verified=true where id=$1', [user.id]);
    await acceptInvitation(db(), {
      token,
      userId: user.id,
      email: user.email,
      emailVerified: true,
    });
    return nativeSovereignContext(db(), user.id, context.organizationId);
  }

  const worker = (context: TenantContext) => createServiceContext(context.organizationId);

  const request = async (context: TenantContext) =>
    (
      await requestOrganizationExport(db(), context, {
        recipientPublicKey: recipient.publicKeyBase64,
        sourceRelease: 'test-release',
      })
    ).id;

  /** What the workflow does, without the workflow. */
  async function drive(
    context: TenantContext,
    store: ObjectStore,
    exportId: string,
    using: ExportDeps = deps,
    untilBatchesDone?: () => Promise<void>,
  ): Promise<ExportStep> {
    const service = worker(context);
    let step = await beginExport(workerDb(), service, { exportId }, using);
    while (step.state === 'continue') {
      step = await exportNextBatch(workerDb(), store, service, { exportId }, using);
    }
    if (step.state === 'failed') return step;
    await untilBatchesDone?.();
    step = await finishExport(workerDb(), store, service, { exportId }, using);
    while (step.state === 'continue') {
      step = await finishExport(workerDb(), store, service, { exportId }, using);
    }
    return step;
  }

  /** Downloads it as an owner would, and opens every part as the holder of the private key would. */
  async function downloadAndOpen(
    context: TenantContext,
    store: ObjectStore,
    exportId: string,
  ): Promise<Opened> {
    const archive = await openExportArchive(db(), store, context, exportId);
    const chunks: Buffer[] = [];
    for await (const chunk of archive.chunks) chunks.push(chunk);
    const tar = Buffer.concat(chunks);
    expect(tar.length).toBe(archive.totalBytes);
    expect(archive.fileName).not.toContain('Same Name');

    const read = async (offset: number, length: number) => tar.subarray(offset, offset + length);
    const entries: { path: string; body: Buffer }[] = [];
    for await (const entry of readTarEntries(read, tar.length)) {
      expect(isArchivePath(entry.path)).toBe(true);
      entries.push({ path: entry.path, body: await read(entry.offset, entry.size) });
    }
    expect(entries[0]?.path).toBe(EXPORT_MANIFEST_PATH);
    const manifest = exportManifestSchema.parse(
      JSON.parse(open(entries[0]!.body, recipient.privateKey).toString('utf8')),
    );

    // Each part the manifest lists is there, with the hashes it gives, and nothing else is.
    const listed = new Map(manifest.parts.map((part) => [part.path, part]));
    expect(
      entries
        .slice(1)
        .map((entry) => entry.path)
        .sort(),
    ).toEqual([...listed.keys()].sort());
    const parts = new Map<string, Buffer>();
    for (const { path, body } of entries.slice(1)) {
      const part = listed.get(path)!;
      expect(body.length).toBe(part.sealed_bytes);
      expect(sha256Hex(body)).toBe(part.sealed_sha256);
      const plain = open(body, recipient.privateKey);
      expect(sha256Hex(plain)).toBe(part.plaintext_sha256);
      parts.set(path, plain);
    }
    const text = [...parts.values()].map((part) => part.toString('latin1')).join('\n');
    return { manifest, parts, text: `${text}\n${tar.toString('latin1')}`, bytes: tar };
  }

  it('exports and imports ordinary records with the federation exclusions explicitly pinned', async () => {
    const source = await newOrg();
    const peer = await newOrg();
    const target = await newOrg();
    const store = new MemoryStore();
    await setDeploymentProfile({ crossOrgEnabled: true });
    try {
      await enableFederation(db(), source);
      await enableFederation(db(), peer);
      const grant = await seedGrant(db(), source, peer);
      const title = 'Generated work retained after a federation archive';
      const work = await createWorkUnit(db(), source, {
        title,
        objective: 'Verify that a workspace keeps its own work across deployments.',
        classification: 'internal',
      });

      const exportId = await request(source);
      expect(await drive(source, store, exportId)).toMatchObject({ state: 'finished' });
      const opened = await downloadAndOpen(source, store, exportId);
      expect(opened.manifest).toMatchObject({
        schema_version: 2,
        inventory_version: FEDERATION_PORTABILITY_VERSION,
        inventory: FEDERATION_PORTABILITY_INVENTORY,
      });
      expect(recordsOf(opened, 'work_unit')).toContainEqual(
        expect.objectContaining({ id: work.id, title }),
      );
      expect(opened.text).not.toContain(grant.id);
      expect(opened.text).not.toContain(grant.termsHash);
      expect(opened.text).not.toContain(peer.organizationId);

      const targetStore = new MemoryStore();
      const bound = await requestOrganizationImport(db(), target);
      const result = await runOrganizationImport(
        workerDb(),
        worker(target),
        {
          importId: bound.id,
          archive: archiveReader(opened.bytes),
          recipientPrivateKeyPem: recipient.privateKeyPem,
        },
        { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
      );
      expect(result.status).toMatch(/^completed(?:_with_warnings)?$/);
      expect(result.appliedCounts.work_unit).toBe(1);
      expect(await getWorkUnit(db(), target, work.id)).toMatchObject({ title });
      expect(
        (
          await su.query('select 1 from federation.org_settings where organization_id=$1', [
            target.organizationId,
          ])
        ).rowCount,
      ).toBe(0);

      // Federation writer epochs remain active after the module's own rows leave the archive.
      await seedSigner(db(), source);
      await expect(openExportArchive(db(), store, source, exportId)).rejects.toMatchObject({
        code: 'EXPORT_SUPERSEDED',
      });
      const next = await request(source);
      expect(await drive(source, store, next)).toMatchObject({ state: 'finished' });
      expect((await downloadAndOpen(source, store, next)).manifest).toMatchObject({
        inventory_version: SKILL_METADATA_PORTABILITY_VERSION,
      });
    } finally {
      await clearDeploymentProfile();
    }
  });

  it('carries catalog metadata as review records and leaves live package and key authority behind', async () => {
    const source = await newOrg(),
      target = await newOrg(),
      unrelated = await newOrg();
    const pkg = await seedPackage(db(), source);
    const { signer, id: signerId } = await seedSigner(db(), source);
    const privateCatalog = await seedPackage(db(), unrelated);
    const store = new MemoryStore();
    const exportId = await request(source);
    expect(await drive(source, store, exportId)).toMatchObject({ state: 'finished' });
    const opened = await downloadAndOpen(source, store, exportId);
    expect(opened.manifest).toMatchObject({
      inventory_version: SKILL_METADATA_PORTABILITY_VERSION,
      inventory: SKILL_METADATA_PORTABILITY_INVENTORY,
    });
    expect(recordsOf(opened, 'skill_package_metadata')).toMatchObject([
      { id: pkg.id, name: pkg.name, state: 'active' },
    ]);
    expect(recordsOf(opened, 'skill_signer_metadata')).toMatchObject([
      { id: signerId, key_id: signer.keyId, public_key_hex: signer.publicKey.toString('hex') },
    ]);
    expect(opened.text).not.toContain(privateCatalog.name);
    expect(opened.text).not.toContain('PRIVATE KEY');

    const targetStore = new MemoryStore();
    const bound = await requestOrganizationImport(db(), target);
    const result = await runOrganizationImport(
      workerDb(),
      worker(target),
      {
        importId: bound.id,
        archive: archiveReader(opened.bytes),
        recipientPrivateKeyPem: recipient.privateKeyPem,
      },
      { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
    );
    expect(result.status).toBe('completed_with_warnings');
    expect(result.appliedCounts).toMatchObject({
      skill_package_metadata: 1,
      skill_signer_metadata: 1,
    });
    const quarantine = await su.query(
      "select record_kind from sovereign.imported_definitions where organization_id=$1 and section='skills' order by record_kind",
      [target.organizationId],
    );
    expect(quarantine.rows.map(({ record_kind }) => record_kind)).toEqual([
      'skill_package_metadata',
      'skill_signer_metadata',
    ]);
    const live = await su.query(
      'select (select count(*)::int from skills.packages where organization_id=$1) as packages, ' +
        '(select count(*)::int from skills.trusted_signers where organization_id=$1) as trust',
      [target.organizationId],
    );
    expect(live.rows[0]).toEqual({ packages: 0, trust: 0 });

    await seedPackage(db(), source, { contentClassification: 'restricted' });
    const refused = await request(source);
    expect(await beginExport(workerDb(), worker(source), { exportId: refused }, deps)).toEqual({
      state: 'failed',
      code: 'RECORD_REFUSED',
    });
  });

  it('carries purged meeting receipts only to the importing owner', async () => {
    const source = await newOrg();
    if (source.actorType !== 'user') throw new Error('Expected a source owner');
    const target = await newOrg();
    const room = await seedMeetingSuggestions(db(), source);
    const withdraw = (meeting: Awaited<ReturnType<typeof seedMeeting>>) =>
      recordMeetingConsent(db(), source, {
        meetingId: meeting.id,
        participantId: meeting.organizerParticipantId,
        decision: 'withdrawn',
        noticeRef: TEST_NOTICE,
      });
    await withdraw(room);

    const credential = 'generated-provider-credential';
    const sealed = await storeSecret(db(), source, {
      publicKeyPem: secret('sealing_public_key.pem'),
      purpose: 'connector_credential',
      plaintext: credential,
    });
    const connectionId = await seedConnection(db(), source, {
      connectorType: 'meeting_notes_http',
      credentialSecretId: sealed.secretRef,
    });
    const resourceId = randomUUID();
    const externalId = `private-provider-reference/${resourceId}`;
    await withTenantTx(db(), source, async (tx) => {
      await tx.insert(externalResources).values({
        organizationId: source.organizationId,
        id: resourceId,
        connectionId,
        externalId,
        stream: 'meetings.notes',
        resourceType: 'meetings.notes',
        classification: 'confidential',
        aclState: 'mapped',
      });
      await tx.insert(externalResourceAcl).values({
        organizationId: source.organizationId,
        resourceId,
        principalKind: 'user',
        principalExternalId: 'generated-user',
        access: 'read',
        membershipId: source.membershipId,
      });
    });
    const connectorRoom = await seedMeeting(db(), source, {
      sourceKind: 'connector',
      connectionId,
      sourceResourceId: resourceId,
    });
    await recordConsent(db(), source, {
      meetingId: connectorRoom.id,
      participantId: connectorRoom.organizerParticipantId,
    });
    const provider = await approveMeetingProvider(db(), source, {
      kind: 'source',
      connectionId,
      maxClassification: 'confidential',
      termsRef: TEST_TERMS,
      expiresAt: new Date(Date.now() + 3_600_000),
    });
    const pending = await requestMeetingNotesImport(db(), source, {
      meetingId: connectorRoom.id,
      providerApprovalId: provider.id,
    });
    await withdraw(connectorRoom);

    const store = new MemoryStore();
    const exportId = await request(source);
    expect(await drive(source, store, exportId)).toMatchObject({ state: 'finished' });
    const opened = await downloadAndOpen(source, store, exportId);
    expect(opened.manifest).toMatchObject({
      inventory_version: MEETING_HISTORY_PORTABILITY_VERSION,
      inventory: MEETING_HISTORY_PORTABILITY_INVENTORY,
    });
    const receipts = recordsOf(opened, 'meeting_purge_history');
    expect(receipts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: room.id, purged_at: expect.any(String) }),
        expect.objectContaining({ id: connectorRoom.id, purged_at: expect.any(String) }),
      ]),
    );
    expect(recordsOf(opened, 'meeting_consent_history')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ meeting_id: room.id, decision: 'granted', position: '1' }),
        expect.objectContaining({ meeting_id: room.id, decision: 'withdrawn', position: '2' }),
      ]),
    );
    expect(recordsOf(opened, 'meeting_import_history')).toMatchObject([
      { id: pending.id, meeting_id: connectorRoom.id, status: 'refused' },
    ]);
    for (const value of [
      'Generated notes only.',
      room.summaryText,
      'Send the plan',
      externalId,
      credential,
    ]) {
      expect(opened.text).not.toContain(value);
    }
    expect(() =>
      validatePortableRecord('policy', receipts[0], MEETING_CONFIGURATION_PORTABILITY_VERSION),
    ).toThrow('RECORD_REFUSED');

    const bound = await requestOrganizationImport(db(), target);
    const targetStore = new MemoryStore();
    const result = await runOrganizationImport(
      workerDb(),
      worker(target),
      {
        importId: bound.id,
        archive: archiveReader(opened.bytes),
        recipientPrivateKeyPem: recipient.privateKeyPem,
      },
      { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
    );
    expect(result.status).toBe('completed_with_warnings');
    expect(result.appliedCounts).toMatchObject({
      meeting_purge_history: 2,
      meeting_participant_history: 2,
      meeting_consent_history: 4,
      meeting_note_purge_history: 1,
      meeting_summary_purge_history: 1,
      meeting_proposal_history: 3,
      meeting_derivation_history: 2,
      meeting_import_history: 1,
    });
    const expectedReceipt = expect.objectContaining({ section: 'policy', record: receipts[0] });
    expect(await listImportedDefinitions(db(), target)).toContainEqual(expectedReceipt);
    const reviewingAdmin = await join(target, 'review-admin', 'admin');
    expect(await listImportedDefinitions(db(), reviewingAdmin)).not.toContainEqual(expectedReceipt);
    expect((await listMeetings(db(), target, {})).items).toEqual([]);
  });

  it('carries readable business record references and preserves proposed-action links as review', async () => {
    const source = await newOrg();
    const target = await newOrg();
    const approver = await join(source, 'business-reviewer', 'admin');
    const connector = openAppDatabase(urls.connector());
    const stream = 'crm.accounts';
    const externalId = `generated-source-${randomUUID()}`;
    const fields = { name: `private cached account ${randomUUID()}`, status: 'open' };
    const digest = sha256Hex(Buffer.from(canonicalJson(fields)));
    const connectionId = await seedConnection(db(), source, {
      connectorType: 'crm_http',
      config: { streams: [stream], scopes: ['crm_http.read', 'crm_http.write'] },
      grantedScopes: ['crm_http.read', 'crm_http.write'],
    });
    const store = new MemoryStore();
    try {
      const service = createServiceContext(source.organizationId);
      await applyBusinessRecordPage(connector.db, service, {
        connectionId,
        connectorType: 'crm_http',
        stream,
        records: [
          {
            externalId,
            externalVersion: 'source-v1',
            displayName: fields.name,
            fields,
            fieldsSha256: digest,
            classification: 'internal',
          },
        ],
        deletedExternalIds: [],
      });
      const resourceId = randomUUID();
      await withTenantTx(connector.db, service, async (tx) => {
        await tx.insert(externalResources).values({
          organizationId: source.organizationId,
          id: resourceId,
          connectionId,
          stream,
          resourceType: stream,
          externalId,
          externalVersion: 'source-v1',
          contentSha256: digest,
          classification: 'internal',
          aclState: 'mapped',
        });
        await tx.insert(externalResourceAcl).values({
          organizationId: source.organizationId,
          resourceId,
          membershipId: approver.membershipId,
          principalKind: 'user',
          principalExternalId: 'source-reviewer',
          access: 'read',
        });
      });
      const refused = await request(source);
      expect(await drive(source, store, refused)).toEqual({
        state: 'failed',
        code: 'RECORD_REFUSED',
      });
      expect(store.exportKeys()).toEqual([]);

      await withTenantTx(connector.db, service, (tx) =>
        tx.insert(externalResourceAcl).values({
          organizationId: source.organizationId,
          resourceId,
          membershipId: source.membershipId,
          principalKind: 'user',
          principalExternalId: 'source-owner',
          access: 'read',
        }),
      );
      const [record] = await withTenantTx(db(), source, (tx) =>
        tx
          .select({ id: businessRecords.id })
          .from(businessRecords)
          .where(eq(businessRecords.connectionId, connectionId)),
      );
      expect(record).toBeDefined();
      const work = await createWorkUnit(db(), source, {
        title: 'Review generated business change',
        classification: 'internal',
      });
      const proposal = await proposeRecordUpdate(db(), source, {
        recordId: record!.id,
        workUnitId: work.id,
        expectedVersion: 'source-v1',
        changes: { status: 'qualified' },
        approverMembershipId: approver.membershipId,
      });
      const exportId = await request(source);
      expect(await drive(source, store, exportId)).toMatchObject({ state: 'finished' });
      const opened = await downloadAndOpen(source, store, exportId);
      expect(opened.manifest).toMatchObject({
        inventory_version: BUSINESS_RECORD_PORTABILITY_VERSION,
        inventory: BUSINESS_RECORD_PORTABILITY_INVENTORY,
      });
      const records = recordsOf(opened, 'business_record_reference');
      expect(records).toMatchObject([
        { id: record!.id, connection_id: connectionId, resource_id: resourceId, stream },
      ]);
      expect(recordsOf(opened, 'business_record_action_reference')).toMatchObject([
        { id: proposal.externalActionId, business_record_id: record!.id },
      ]);
      expect(opened.text).not.toContain(fields.name);
      expect(opened.text).not.toContain(digest);
      expect(() =>
        validatePortableRecord('connections', records[0], MEETING_HISTORY_PORTABILITY_VERSION),
      ).toThrow('RECORD_REFUSED');

      const targetStore = new MemoryStore();
      const bound = await requestOrganizationImport(db(), target);
      const imported = await runOrganizationImport(
        workerDb(),
        worker(target),
        {
          importId: bound.id,
          archive: archiveReader(opened.bytes),
          recipientPrivateKeyPem: recipient.privateKeyPem,
        },
        { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
      );
      expect(imported.appliedCounts).toMatchObject({
        business_record_reference: 1,
        business_record_action_reference: 1,
      });
      const receipt = expect.objectContaining({ section: 'connections', record: records[0] });
      expect(await listImportedDefinitions(db(), target)).toContainEqual(receipt);
      const targetAdmin = await join(target, 'business-import-reviewer', 'admin');
      expect(await listImportedDefinitions(db(), targetAdmin)).not.toContainEqual(receipt);
      expect(
        (
          await su.query('select id from integrations.business_records where organization_id=$1', [
            target.organizationId,
          ])
        ).rows,
      ).toEqual([]);

      await withTenantTx(connector.db, service, (tx) =>
        tx
          .delete(externalResourceAcl)
          .where(
            and(
              eq(externalResourceAcl.resourceId, resourceId),
              eq(externalResourceAcl.membershipId, source.membershipId),
            ),
          ),
      );
      await expect(openExportArchive(db(), store, source, exportId)).rejects.toMatchObject({
        code: 'EXPORT_SUPERSEDED',
      });
    } finally {
      await connector.close();
    }
  });

  it('refuses purged meeting history where the exporting owner was not a participant', async () => {
    const source = await newOrg();
    await updateMeetingSettings(db(), source, {
      enabled: true,
      noticeRef: TEST_NOTICE,
      expectedVersion: 1,
    });
    const organizer = await join(source, 'organizer', 'member');
    const room = await seedMeeting(db(), organizer);
    await recordConsent(db(), organizer, {
      meetingId: room.id,
      participantId: room.organizerParticipantId,
    });
    await recordMeetingConsent(db(), organizer, {
      meetingId: room.id,
      participantId: room.organizerParticipantId,
      decision: 'withdrawn',
      noticeRef: TEST_NOTICE,
    });
    const exportId = await request(source);
    expect(await drive(source, new MemoryStore(), exportId)).toEqual({
      state: 'failed',
      code: 'RECORD_REFUSED',
    });
  });

  it('carries only the source publisher profile and imports it without publisher authority', async () => {
    const source = await newOrg();
    const unrelated = await newOrg();
    const target = await newOrg();
    const feature = { isEnabled: async () => true };
    const displayName = `Release publisher ${randomUUID()}`;
    const privateName = `Unrelated publisher ${randomUUID()}`;
    const store = new MemoryStore();
    const priorExport = await request(source);
    expect(await drive(source, store, priorExport)).toMatchObject({ state: 'finished' });

    const publisher = await createPublisher(db(), source, feature, { displayName });
    await createPublisher(db(), unrelated, feature, { displayName: privateName });
    await expect(openExportArchive(db(), store, source, priorExport)).rejects.toMatchObject({
      code: 'EXPORT_SUPERSEDED',
    });

    const exportId = await request(source);
    expect(await drive(source, store, exportId)).toMatchObject({ state: 'finished' });
    const opened = await downloadAndOpen(source, store, exportId);
    expect(opened.manifest).toMatchObject({
      inventory_version: MARKETPLACE_PUBLISHER_PORTABILITY_VERSION,
      inventory: MARKETPLACE_PUBLISHER_PORTABILITY_INVENTORY,
    });
    const records = recordsOf(opened, 'marketplace_publisher_history');
    expect(records).toMatchObject([
      { id: publisher.id, display_name: displayName, state: 'active', version: '1' },
    ]);
    expect(opened.text).not.toContain(privateName);
    expect(() =>
      validatePortableRecord('skills', records[0], SKILL_METADATA_PORTABILITY_VERSION),
    ).toThrow('RECORD_REFUSED');
    expect(() =>
      validatePortableRecord(
        'skills',
        { ...records[0], reviewer_key_id: randomUUID() },
        MARKETPLACE_PUBLISHER_PORTABILITY_VERSION,
      ),
    ).toThrow();

    const targetStore = new MemoryStore();
    const bound = await requestOrganizationImport(db(), target);
    const result = await runOrganizationImport(
      workerDb(),
      worker(target),
      {
        importId: bound.id,
        archive: archiveReader(opened.bytes),
        recipientPrivateKeyPem: recipient.privateKeyPem,
      },
      { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
    );
    expect(result.status).toBe('completed_with_warnings');
    expect(result.appliedCounts.marketplace_publisher_history).toBe(1);
    expect(await getPublisher(db(), target)).toBeNull();
    expect(await listImportedDefinitions(db(), target)).toContainEqual({
      section: 'skills',
      record_kind: 'marketplace_publisher_history',
      source_id: publisher.id,
      record: records[0],
    });
  });

  it('archives abandoned skill uploads only after physical deletion is proven', async () => {
    const source = await newOrg();
    const target = await newOrg();
    const pkg = await seedPackage(db(), source);
    const uploadStore = new MemoryStore();
    const canary = Buffer.from(`abandoned-skill-${randomUUID()}`);
    let enabled = true;
    let reportsAbsence = true;
    const store: ObjectStore = {
      put: uploadStore.put.bind(uploadStore),
      get: uploadStore.get.bind(uploadStore),
      delete: uploadStore.delete.bind(uploadStore),
      exists: uploadStore.exists.bind(uploadStore),
      deleteForPurge: uploadStore.deleteForPurge.bind(uploadStore),
      isPhysicallyAbsent: async (key) => reportsAbsence && uploadStore.isPhysicallyAbsent(key),
      assertPurgeCapability: async () => {},
      async putSingleAttempt(key, bytes) {
        await uploadStore.put(key, bytes);
        enabled = false;
        return { transport: 'written' };
      },
    };
    await expect(
      uploadSkillBundle(
        db(),
        store,
        source,
        { isEnabled: async () => enabled },
        {
          packageId: pkg.id,
          bytes: canary,
        },
      ),
    ).rejects.toMatchObject({ code: 'FEATURE_NOT_ENABLED' });
    const [upload] = await withTenantTx(db(), source, (tx) =>
      tx.select().from(skillBundleUploads).where(eq(skillBundleUploads.packageId, pkg.id)),
    );
    if (!upload) throw new Error('MISSING_SKILL_UPLOAD_FIXTURE');
    const [objectKey] = uploadStore.puts;
    if (!objectKey) throw new Error('MISSING_SKILL_OBJECT_FIXTURE');

    // Age this generated reservation so the production cleanup worker can admit it.
    await su.query('begin');
    try {
      await su.query("set local session_replication_role='replica'");
      const aged = await su.query(
        `update skills.bundle_uploads set put_finished_at=clock_timestamp()-interval '2 hours'
         where organization_id=$1 and id=$2`,
        [source.organizationId, upload.id],
      );
      expect(aged.rowCount).toBe(1);
      await su.query('commit');
    } catch (error) {
      await su.query('rollback');
      throw error;
    }
    const archiveStore = new MemoryStore();
    const sweep = () => purgeAbandonedSkillUpload(workerDb(), store, worker(source));
    const exportSource = async () => drive(source, archiveStore, await request(source));
    await expect(exportSource()).resolves.toEqual({ state: 'failed', code: 'RECORD_REFUSED' });
    reportsAbsence = false;
    await expect(sweep()).resolves.toEqual({ state: 'unconfirmed' });
    expect(uploadStore.objects.has(objectKey)).toBe(false);
    await expect(exportSource()).resolves.toEqual({ state: 'failed', code: 'RECORD_REFUSED' });

    reportsAbsence = true;
    await expect(sweep()).resolves.toEqual({ state: 'purged', quiescent: true });
    const exportId = await request(source);
    expect(await drive(source, archiveStore, exportId)).toMatchObject({ state: 'finished' });
    const opened = await downloadAndOpen(source, archiveStore, exportId);
    expect(opened.manifest).toMatchObject({
      inventory_version: SKILL_UPLOAD_CLEANUP_PORTABILITY_VERSION,
      inventory: SKILL_UPLOAD_CLEANUP_PORTABILITY_INVENTORY,
    });
    const records = recordsOf(opened, 'skill_upload_cleanup_history');
    expect(records).toEqual([
      {
        kind: 'skill_upload_cleanup_history',
        id: upload.id,
        package_id: pkg.id,
        membership_id: source.membershipId,
        created_at: expect.any(String),
        absent_at: expect.any(String),
      },
    ]);
    expect(opened.text).not.toContain(canary.toString());
    expect(opened.text).not.toContain(sha256Hex(canary));
    expect(opened.text).not.toContain(objectKey);
    expect(() =>
      validatePortableRecord('skills', records[0], BUSINESS_RECORD_PORTABILITY_VERSION),
    ).toThrow('RECORD_REFUSED');
    await expect(
      withTenantTx(db(), source, (tx) =>
        tx.execute(sql`select * from sovereign.portable_skill_upload_cleanup_page(null,1)`),
      ),
    ).rejects.toMatchObject({ cause: { code: '42501' } });

    const targetStore = new MemoryStore();
    const bound = await requestOrganizationImport(db(), target);
    const result = await runOrganizationImport(
      workerDb(),
      worker(target),
      {
        importId: bound.id,
        archive: archiveReader(opened.bytes),
        recipientPrivateKeyPem: recipient.privateKeyPem,
      },
      { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
    );
    expect(result.status).toBe('completed_with_warnings');
    expect(result.appliedCounts.skill_upload_cleanup_history).toBe(1);
    const receipt = {
      section: 'skills',
      record_kind: 'skill_upload_cleanup_history',
      source_id: upload.id,
      record: records[0],
    };
    expect(await listImportedDefinitions(db(), target)).toContainEqual(receipt);
    const targetAdmin = await join(target, 'cleanup-admin', 'admin');
    expect(await listImportedDefinitions(db(), targetAdmin)).not.toContainEqual(receipt);
    expect(await withTenantTx(db(), target, (tx) => tx.select().from(skillBundleUploads))).toEqual(
      [],
    );
  });

  it('archives residency rules only when export storage matches the source requirements', async () => {
    const source = await newOrg();
    const target = await newOrg();
    const identity = interactiveSessionOf(source);
    if (!identity) throw new Error('MISSING_RESIDENCY_TEST_SESSION');
    const region = 'test-region-a';
    const archiveStore = new MemoryStore();
    const scopedDeps: ExportDeps = {
      ...deps,
      residencyPolicy: {
        homeRegion: region,
        surfaces: { storage: { regions: [region], evidenceRef: 'generated storage declaration' } },
      },
    };
    await setDeploymentProfile({ homeRegion: region });
    try {
      await proveSecondFactor(identity);
      await setResidencyRequirement(db(), source, { scope: 'all', region, expectedVersion: 0 });
      await setResidencyRequirement(db(), source, {
        scope: 'confidential',
        region,
        expectedVersion: 0,
      });
      const refused = { state: 'failed', code: 'RECORD_REFUSED' };
      await expect(drive(source, archiveStore, await request(source))).resolves.toEqual(refused);
      await expect(
        drive(source, archiveStore, await request(source), {
          ...deps,
          residencyPolicy: {
            homeRegion: region,
            surfaces: { storage: { regions: [region, 'test-region-b'], evidenceRef: 'generated' } },
          },
        }),
      ).resolves.toEqual(refused);
      const changedWorker = await request(source);
      await expect(
        beginExport(workerDb(), worker(source), { exportId: changedWorker }, scopedDeps),
      ).resolves.toMatchObject({ state: 'continue' });
      await expect(
        exportNextBatch(
          workerDb(),
          archiveStore,
          worker(source),
          {
            exportId: changedWorker,
          },
          deps,
        ),
      ).resolves.toEqual(refused);
      expect(archiveStore.puts).toEqual([]);

      const exportId = await request(source);
      await expect(drive(source, archiveStore, exportId, scopedDeps)).resolves.toMatchObject({
        state: 'finished',
      });
      const opened = await downloadAndOpen(source, archiveStore, exportId);
      expect(opened.manifest).toMatchObject({
        inventory_version: RESIDENCY_PORTABILITY_VERSION,
        inventory: RESIDENCY_PORTABILITY_INVENTORY,
      });
      const records = recordsOf(opened, 'residency_requirement');
      expect(records).toEqual(
        ['all', 'confidential'].map((scope) => ({
          kind: 'residency_requirement',
          id: expect.any(String),
          scope,
          region,
          version: '1',
          set_by_membership_id: source.membershipId,
          created_at: expect.any(String),
          updated_at: expect.any(String),
        })),
      );
      expect(() =>
        validatePortableRecord('policy', records[0], SKILL_UPLOAD_CLEANUP_PORTABILITY_VERSION),
      ).toThrow('RECORD_REFUSED');
      await expect(
        withTenantTx(db(), source, (tx) =>
          tx.execute(sql`select region from sovereign.portable_residency_requirements`),
        ),
      ).rejects.toMatchObject({ cause: { code: '42501' } });

      const targetStore = new MemoryStore();
      const bound = await requestOrganizationImport(db(), target);
      const result = await runOrganizationImport(
        workerDb(),
        worker(target),
        {
          importId: bound.id,
          archive: archiveReader(opened.bytes),
          recipientPrivateKeyPem: recipient.privateKeyPem,
        },
        { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
      );
      expect(result.status).toBe('completed_with_warnings');
      expect(result.appliedCounts.residency_requirement).toBe(2);
      expect(await listResidencyRequirements(db(), target)).toEqual([]);
      const targetAdmin = await join(target, 'residency-admin', 'admin');
      const imported = await listImportedDefinitions(db(), target);
      for (const record of records) {
        expect(imported).toContainEqual(
          expect.objectContaining({
            section: 'policy',
            record_kind: 'residency_requirement',
            record,
          }),
        );
      }
      expect(await listImportedDefinitions(db(), targetAdmin)).not.toContainEqual(
        expect.objectContaining({ record_kind: 'residency_requirement' }),
      );

      await setResidencyRequirement(db(), source, {
        scope: 'all',
        region: null,
        expectedVersion: 1,
      });
      await expect(openExportArchive(db(), archiveStore, source, exportId)).rejects.toMatchObject({
        code: 'EXPORT_SUPERSEDED',
      });
    } finally {
      await clearDeploymentProfile();
    }
  });

  it('recovers verified workspace skill bundles and keeps destination imports inert', async () => {
    const source = await newOrg();
    const target = await newOrg();
    const pkg = await seedPackage(db(), source);
    const key = generateTestKey();
    const enabled = { isEnabled: async () => true };
    await addTrustedSigner(db(), source, enabled, {
      displayName: 'Archive fixture',
      publicKey: key.publicKey,
    });
    const { bytes } = buildTestBundle({ name: pkg.name, key });
    const store = new MemoryStore();
    const upload = await uploadSkillBundle(db(), store, source, enabled, {
      packageId: pkg.id,
      bytes,
    });
    expect(await drive(source, store, await request(source))).toEqual({
      state: 'failed',
      code: 'RECORD_REFUSED',
    });
    const verifier = createSkillVerificationActivities({
      database: workerDb(),
      store,
      ceilings: SANDBOX_DEFAULT_CEILINGS,
      reviewKeys: new Map(),
    });
    await expect(
      verifier.checkSkillBundle({
        organizationId: source.organizationId,
        skillVersionId: upload.id,
      }),
    ).resolves.toEqual({ step: 'finished', outcome: 'verified' });

    const exportId = await request(source);
    await expect(drive(source, store, exportId)).resolves.toMatchObject({ state: 'finished' });
    const opened = await downloadAndOpen(source, store, exportId);
    expect(opened.manifest).toMatchObject({
      inventory_version: SKILL_BUNDLE_PORTABILITY_VERSION,
      inventory: SKILL_BUNDLE_PORTABILITY_INVENTORY,
    });
    const path = skillBundlePartPath(upload.id);
    expect(opened.parts.get(path)).toEqual(bytes);
    const versions = recordsOf(opened, 'skill_bundle_version');
    expect(versions).toMatchObject([
      {
        id: upload.id,
        package_id: pkg.id,
        state: 'verified',
        bundle_sha256: sha256Hex(bytes),
        size_bytes: bytes.length,
      },
    ]);
    expect(recordsOf(opened, 'skill_test_history')).toMatchObject([
      {
        skill_version_id: upload.id,
        mode: 'contract',
        outcome: 'passed',
      },
    ]);

    const scratch = await mkdtemp(joinPath(tmpdir(), 'ensemus-skill-archive-'));
    try {
      const archivePath = joinPath(scratch, 'sample.tar');
      const outFolder = joinPath(scratch, 'opened');
      await writeFile(archivePath, opened.bytes);
      await expect(
        openArchive({
          archivePath,
          outFolder,
          recipientPrivateKeyPem: recipient.privateKeyPem,
        }),
      ).resolves.toMatchObject({ ok: true, exportId });
      expect(await readFile(joinPath(outFolder, path.replace(/\.sealed$/, '')))).toEqual(bytes);
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }

    const originalParts = Array.from(opened.parts.entries());
    const changedBody = Buffer.from(bytes);
    changedBody[0] = changedBody[0]! ^ 1;
    const resealed = originalParts.map(([name, plain]) => {
      const declared = opened.manifest.parts.find((part) => part.path === name);
      if (!declared) throw new Error('FIXTURE_PART_MISSING');
      return sealPart(
        recipient,
        declared.section as ExportSection,
        name,
        name === path ? changedBody : plain,
        declared.records,
      );
    });
    const tampered = buildTar([
      sealManifest(recipient, { ...opened.manifest, parts: resealed.map(({ part }) => part) }),
      ...resealed.map(({ file }) => file),
    ]);
    await expect(
      inspectOrganizationArchive(archiveReader(tampered), recipient.privateKeyPem),
    ).resolves.toMatchObject({ ok: false, code: 'PART_CHANGED' });

    const targetStore = new MemoryStore();
    const bound = await requestOrganizationImport(db(), target);
    const result = await runOrganizationImport(
      workerDb(),
      worker(target),
      {
        importId: bound.id,
        archive: archiveReader(opened.bytes),
        recipientPrivateKeyPem: recipient.privateKeyPem,
      },
      { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
    );
    expect(result).toMatchObject({
      status: 'completed_with_warnings',
      failureCode: null,
      appliedCounts: { skill_bundle_version: 1, skill_test_history: 1 },
    });
    expect(result.warningCounts.RELATION_DANGLING ?? 0).toBe(0);
    expect(await withTenantTx(db(), target, (tx) => tx.select().from(skillVersions))).toEqual([]);
    expect(
      [...targetStore.objects.keys()].some((objectKey) => objectKey.includes('/skills/')),
    ).toBe(false);
    expect(await listImportedDefinitions(db(), target)).toContainEqual({
      section: 'skills',
      record_kind: 'skill_bundle_version',
      source_id: upload.id,
      record: versions[0],
    });
    const targetAdmin = await join(target, 'skill-review-admin', 'admin');
    expect(await listImportedDefinitions(db(), targetAdmin)).not.toContainEqual(
      expect.objectContaining({ record_kind: 'skill_bundle_version' }),
    );

    store.objects.set(skillBundleObjectKey(source.organizationId, upload.id), changedBody);
    expect(await drive(source, store, await request(source))).toEqual({
      state: 'failed',
      code: 'BYTES_CHANGED',
    });
  });

  it('archives settled Sandbox receipts and reports private runs only as a count', async () => {
    const source = await newOrg();
    const admin = await join(source, 'sandbox-trial-admin', 'admin');
    const target = await newOrg();
    const pkg = await seedPackage(db(), source);
    const { signer } = await seedSigner(db(), source);
    const { bytes } = buildTestBundle({
      key: signer,
      name: pkg.name,
      source: 'process.stdout.write(JSON.stringify({sample: true}));',
    });
    const store = new MemoryStore();
    const gate = { isEnabled: async () => true };
    const ceilings = SANDBOX_DEFAULT_CEILINGS;
    const version = await uploadSkillBundle(db(), store, source, gate, {
      packageId: pkg.id,
      bytes,
    });
    const input = { organizationId: source.organizationId, skillVersionId: version.id };
    const verifier = createSkillVerificationActivities({
      database: workerDb(),
      store,
      ceilings,
      reviewKeys: new Map(),
      sandboxGate: gate,
    });
    const verification = await verifier.checkSkillBundle(input);
    if (verification.step !== 'run_fixtures') throw new Error('TEST_FIXTURE_NOT_QUEUED');
    const [fixtureRunId] = verification.sandboxRunIds;
    if (!fixtureRunId) throw new Error('TEST_FIXTURE_MISSING');
    const runner = createScriptedRunner({
      execute() {
        const stdout = Buffer.from('{"sample":true}');
        return {
          ending: 'exited',
          exitCode: 0,
          wallMs: 10,
          cpuMs: 2,
          peakMemoryKb: 64,
          stdout,
          stdoutBytes: stdout.length,
          stderrBytes: 0,
          runtime: { name: 'scripted', version: 'test' },
        };
      },
    });
    const activity = createSandboxRunActivities({
      control: await createSandboxWorkerControl(workerDb()),
      gate,
      ceilings,
      store,
      runner,
      maxConcurrentPerTenant: 1,
      probeMaxAgeMs: 30_000,
    });
    const activityContext = vi.spyOn(Context, 'current').mockReturnValue({
      heartbeat() {},
      cancellationSignal: new AbortController().signal,
    } as Context);
    try {
      await expect(
        activity.executeSandboxRun({
          organizationId: source.organizationId,
          sandboxRunId: fixtureRunId,
        }),
      ).resolves.toEqual({ step: 'settled', outcome: 'succeeded' });
    } finally {
      activityContext.mockRestore();
    }
    await expect(verifier.finishSkillVerification(input)).resolves.toBe('verified');

    const canary = `private sandbox input ${randomUUID()}`;
    const trial = {
      purpose: 'operator_test' as const,
      classification: 'internal' as const,
      input: { note: canary },
      ceilings,
      skillVersionId: version.id,
    };
    const ownerRun = await requestSandboxRun(db(), source, { gate, agentGuard: null }, trial);
    const privateRun = await requestSandboxRun(db(), admin, { gate, agentGuard: null }, trial);
    expect(await drive(source, store, await request(source))).toEqual({
      state: 'failed',
      code: 'RECORD_REFUSED',
    });
    await cancelSandboxRun(db(), source, ownerRun.id);
    await cancelSandboxRun(db(), admin, privateRun.id);
    const exportId = await request(source);
    expect(await drive(source, store, exportId)).toMatchObject({ state: 'finished' });
    const opened = await downloadAndOpen(source, store, exportId);
    expect(opened.manifest).toMatchObject({
      inventory_version: SANDBOX_HISTORY_PORTABILITY_VERSION,
      inventory: SANDBOX_HISTORY_PORTABILITY_INVENTORY,
      sandbox_receipts_excluded: 1,
    });
    const receipts = recordsOf(opened, 'sandbox_run_receipt');
    expect(receipts).toHaveLength(2);
    expect(receipts).toEqual(
      expect.arrayContaining([
        {
          kind: 'sandbox_run_receipt',
          id: fixtureRunId,
          skill_version_id: version.id,
          purpose: 'skill_test',
          status: 'succeeded',
          attempts: 1,
          created_at: expect.any(String),
          finished_at: expect.any(String),
        },
        {
          kind: 'sandbox_run_receipt',
          id: ownerRun.id,
          skill_version_id: version.id,
          purpose: 'operator_test',
          status: 'cancelled',
          attempts: 0,
          created_at: expect.any(String),
          finished_at: expect.any(String),
        },
      ]),
    );
    expect(opened.text).not.toContain(canary);
    expect(opened.text).not.toContain(privateRun.id);
    expect(opened.parts.get(skillBundlePartPath(version.id))).toEqual(bytes);
    expect(() =>
      validatePortableRecord('skills', receipts[0], SKILL_BUNDLE_PORTABILITY_VERSION),
    ).toThrow('RECORD_REFUSED');

    const targetStore = new MemoryStore();
    const bound = await requestOrganizationImport(db(), target);
    const result = await runOrganizationImport(
      workerDb(),
      worker(target),
      {
        importId: bound.id,
        archive: archiveReader(opened.bytes),
        recipientPrivateKeyPem: recipient.privateKeyPem,
      },
      { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
    );
    expect(result).toMatchObject({
      status: 'completed_with_warnings',
      failureCode: null,
      appliedCounts: { sandbox_run_receipt: 2, skill_bundle_version: 1 },
      warningCounts: { SANDBOX_RECEIPTS_EXCLUDED_AT_SOURCE: 1 },
    });
    const targetAdmin = await join(target, 'sandbox-review-admin', 'admin');
    expect(await listImportedDefinitions(db(), target)).toEqual(
      expect.arrayContaining(
        receipts.map((record) =>
          expect.objectContaining({
            section: 'skills',
            record_kind: 'sandbox_run_receipt',
            record,
          }),
        ),
      ),
    );
    expect(await listImportedDefinitions(db(), targetAdmin)).not.toContainEqual(
      expect.objectContaining({ record_kind: 'sandbox_run_receipt' }),
    );
    expect(
      await withTenantTx(workerDb(), worker(target), (tx) => tx.select().from(sandboxRuns)),
    ).toEqual([]);
  });

  it('carries meeting settings and provider decisions as review records without activating them', async () => {
    const source = await newOrg();
    const unrelated = await newOrg();
    const target = await newOrg();
    const publisher = await createPublisher(
      db(),
      source,
      { isEnabled: async () => true },
      { displayName: `Meeting profile test publisher ${randomUUID()}` },
    );
    const noticeRef = `meeting-notice-${randomUUID()}`;
    const otherNotice = `unrelated-notice-${randomUUID()}`;
    await updateMeetingSettings(db(), source, { enabled: true, noticeRef, expectedVersion: 1 });
    await updateMeetingSettings(db(), unrelated, {
      enabled: true,
      noticeRef: otherNotice,
      expectedVersion: 1,
    });
    const connectionId = await seedConnection(db(), source, {
      connectorType: 'meeting_notes_http',
    });
    const termsRef = `source-terms-${randomUUID()}`;
    const approval = await approveMeetingProvider(db(), source, {
      kind: 'source',
      connectionId,
      maxClassification: 'internal',
      termsRef,
      expiresAt: new Date(Date.now() + 3_600_000),
    });
    const store = new MemoryStore();
    const priorExport = await request(source);
    expect(await drive(source, store, priorExport)).toMatchObject({ state: 'finished' });
    expect(
      recordsOf(
        await downloadAndOpen(source, store, priorExport),
        'meeting_provider_approval_history',
      ),
    ).toMatchObject([{ id: approval.id, revoked_at: null, revoked_by_membership_id: null }]);
    const sourceOwner = source.actorType === 'user' ? source.membershipId : null;
    await revokeMeetingProvider(db(), source, { providerApprovalId: approval.id });
    await expect(openExportArchive(db(), store, source, priorExport)).rejects.toMatchObject({
      code: 'EXPORT_SUPERSEDED',
    });

    const exportId = await request(source);
    expect(await drive(source, store, exportId)).toMatchObject({ state: 'finished' });
    const opened = await downloadAndOpen(source, store, exportId);
    expect(opened.manifest).toMatchObject({
      inventory_version: MEETING_CONFIGURATION_PORTABILITY_VERSION,
      inventory: MEETING_CONFIGURATION_PORTABILITY_INVENTORY,
    });
    const settings = recordsOf(opened, 'meeting_settings_history');
    const approvals = recordsOf(opened, 'meeting_provider_approval_history');
    expect(recordsOf(opened, 'marketplace_publisher_history')).toMatchObject([
      { id: publisher.id },
    ]);
    expect(settings).toMatchObject([
      { enabled: true, notice_ref: noticeRef, version: '2', updated_by_membership_id: sourceOwner },
    ]);
    expect(approvals).toMatchObject([
      {
        id: approval.id,
        provider_kind: 'source',
        target_ref: `connection:${connectionId}`,
        purposes: ['import_notes'],
        terms_ref: termsRef,
        revoked_at: expect.any(String),
        revoked_by_membership_id: sourceOwner,
      },
    ]);
    expect(opened.text).not.toContain(otherNotice);
    expect(() =>
      validatePortableRecord('policy', settings[0], MARKETPLACE_PUBLISHER_PORTABILITY_VERSION),
    ).toThrow('RECORD_REFUSED');
    expect(() =>
      validatePortableRecord(
        'policy',
        { ...approvals[0], revoked_by_membership_id: null },
        MEETING_CONFIGURATION_PORTABILITY_VERSION,
      ),
    ).toThrow();

    const targetStore = new MemoryStore();
    const bound = await requestOrganizationImport(db(), target);
    const result = await runOrganizationImport(
      workerDb(),
      worker(target),
      {
        importId: bound.id,
        archive: archiveReader(opened.bytes),
        recipientPrivateKeyPem: recipient.privateKeyPem,
      },
      { sections: SOURCE_PORTABILITY_SECTIONS, ledger: targetStore, store: targetStore },
    );
    expect(result.status).toBe('completed_with_warnings');
    expect(result.appliedCounts).toMatchObject({
      marketplace_publisher_history: 1,
      meeting_settings_history: 1,
      meeting_provider_approval_history: 1,
    });
    const imported = await listImportedDefinitions(db(), target);
    expect(imported).toContainEqual(
      expect.objectContaining({ section: 'policy', record: settings[0] }),
    );
    expect(imported).toContainEqual(
      expect.objectContaining({ section: 'policy', record: approvals[0] }),
    );
    expect(await getMeetingSettings(db(), target)).toMatchObject({
      enabled: false,
      noticeRef: null,
    });
    expect(await listMeetingProviderApprovals(db(), target)).toEqual([]);
    expect(await getPublisher(db(), target)).toBeNull();

    await createMeeting(db(), source, {
      title: `private meeting ${randomUUID()}`,
      occurredAt: new Date(),
    });
    const refused = await request(source);
    expect(await beginExport(workerDb(), worker(source), { exportId: refused }, deps)).toEqual({
      state: 'failed',
      code: 'RECORD_REFUSED',
    });
  });

  /** Every record of one kind in an opened archive. */
  function recordsOf(opened: Opened, kind: string) {
    const found: Record<string, unknown>[] = [];
    for (const [path, body] of opened.parts) {
      if (!path.endsWith('.jsonl.sealed')) continue;
      for (const line of body.toString('utf8').split('\n')) {
        if (!line) continue;
        const record = JSON.parse(line) as Record<string, unknown>;
        if (record.kind === kind) found.push(record);
      }
    }
    return found;
  }

  const file = (
    context: TenantContext,
    store: ObjectStore,
    workUnitId: string,
    name: string,
    body = `bytes of ${name}`,
  ) =>
    addArtifact(db(), store, context, {
      workUnitId,
      name,
      mimeType: 'text/plain',
      body: Buffer.from(body),
    });

  const work = (
    context: TenantContext,
    title: string,
    classification: 'internal' | 'confidential' | 'restricted' = 'internal',
    objective?: string,
  ) =>
    createWorkUnit(db(), context, {
      title,
      classification,
      ...(objective ? { objective } : {}),
    }) as Promise<{ id: string; version: number }>;

  beforeAll(async () => {
    app = openTieredAppDatabase();
    serviceDatabase = openAppDatabase(urls.worker());
    auth = new pg.Client({ connectionString: urls.auth() });
    su = new pg.Client({ connectionString: urls.superuser() });
    await auth.connect();
    await su.connect();
  });

  afterAll(async () => {
    await app.close();
    await serviceDatabase.close();
    await auth.end();
    await su.end();
  });

  describe('who may ask', () => {
    let owner: TenantContext;
    let admin: TenantContext;
    let member: TenantContext;
    let stranger: TenantContext;
    let store: MemoryStore;

    beforeEach(async () => {
      owner = await newOrg();
      admin = await join(owner, 'admin', 'admin');
      member = await join(owner, 'member', 'member');
      stranger = await newOrg();
      store = new MemoryStore();
    });

    it('lets an owner ask, and records the request, its event and its audit entry together', async () => {
      const id = await request(owner);
      const view = await getOrganizationExport(db(), owner, id);
      expect(view).toMatchObject({
        id,
        status: 'requested',
        scope: 'standard',
        recipientKeyId: recipient.keyId,
        downloadable: false,
      });
      const events = await withTenantTx(db(), owner, (tx) =>
        tx.select().from(domainEvents).where(eq(domainEvents.aggregateId, id)),
      );
      expect(events.map((event) => event.eventType)).toEqual([ORGANIZATION_EXPORT_REQUESTED]);
      // IDs only. The recipient's key does not travel, and nor does anything else.
      expect(events[0]?.payload).toEqual({ export_id: id });
      const { rows } = await su.query(
        'select action from governance.audit_events where organization_id = $1 and target_ref = $2',
        [owner.organizationId, exportTargetRef(id)],
      );
      expect(rows.map((row: { action: string }) => row.action)).toEqual([
        'organization_export.requested',
      ]);
    });

    it.each(['admin', 'member'] as const)('refuses an %s at every door', async (who) => {
      const context = who === 'admin' ? admin : member;
      const id = await request(owner);
      await expect(request(context)).rejects.toMatchObject({ code: 'FORBIDDEN' });
      await expect(listOrganizationExports(db(), context)).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
      await expect(getOrganizationExport(db(), context, id)).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
      await expect(openExportArchive(db(), store, context, id)).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
    });

    it('finds nothing of another tenant, even for its owner', async () => {
      const id = await request(owner);
      await expect(getOrganizationExport(db(), stranger, id)).rejects.toMatchObject({
        code: 'NOT_FOUND',
      });
      await expect(openExportArchive(db(), store, stranger, id)).rejects.toMatchObject({
        code: 'NOT_FOUND',
      });
      expect(await listOrganizationExports(db(), stranger)).toEqual([]);
      // Nor can the worker be pointed at it from the other tenant.
      const elsewhere = worker(stranger);
      await expect(
        beginExport(workerDb(), elsewhere, { exportId: id }, deps),
      ).rejects.toMatchObject({
        code: 'NOT_FOUND',
      });
      await expect(
        exportNextBatch(workerDb(), store, elsewhere, { exportId: id }, deps),
      ).rejects.toMatchObject({ code: 'NOT_FOUND' });
      await expect(
        failExport(workerDb(), elsewhere, { exportId: id, code: 'SECTION_FAILED' }),
      ).rejects.toMatchObject({ code: 'NOT_FOUND' });
      expect((await getOrganizationExport(db(), owner, id)).status).toBe('requested');
    });

    it('finds nothing for something that is not an ID', async () => {
      await expect(getOrganizationExport(db(), owner, 'not-an-id')).rejects.toMatchObject({
        code: 'NOT_FOUND',
      });
    });

    it.each([
      ['an Ed25519 key', () => edPublicKey()],
      ['text that is not a key', () => 'bm90IGEga2V5'],
      ['nothing', () => ''],
      ['far too long', () => 'A'.repeat(4096)],
    ])('refuses %s as the recipient', async (_label, key) => {
      await expect(
        requestOrganizationExport(db(), owner, {
          recipientPublicKey: key(),
          sourceRelease: 'test-release',
        }),
      ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
      expect(await listOrganizationExports(db(), owner)).toEqual([]);
    });

    it('refuses a second running export, and takes another once the first has ended', async () => {
      const first = await request(owner);
      await expect(request(owner)).rejects.toMatchObject({ code: 'EXPORT_ALREADY_RUNNING' });
      // Another tenant has its own place.
      await expect(request(stranger)).resolves.toBeDefined();
      await failExport(workerDb(), worker(owner), { exportId: first, code: 'SECTION_FAILED' });
      await expect(request(owner)).resolves.toBeDefined();
    });

    it('lets only the worker run the steps', async () => {
      const exportId = await request(owner);
      for (const context of [owner, admin, member]) {
        await expect(beginExport(workerDb(), context, { exportId }, deps)).rejects.toMatchObject({
          code: 'FORBIDDEN',
        });
        await expect(
          exportNextBatch(workerDb(), store, context, { exportId }, deps),
        ).rejects.toMatchObject({ code: 'FORBIDDEN' });
        await expect(
          finishExport(workerDb(), store, context, { exportId }, deps),
        ).rejects.toMatchObject({
          code: 'FORBIDDEN',
        });
        await expect(
          failExport(workerDb(), context, { exportId, code: 'SECTION_FAILED' }),
        ).rejects.toMatchObject({ code: 'FORBIDDEN' });
        await expect(purgeExpiredExports(workerDb(), store, context, NOW())).rejects.toMatchObject({
          code: 'FORBIDDEN',
        });
      }
    });

    it('refuses a web login carrying a service context before it can create an archive', async () => {
      const exportId = await request(owner);
      const service = worker(owner);
      const web = openAppDatabase(urls.app(), { max: 1 });
      try {
        for (const attempt of [
          () => beginExport(web.db, service, { exportId }, deps),
          () => exportNextBatch(web.db, store, service, { exportId }, deps),
        ])
          await expect(attempt()).rejects.toMatchObject({ code: 'WORKER_LOGIN_ROLE_MISMATCH' });
      } finally {
        await web.close();
      }
      expect(await listOrganizationExports(db(), owner)).toContainEqual(
        expect.objectContaining({ id: exportId, status: 'requested', partCount: 0 }),
      );
      expect(store.puts).toHaveLength(0);
    });

    it('will not read a row nothing has claimed', async () => {
      const exportId = await request(owner);
      await expect(
        exportNextBatch(workerDb(), store, worker(owner), { exportId }, deps),
      ).rejects.toMatchObject({ code: 'INVALID_STATE' });
    });

    it('will not hand over what is not ready', async () => {
      const exportId = await request(owner);
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_NOT_READY',
      });
      await beginExport(workerDb(), worker(owner), { exportId }, deps);
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_NOT_READY',
      });
    });
  });

  describe('what is in an archive', () => {
    const OPEN_TITLE = `open-work-${randomUUID()}`;
    const OPEN_FILE_NAME = `open-file-${randomUUID()}.txt`;
    const OPEN_FILE_BYTES = `open-bytes-${randomUUID()}`;
    const LINKED_BOTH_NAME = `linked-both-${randomUUID()}.txt`;
    const RESTRICTED_TITLE = `restricted-title-${randomUUID()}`;
    const RESTRICTED_OBJECTIVE = `restricted-objective-${randomUUID()}`;
    const RESTRICTED_FILE_NAME = `restricted-file-${randomUUID()}.txt`;
    const RESTRICTED_FILE_BYTES = `restricted-bytes-${randomUUID()}`;
    const ONLY_LINKED_NAME = `only-linked-${randomUUID()}.txt`;
    const ONLY_LINKED_BYTES = `only-linked-bytes-${randomUUID()}`;
    const RESTRICTED_CLIENT = `restricted-client-${randomUUID()}`;
    const RESTRICTED_REASON = `restricted-reason-${randomUUID()}`;
    const RESTRICTED_PAYLOAD = `restricted-payload-${randomUUID()}`;
    const OTHER_OBJECTIVE = `other-tenant-objective-${randomUUID()}`;
    const OTHER_FILE_BYTES = `other-tenant-bytes-${randomUUID()}`;
    const OTHER_CLIENT = `other-tenant-client-${randomUUID()}`;
    const SHARED_TITLE = 'A name both tenants use';
    // QA-024, SEC-016. Each goes where a credential could be, and none may reach a part.
    const KEY_IN_CREDENTIAL = `canary-credential-${randomBytes(16).toString('hex')}`;
    const KEY_IN_CONFIG = `canary-config-${randomBytes(16).toString('hex')}`;
    const KEY_IN_WEBHOOK = `canary-webhook-${randomBytes(16).toString('hex')}`;

    let owner: TenantContext;
    let other: TenantContext;
    let store: MemoryStore;
    let opened: Opened;
    let exportId: string;
    let invitationToken: string;
    let otherWorkId: string;
    let restrictedWorkId: string;
    let restrictedFileId: string;
    let onlyLinkedFileId: string;
    let openWorkId: string;
    let openFileId: string;
    let deletedBeforeId: string;
    let reviewerId: string;

    const sealedSecret = (context: TenantContext, plaintext: string) => {
      const id = randomUUID();
      return withTenantTx(db(), context, async (tx) => {
        await tx.insert(sealedSecrets).values({
          organizationId: context.organizationId,
          id,
          purpose: 'connector_credential',
          keyId: 'test',
          wrappedKey: randomBytes(32),
          iv: randomBytes(12),
          // Not really sealed, which makes this the worst case: if this table were read, it would show.
          ciphertext: Buffer.from(plaintext),
          authTag: randomBytes(16),
        });
        return id;
      });
    };

    beforeAll(async () => {
      store = new MemoryStore();
      owner = await newOrg();
      other = await newOrg();
      const reviewer = await join(owner, 'reviewer', 'admin');
      reviewerId = reviewer.membershipId;

      // Every kind of record.
      const team = (await createTeam(db(), owner, { name: 'Same team name' })) as { id: string };
      await addTeamMember(db(), owner, { teamId: team.id, membershipId: owner.membershipId });
      const client = (await createClient(db(), owner, {
        displayName: 'Same client name',
        classification: 'confidential',
      })) as { id: string };
      const hidden = (await createClient(db(), owner, {
        displayName: RESTRICTED_CLIENT,
        classification: 'restricted',
      })) as { id: string };
      await createProject(db(), owner, { name: 'Same project name', clientId: client.id });
      const underHidden = (await createProject(db(), owner, {
        name: 'Project under a restricted client',
        clientId: hidden.id,
      })) as { id: string };

      const open = await work(owner, OPEN_TITLE, 'internal', 'An open objective');
      const second = await work(owner, SHARED_TITLE, 'confidential');
      const restricted = await work(owner, RESTRICTED_TITLE, 'restricted', RESTRICTED_OBJECTIVE);
      openWorkId = open.id;
      restrictedWorkId = restricted.id;

      openFileId = (await file(owner, store, open.id, OPEN_FILE_NAME, OPEN_FILE_BYTES)).id;
      const both = await file(owner, store, open.id, LINKED_BOTH_NAME);
      restrictedFileId = (
        await file(owner, store, restricted.id, RESTRICTED_FILE_NAME, RESTRICTED_FILE_BYTES)
      ).id;
      // Internal by its own class, and linked only to restricted work, so it stays out all the same.
      onlyLinkedFileId = (await file(owner, store, open.id, ONLY_LINKED_NAME, ONLY_LINKED_BYTES))
        .id;
      const organizationId = owner.organizationId;
      await withTenantTx(db(), owner, async (tx) => {
        // Actual ordinary-human upload birth is retained. Only its links change, so an archive
        // cannot accidentally qualify a manually fabricated, unknown-origin artifact as ordinary.
        await tx.delete(workArtifacts).where(eq(workArtifacts.artifactId, onlyLinkedFileId));
        await tx.insert(workArtifacts).values([
          { organizationId, workUnitId: restricted.id, artifactId: onlyLinkedFileId },
          // Linked to both, so it is exported, and only the link to restricted work stays out.
          { organizationId, workUnitId: restricted.id, artifactId: both.id },
        ]);
        // Open work waits on the other two, so both can still become ready below: a dependent with
        // an incomplete prerequisite cannot (PREREQUISITES_INCOMPLETE, work-unit.ts), and a
        // dependency can only be added while its dependent is queued or blocked (addDependency).
        // The edge to restricted work still touches it, so it still has to stay out.
        await tx.insert(workDependencies).values([
          { organizationId, prerequisiteId: second.id, dependentId: open.id },
          { organizationId, prerequisiteId: restricted.id, dependentId: open.id },
        ]);
        await tx.insert(workAssignments).values([
          { organizationId, workUnitId: second.id, membershipId: reviewerId },
          { organizationId, workUnitId: restricted.id, membershipId: reviewerId },
        ]);
      });

      // Deleted before anything started, so its bytes must never even be read.
      const doomed = await file(owner, store, open.id, 'deleted-before.txt');
      deletedBeforeId = doomed.id;
      await deleteArtifact(db(), store, owner, { workUnitId: open.id, artifactId: doomed.id });

      // History on both sides of the line.
      await transitionWorkUnit(db(), owner, {
        id: second.id,
        expectedVersion: second.version,
        to: 'ready',
        reason: 'An open reason',
      });
      await transitionWorkUnit(db(), owner, {
        id: restricted.id,
        expectedVersion: restricted.version,
        to: 'ready',
        reason: RESTRICTED_REASON,
      });
      const restrictedNow = (await su.query(
        'select version from work.work_units where organization_id = $1 and id = $2',
        [organizationId, restricted.id],
      )) as { rows: { version: string }[] };
      await requestWorkReview(db(), owner, {
        workUnitId: restricted.id,
        expectedVersion: Number(restrictedNow.rows[0]?.version),
        approverMembershipId: reviewerId,
      });

      const credentialId = await sealedSecret(owner, KEY_IN_CREDENTIAL);
      const connectionId = await seedConnection(db(), owner, {
        displayName: 'Same connection name',
        credentialSecretId: credentialId,
        config: { api_key: KEY_IN_CONFIG },
      });
      const webhookSecretId = await sealedSecret(owner, KEY_IN_WEBHOOK);
      await withTenantTx(db(), owner, (tx) =>
        tx.insert(webhookEndpoints).values({
          organizationId,
          connectionId,
          tokenHash: createHash('sha256').update(KEY_IN_WEBHOOK).digest('hex'),
          signingSecretId: webhookSecretId,
          signatureScheme: 'test',
        }),
      );
      invitationToken = (
        await createInvitation(db(), owner, {
          email: `invited-${randomUUID()}@example.invalid`,
          role: 'member',
        })
      ).token;
      await seedExternalAction(db(), owner, {
        workUnitId: open.id,
        connectionId,
        approverMembershipId: reviewerId,
        status: 'sent',
      });
      // Seeded while open and then made restricted, since an intent cannot start on restricted work.
      const madeRestricted = await work(owner, 'Becomes restricted');
      await seedExternalAction(db(), owner, {
        workUnitId: madeRestricted.id,
        connectionId,
        approverMembershipId: reviewerId,
        status: 'sent',
        payload: { to: ['recipient@example.invalid'], subject: RESTRICTED_PAYLOAD },
      });
      // Bound to its tenant, as 0303's export-epoch trigger requires of every writer. It still fires.
      await inFixtureTenant(su, organizationId, () =>
        su.query(
          `update work.work_units set classification = 'restricted' where organization_id = $1 and id = $2`,
          [organizationId, madeRestricted.id],
        ),
      );

      // The other tenant has the same names, and its own words.
      const otherWork = await work(other, SHARED_TITLE, 'internal', OTHER_OBJECTIVE);
      otherWorkId = otherWork.id;
      await file(other, store, otherWork.id, OPEN_FILE_NAME, OTHER_FILE_BYTES);
      await createClient(db(), other, { displayName: OTHER_CLIENT });
      await createClient(db(), other, { displayName: 'Same client name' });
      await createTeam(db(), other, { name: 'Same team name' });

      exportId = await request(owner);
      store.gets.length = 0;
      const step = await drive(owner, store, exportId);
      expect(step.state).toBe('finished');
      opened = await downloadAndOpen(owner, store, exportId);

      // Used only to show the project stays, without its link to the restricted client.
      expect(underHidden.id).toBeDefined();
    }, 120_000);

    it('holds the records of every kind', () => {
      for (const kind of [
        'organization',
        'person',
        'team',
        'team_membership',
        'client',
        'project',
        'work_unit',
        'work_dependency',
        'work_assignment',
        'artifact',
        'work_artifact',
        'tombstone',
        'connection',
        'history',
      ]) {
        expect(recordsOf(opened, kind).length, kind).toBeGreaterThan(0);
      }
      expect(opened.text).toContain(OPEN_TITLE);
      expect(opened.text).toContain(OPEN_FILE_NAME);
    });

    it('holds a file exactly as it was, under its own ID', () => {
      expect(opened.parts.get(artifactPartPath(openFileId))?.toString()).toBe(OPEN_FILE_BYTES);
      const record = recordsOf(opened, 'artifact').find((row) => row.id === openFileId);
      expect(record?.sha256).toBe(sha256Hex(OPEN_FILE_BYTES));
    });

    it('names no tenant in any record', () => {
      for (const [path, body] of opened.parts) {
        if (path.endsWith('.jsonl.sealed')) {
          expect(body.toString()).not.toContain(owner.organizationId);
        }
      }
    });

    it('has a manifest that adds up, and shows sections with nothing in them', () => {
      const { manifest } = opened;
      expect(manifest.export_id).toBe(exportId);
      expect(manifest.organization_id).toBe(owner.organizationId);
      expect(manifest.encryption.recipient_key_id).toBe(recipient.keyId);
      expect(manifest.source_release).toBe('test-release');
      expect(manifest.scope).toBe('standard');
      const sum = manifest.parts.reduce((total, part) => total + part.records, 0);
      const bySection = Object.values(manifest.sections).reduce(
        (total, section) => total + section.records,
        0,
      );
      expect(bySection).toBe(sum);
      expect(manifest.sections.knowledge).toEqual({ records: 0, parts: 0 });
      expect(manifest.sections['custom-objects']).toEqual({ records: 0, parts: 0 });
    });

    it('agrees with its row', async () => {
      const view = await getOrganizationExport(db(), owner, exportId);
      expect(view.status).toBe('ready');
      expect(view.partCount).toBe(opened.manifest.parts.length);
      expect(view.recordCount).toBe(
        opened.manifest.parts.reduce((total, part) => total + part.records, 0),
      );
      expect(view.downloadable).toBe(true);
    });

    it('leaves restricted work out, with everything hanging off it', () => {
      for (const words of [
        RESTRICTED_TITLE,
        RESTRICTED_OBJECTIVE,
        RESTRICTED_REASON,
        RESTRICTED_PAYLOAD,
        restrictedWorkId,
      ]) {
        expect(opened.text).not.toContain(words);
      }
    });

    it('leaves restricted clients and files out, and a file linked only to restricted work', () => {
      for (const words of [
        RESTRICTED_CLIENT,
        RESTRICTED_FILE_NAME,
        RESTRICTED_FILE_BYTES,
        restrictedFileId,
        ONLY_LINKED_NAME,
        ONLY_LINKED_BYTES,
        onlyLinkedFileId,
      ]) {
        expect(opened.text).not.toContain(words);
      }
      expect(opened.parts.has(artifactPartPath(onlyLinkedFileId))).toBe(false);
    });

    it('keeps a file linked to both, and drops only the link to restricted work', () => {
      expect(opened.text).toContain(LINKED_BOTH_NAME);
      const links = recordsOf(opened, 'work_artifact');
      expect(links.every((link) => link.work_unit_id !== restrictedWorkId)).toBe(true);
    });

    it('keeps a project under a restricted client, without saying which client', () => {
      const project = recordsOf(opened, 'project').find(
        (row) => row.name === 'Project under a restricted client',
      );
      expect(project?.client_id).toBeNull();
    });

    it('counts all that was left out, so nothing is missing silently', async () => {
      // Two restricted Work Units, including the one reclassified after its intent.
      expect(opened.manifest.excluded).toEqual({
        restricted_work: 2,
        restricted_artifacts: 2,
        restricted_clients: 1,
      });
      const view = await getOrganizationExport(db(), owner, exportId);
      expect(view.excluded).toEqual({
        restrictedWork: 2,
        restrictedArtifacts: 2,
        restrictedClients: 1,
      });
    });

    it('has nothing of the other tenant, whose names are the same', () => {
      for (const words of [OTHER_OBJECTIVE, OTHER_FILE_BYTES, OTHER_CLIENT, otherWorkId]) {
        expect(opened.text).not.toContain(words);
      }
      expect(opened.text).not.toContain(other.organizationId);
      expect(opened.text).not.toContain(other.membershipId);
      expect(recordsOf(opened, 'organization')).toHaveLength(1);
      expect(recordsOf(opened, 'client').map((row) => row.display_name)).toEqual([
        'Same client name',
      ]);
    });

    it('has no credential in it, wherever one could be (QA-024, SEC-016)', () => {
      for (const canary of [
        KEY_IN_CREDENTIAL,
        KEY_IN_CONFIG,
        KEY_IN_WEBHOOK,
        createHash('sha256').update(KEY_IN_WEBHOOK).digest('hex'),
        invitationToken,
        createHash('sha256').update(invitationToken).digest('hex'),
      ]) {
        expect(opened.text).not.toContain(canary);
      }
      for (const connection of recordsOf(opened, 'connection')) {
        expect(Object.keys(connection).sort()).toEqual([
          'connector_type',
          'created_at',
          'display_name',
          'granted_scopes',
          'id',
          'kind',
        ]);
      }
    });

    it('has no account behind a person, and only what the schema allows about them', () => {
      expect(opened.text).not.toContain(owner.userId);
      for (const person of recordsOf(opened, 'person')) {
        expect(Object.keys(person).sort()).toEqual([
          'created_at',
          'display_name',
          'email',
          'kind',
          'membership_id',
          'role',
          'status',
        ]);
      }
    });

    it('redacts the audit log to what it promises', () => {
      const audit = recordsOf(opened, 'history').filter((row) => row.record_type === 'audit_event');
      expect(audit.length).toBeGreaterThan(0);
      for (const row of audit) {
        expect(Object.keys(row.record as object).sort()).toEqual([
          'action',
          'actor_membership_id',
          'decision',
          'reason_code',
          'target_ref',
        ]);
        expect((row.record as { target_ref: string }).target_ref).not.toContain(restrictedWorkId);
      }
    });

    it('keeps history for open work', () => {
      const history = recordsOf(opened, 'history');
      expect(history.some((row) => row.record_type === 'work_transition')).toBe(true);
      expect(history.some((row) => row.record_type === 'external_action')).toBe(true);
      expect(history.every((row) => row.work_unit_id !== restrictedWorkId)).toBe(true);
    });

    it('never reads a file that had already been deleted', () => {
      expect(store.gets.some((key) => key.includes(deletedBeforeId))).toBe(false);
      expect(opened.parts.has(artifactPartPath(deletedBeforeId))).toBe(false);
      expect(opened.text).not.toContain('deleted-before.txt');
      expect(recordsOf(opened, 'tombstone').map((row) => row.target_id)).toContain(deletedBeforeId);
    });

    it('never reads a restricted file', () => {
      const restricted = [restrictedFileId, onlyLinkedFileId];
      const read = store.gets.filter((key) => !key.startsWith(EXPORT_OBJECT_PREFIX));
      for (const id of restricted) {
        expect(read.some((key) => key.includes(id))).toBe(false);
      }
      expect(read.some((key) => key.includes(openFileId))).toBe(true);
    });

    it('holds only sealed bytes in the store', () => {
      for (const key of store.exportKeys()) {
        const bytes = store.objects.get(key)!.toString('latin1');
        expect(bytes).not.toContain(OPEN_TITLE);
        expect(bytes).not.toContain(OPEN_FILE_BYTES);
      }
    });

    it('tells whoever asked, and records it as ready', async () => {
      const sent = await withTenantTx(db(), owner, (tx) =>
        tx
          .select()
          .from(notifications)
          .where(eq(notifications.targetRef, exportTargetRef(exportId))),
      );
      expect(sent.map((row) => row.recipientMembershipId)).toEqual([owner.membershipId]);
      const events = await withTenantTx(db(), owner, (tx) =>
        tx.select().from(domainEvents).where(eq(domainEvents.aggregateId, exportId)),
      );
      expect(events.map((event) => event.eventType)).toContain(ORGANIZATION_EXPORT_READY);
      expect(openWorkId).toBeDefined();
    });

    it('audits who took it', async () => {
      const { rows } = await su.query(
        `select actor_id from governance.audit_events
         where organization_id = $1 and action = 'organization_export.downloaded' and target_ref = $2`,
        [owner.organizationId, exportTargetRef(exportId)],
      );
      expect(rows.map((row: { actor_id: string }) => row.actor_id)).toContain(owner.membershipId);
    });

    it('answers the same when any step is asked again, and writes nothing', async () => {
      const service = worker(owner);
      const before = store.puts.length;
      for (const step of [
        await beginExport(workerDb(), service, { exportId }, deps),
        await exportNextBatch(workerDb(), store, service, { exportId }, deps),
        await finishExport(workerDb(), store, service, { exportId }, deps),
      ]) {
        expect(step.state).toBe('finished');
      }
      expect(store.puts.length).toBe(before);
    });
  });

  describe('a step tried again', () => {
    let owner: TenantContext;
    let store: MemoryStore;
    let exportId: string;

    beforeEach(async () => {
      owner = await newOrg();
      store = new MemoryStore();
      await createClient(db(), owner, { displayName: 'Same client name' });
      exportId = await request(owner);
      await beginExport(workerDb(), worker(owner), { exportId }, deps);
    });

    const partRows = () =>
      withTenantTx(db(), owner, (tx) =>
        tx
          .select()
          .from(organizationExportParts)
          .where(eq(organizationExportParts.exportId, exportId)),
      );

    it('says only that the store failed, and repeats nothing when tried again', async () => {
      store.failNextPut = true;
      const error = await exportNextBatch(
        workerDb(),
        store,
        worker(owner),
        { exportId },
        deps,
      ).catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ExportStoreUnavailable);
      expect(String((error as Error).message)).not.toContain('must not travel');
      expect(await partRows()).toEqual([]);

      const step = await exportNextBatch(workerDb(), store, worker(owner), { exportId }, deps);
      expect(step).toEqual({ state: 'continue', parts: 1, records: 1 });
      const rows = await partRows();
      expect(rows).toHaveLength(1);
      expect(sha256Hex(store.objects.get(rows[0]!.objectKey)!)).toBe(rows[0]!.sealedSha256);
    });

    it('keeps one part when the first try wrote its bytes and never recorded them', async () => {
      // An attempt that dies after the store took its bytes and before its transaction: the bytes, and no row.
      const dying: ObjectStore = {
        put: async (key, body) => {
          await store.put(key, body);
          throw new Error('died here');
        },
        get: (key) => store.get(key),
        delete: (key) => store.delete(key),
        exists: (key) => store.exists(key),
      };
      await expect(
        exportNextBatch(workerDb(), dying, worker(owner), { exportId }, deps),
      ).rejects.toBeInstanceOf(ExportStoreUnavailable);
      expect(store.exportKeys()).toHaveLength(1);
      expect(await partRows()).toEqual([]);

      const step = await exportNextBatch(workerDb(), store, worker(owner), { exportId }, deps);
      expect(step).toEqual({ state: 'continue', parts: 1, records: 1 });
      // The same place, so the same key, and what is stored is what was recorded.
      const rows = await partRows();
      expect(rows).toHaveLength(1);
      expect(store.exportKeys()).toEqual([rows[0]!.objectKey]);
      expect(sha256Hex(store.objects.get(rows[0]!.objectKey)!)).toBe(rows[0]!.sealedSha256);
    });

    it('moves on once per call, writing no path twice', async () => {
      const service = worker(owner);
      await exportNextBatch(workerDb(), store, service, { exportId }, deps);
      await exportNextBatch(workerDb(), store, service, { exportId }, deps);
      expect(new Set(store.puts).size).toBe(store.puts.length);
    });

    it('lets one of two attempts at the same step win', async () => {
      const service = worker(owner);
      const answers = await Promise.all([
        exportNextBatch(workerDb(), store, service, { exportId }, deps),
        exportNextBatch(workerDb(), store, service, { exportId }, deps),
      ]);
      expect(answers.every((answer) => answer.state === 'continue')).toBe(true);
      const rows = await partRows();
      const [row] = await withTenantTx(db(), owner, (tx) =>
        tx
          .select()
          .from(organizationExports)
          .where(
            and(
              eq(organizationExports.organizationId, owner.organizationId),
              eq(organizationExports.id, exportId),
            ),
          ),
      );
      expect(row?.partCount).toBe(rows.length);
    });

    it('finishes correctly after every step has been repeated', async () => {
      const service = worker(owner);
      let step = await exportNextBatch(workerDb(), store, service, { exportId }, deps);
      while (step.state === 'continue') {
        await exportNextBatch(workerDb(), store, service, { exportId }, deps);
        step = await exportNextBatch(workerDb(), store, service, { exportId }, deps);
      }
      step = await finishExport(workerDb(), store, service, { exportId }, deps);
      while (step.state === 'continue') {
        step = await finishExport(workerDb(), store, service, { exportId }, deps);
      }
      expect(step.state).toBe('finished');
      const { manifest } = await downloadAndOpen(owner, store, exportId);
      expect(manifest.sections.clients?.records).toBe(1);
    });
  });

  describe('bytes that are not what they should be', () => {
    let owner: TenantContext;
    let store: MemoryStore;
    let fileKey: string;
    let exportId: string;

    beforeEach(async () => {
      owner = await newOrg();
      store = new MemoryStore();
      const unit = await work(owner, 'Has a file');
      const { id } = await file(owner, store, unit.id, 'kept.txt');
      fileKey = `${owner.organizationId}/artifacts/${id}`;
      exportId = await request(owner);
    });

    it('stops with BYTES_CHANGED, and writes none of them', async () => {
      store.objects.set(fileKey, Buffer.from('bytes somebody changed'));
      expect(await drive(owner, store, exportId)).toEqual({
        state: 'failed',
        code: 'BYTES_CHANGED',
      });
      const view = await getOrganizationExport(db(), owner, exportId);
      expect(view).toMatchObject({ status: 'failed', failureCode: 'BYTES_CHANGED' });
      for (const key of store.exportKeys()) {
        expect(store.objects.get(key)!.toString('latin1')).not.toContain('somebody changed');
      }
    });

    it('stops with BYTES_MISSING', async () => {
      store.objects.delete(fileKey);
      expect(await drive(owner, store, exportId)).toEqual({
        state: 'failed',
        code: 'BYTES_MISSING',
      });
    });

    it('treats a store that cannot say as an outage, and tries again', async () => {
      const down: ObjectStore = {
        put: (key, body) => store.put(key, body),
        delete: (...args) => store.delete(...args),
        get: async () => {
          throw new Error('down');
        },
        exists: async () => {
          throw new Error('down');
        },
      };
      const service = worker(owner);
      await beginExport(workerDb(), service, { exportId }, deps);
      let failure: unknown;
      // Every section page before the files is its own batch, and each joined reader (M7 kinds
      // included) takes at least one, so the bound is generous. It stops at the first failure, and
      // a run that got past the files without one is caught by the assertion below.
      for (let i = 0; i < 500 && !failure; i += 1) {
        const step = await exportNextBatch(workerDb(), down, service, { exportId }, deps).catch(
          (caught: unknown) => {
            failure = caught;
            return null;
          },
        );
        if (step && step.state !== 'continue') break;
      }
      expect(failure).toBeInstanceOf(ExportStoreUnavailable);
      expect((await getOrganizationExport(db(), owner, exportId)).status).toBe('running');
    });
  });

  describe('a record that should not be there', () => {
    let owner: TenantContext;
    let store: MemoryStore;

    beforeEach(async () => {
      owner = await newOrg();
      store = new MemoryStore();
    });

    const usingClients = (records: readonly unknown[]): ExportDeps => ({
      ...deps,
      sections: [
        {
          section: 'clients',
          exportPage: async () => ({ recordKind: 'clients', records, nextCursor: null }),
          importPage: async () => ({ applied: 0 }),
        } satisfies PortabilitySection,
        ...SOURCE_PORTABILITY_SECTIONS.filter((section) => section.section !== 'clients').map(
          (section) => ({
            ...section,
            exportPage: async () => ({ recordKind: 'records', records: [], nextCursor: null }),
          }),
        ),
      ],
    });

    it.each([
      [
        'a restricted class',
        {
          kind: 'client',
          id: randomUUID(),
          display_name: 'CANARY-CLIENT',
          classification: 'restricted',
          created_at: new Date().toISOString(),
        },
      ],
      [
        'a field with no place in the schema',
        {
          kind: 'client',
          id: randomUUID(),
          display_name: 'CANARY-CLIENT',
          classification: 'internal',
          created_at: new Date().toISOString(),
          api_key: 'generated-test-value',
        },
      ],
      ['a kind nothing knows', { kind: 'secret', value: 'CANARY-CLIENT' }],
    ])('fails the export with RECORD_REFUSED for %s, writing nothing', async (_label, record) => {
      const exportId = await request(owner);
      const step = await drive(owner, store, exportId, usingClients([record]));
      expect(step).toEqual({ state: 'failed', code: 'RECORD_REFUSED' });
      expect(store.exportKeys()).toEqual([]);
      const view = await getOrganizationExport(db(), owner, exportId);
      expect(view).toMatchObject({ status: 'failed', failureCode: 'RECORD_REFUSED' });
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_NOT_READY',
      });
      // A code and nothing else, in the row and in the audit log.
      const { rows } = await su.query(
        'select * from sovereign.organization_exports where id = $1',
        [exportId],
      );
      expect(JSON.stringify(rows[0])).not.toContain('CANARY-CLIENT');
    });

    it('does not let a late failure undo a ready archive', async () => {
      const exportId = await request(owner);
      expect((await drive(owner, store, exportId)).state).toBe('finished');
      await failExport(workerDb(), worker(owner), { exportId, code: 'SECTION_FAILED' });
      expect((await getOrganizationExport(db(), owner, exportId)).status).toBe('ready');
    });

    it('refuses a failure code that is not on the list', async () => {
      const exportId = await request(owner);
      await expect(
        failExport(workerDb(), worker(owner), { exportId, code: 'because of TEXT' as never }),
      ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    });
  });

  describe('a deletion', () => {
    const NAME = `deleted-during-${randomUUID()}.txt`;
    const BYTES = `deleted-bytes-${randomUUID()}`;
    let owner: TenantContext;
    let store: MemoryStore;
    let unitId: string;
    let fileId: string;
    let exportId: string;

    beforeEach(async () => {
      owner = await newOrg();
      store = new MemoryStore();
      const unit = await work(owner, 'Has a file');
      unitId = unit.id;
      fileId = (await file(owner, store, unit.id, NAME, BYTES)).id;
      await file(owner, store, unit.id, 'stays.txt');
      exportId = await request(owner);
    });

    const remove = () =>
      deleteArtifact(db(), store, owner, { workUnitId: unitId, artifactId: fileId });

    it('after the archive was made means no download, and upkeep takes the bytes', async () => {
      expect((await drive(owner, store, exportId)).state).toBe('finished');
      expect((await getOrganizationExport(db(), owner, exportId)).downloadable).toBe(true);
      await remove();
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_SUPERSEDED',
      });
      expect((await getOrganizationExport(db(), owner, exportId)).downloadable).toBe(false);

      expect(await purgeExpiredExports(workerDb(), store, worker(owner), new Date())).toBe(1);
      expect(store.exportKeys()).toEqual([]);
      expect((await getOrganizationExport(db(), owner, exportId)).status).toBe('expired');
    });

    it('in flight when the tombstones were read is still caught, by the count', async () => {
      expect((await drive(owner, store, exportId)).state).toBe('finished');
      // Written with an old time, as a deletion that committed late looks, or a ledger re-apply.
      // Bound to its tenant, as the 0303 epoch and 0508 birth triggers require; neither is bypassed.
      await inFixtureTenant(su, owner.organizationId, () =>
        su.query(
          `insert into platform.tombstones (organization_id, target_type, target_id, reason_code, created_at)
           values ($1, 'artifact', $2, 'USER_DELETED', '2020-01-01T00:00:00Z')`,
          [owner.organizationId, randomUUID()],
        ),
      );
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_SUPERSEDED',
      });
    });

    it('stops a download already under way', async () => {
      expect((await drive(owner, store, exportId)).state).toBe('finished');
      const archive = await openExportArchive(db(), store, owner, exportId);
      const reader = archive.chunks[Symbol.asyncIterator]();
      await reader.next();
      await remove();
      const read = async () => {
        for (;;) {
          const { done } = await reader.next();
          if (done) return;
        }
      };
      await expect(read()).rejects.toMatchObject({ code: 'EXPORT_SUPERSEDED' });
    });

    // A deletion while an export runs advances the tenant's export epoch (0303: the tombstone and
    // work.artifacts triggers), so the copy in progress is superseded and can never be downloaded;
    // a new export is required (docs/06-delivery/evidence/M6-portability-source-followup.md, item 4).
    // These cases used to expect the same copy to finish with the file left out. They now check that
    // the copy is refused and closed by the step that found it superseded, that upkeep then takes
    // every byte it wrote, and that the new export leaves the file out and lists its tombstone, which
    // is what each case was there to show.
    const supersededThenAgain = async (run: Promise<unknown>) => {
      await expect(run).rejects.toMatchObject({ code: 'EXPORT_SUPERSEDED' });
      const view = await getOrganizationExport(db(), owner, exportId);
      expect(view.downloadable).toBe(false);
      // Closed at once, with the code the workflow gives that answer. Superseded is not lost: nothing
      // reported a file as missing or changed.
      expect(view.status).toBe('failed');
      expect(view.failureCode).toBe('SECTION_FAILED');
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_NOT_READY',
      });
      // The tenant's one place for an export is free before the workflow has done anything.
      const again = await request(owner);
      // What the workflow then does with a step that answered EXPORT_SUPERSEDED
      // (portability-workflow.ts) changes nothing.
      await failExport(workerDb(), worker(owner), { exportId, code: 'SECTION_FAILED' });
      expect(await getOrganizationExport(db(), owner, exportId)).toMatchObject({
        status: 'failed',
        failureCode: 'SECTION_FAILED',
      });
      expect((await drive(owner, store, again)).state).toBe('finished');
      // Upkeep takes the superseded copy's bytes, the deleted file's sealed copy among them. Failed
      // is not expired, so it is not in the count.
      expect(await purgeExpiredExports(workerDb(), store, worker(owner), new Date())).toBe(0);
      const { rows } = await su.query(
        'select purged_at from sovereign.organization_exports where id = $1',
        [exportId],
      );
      expect(rows[0].purged_at).not.toBeNull();
      const opened = await downloadAndOpen(owner, store, again);
      expect(opened.parts.has(artifactPartPath(fileId))).toBe(false);
      expect(opened.manifest.parts.map((part) => part.path)).not.toContain(
        artifactPartPath(fileId),
      );
      expect(opened.text).not.toContain(NAME);
      expect(opened.text).not.toContain(BYTES);
      expect(recordsOf(opened, 'artifact').map((row) => row.name)).toEqual(['stays.txt']);
      expect(recordsOf(opened, 'tombstone').map((row) => row.target_id)).toContain(fileId);
      // Its sealed bytes have left the store too, and what is left is exactly what is listed.
      const expected = opened.manifest.parts.length + 1;
      expect(store.exportKeys()).toHaveLength(expected);
      for (const key of store.exportKeys()) expect(key).not.toContain(fileId);
      return { again, opened };
    };

    it('during the export supersedes it, and a new one leaves it absent and in the tombstones', async () => {
      // After every byte and every record about it has been written, before the tombstones are read.
      await supersededThenAgain(drive(owner, store, exportId, deps, remove));
    });

    it('while its sealed bytes are being written supersedes it, and upkeep still takes them', async () => {
      // The deletion lands while the store takes this file's sealed copy, so the step that wrote it is
      // superseded before its part row exists. Nothing but the export's own row can remember that copy.
      let removed = false;
      const racing: ObjectStore = {
        put: async (key, body) => {
          await store.put(key, body);
          if (key.includes(fileId) && !removed) {
            removed = true;
            await remove();
          }
        },
        delete: (...args) => store.delete(...args),
        exists: (...args) => store.exists(...args),
        get: (...args) => store.get(...args),
      };
      const service = worker(owner);
      const partPaths = async () =>
        (
          await withTenantTx(db(), owner, (tx) =>
            tx
              .select({ path: organizationExportParts.path })
              .from(organizationExportParts)
              .where(eq(organizationExportParts.exportId, exportId)),
          )
        ).map((part) => part.path);
      await supersededThenAgain(
        (async () => {
          let step = await beginExport(workerDb(), service, { exportId }, deps);
          try {
            while (step.state === 'continue') {
              step = await exportNextBatch(workerDb(), racing, service, { exportId }, deps);
            }
          } finally {
            // The orphan this case is about: the bytes are there, and no part row names them.
            expect(removed).toBe(true);
            expect(store.exportKeys().some((key) => key.includes(fileId))).toBe(true);
            expect(await partPaths()).not.toContain(artifactPartPath(fileId));
          }
          return step;
        })(),
      );
    });

    it('between the bytes and the records supersedes it, and a new one leaves no trace but the tombstone', async () => {
      const service = worker(owner);
      let step = await beginExport(workerDb(), service, { exportId }, deps);
      // Stop as soon as this file's bytes have been written.
      while (step.state === 'continue' && !store.puts.some((key) => key.includes(fileId))) {
        step = await exportNextBatch(workerDb(), store, service, { exportId }, deps);
      }
      expect(store.puts.some((key) => key.includes(fileId))).toBe(true);
      await remove();
      await supersededThenAgain(
        (async () => {
          while (step.state === 'continue') {
            step = await exportNextBatch(workerDb(), store, service, { exportId }, deps);
          }
          do {
            step = await finishExport(workerDb(), store, service, { exportId }, deps);
          } while (step.state === 'continue');
          return step;
        })(),
      );
    });

    it('during the bytes being read supersedes it, and is not reported as lost', async () => {
      const service = worker(owner);
      const racing: ObjectStore = {
        put: (key, body) => store.put(key, body),
        delete: (...args) => store.delete(...args),
        exists: (...args) => store.exists(...args),
        get: async (key) => {
          if (key.includes(fileId)) {
            await remove();
            throw new Error('gone');
          }
          return store.get(key);
        },
      };
      await supersededThenAgain(
        (async () => {
          let step = await beginExport(workerDb(), service, { exportId }, deps);
          while (step.state === 'continue') {
            step = await exportNextBatch(workerDb(), racing, service, { exportId }, deps);
          }
          return step;
        })(),
      );
    });
  });

  describe('an archive past its time', () => {
    let owner: TenantContext;
    let store: MemoryStore;
    let exportId: string;
    const longAgo = () => new Date(Date.now() - 48 * 60 * 60 * 1000);

    beforeEach(async () => {
      owner = await newOrg();
      store = new MemoryStore();
      const unit = await work(owner, 'Has a file');
      await file(owner, store, unit.id, 'kept.txt');
      exportId = await request(owner);
      expect((await drive(owner, store, exportId, { ...deps, now: longAgo })).state).toBe(
        'finished',
      );
    });

    it('cannot be downloaded, even before upkeep has been', async () => {
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_NOT_READY',
      });
      expect((await getOrganizationExport(db(), owner, exportId)).downloadable).toBe(false);
    });

    it('loses its bytes and keeps its row', async () => {
      // The tenant's own file objects. Sealed archive parts live under `artifacts/` inside the
      // export prefix too, and those are exactly what must go.
      const keptFiles = [...store.objects.keys()].filter((key) =>
        key.startsWith(`${owner.organizationId}/artifacts/`),
      );
      expect(keptFiles.length).toBeGreaterThan(0);
      expect(store.exportKeys().length).toBeGreaterThan(0);
      expect(await purgeExpiredExports(workerDb(), store, worker(owner), new Date())).toBe(1);
      expect(store.exportKeys()).toEqual([]);
      // Only the archive. The tenant's own files are not touched.
      for (const key of keptFiles) expect(store.objects.has(key)).toBe(true);

      const view = await getOrganizationExport(db(), owner, exportId);
      expect(view).toMatchObject({ status: 'expired', downloadable: false });
      expect(view.partCount).toBeGreaterThan(0);
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_NOT_READY',
      });
      const { rows } = await su.query(
        'select purged_at from sovereign.organization_exports where id = $1',
        [exportId],
      );
      expect(rows[0].purged_at).not.toBeNull();
    });

    it('is purged once, and leaves one still in date alone', async () => {
      const fresh = await request(owner);
      expect((await drive(owner, store, fresh)).state).toBe('finished');
      expect(await purgeExpiredExports(workerDb(), store, worker(owner), new Date())).toBe(1);
      expect(await purgeExpiredExports(workerDb(), store, worker(owner), new Date())).toBe(0);
      expect((await getOrganizationExport(db(), owner, fresh)).downloadable).toBe(true);
      await expect(downloadAndOpen(owner, store, fresh)).resolves.toBeDefined();
    });

    it('leaves another tenant’s archive alone', async () => {
      const other = await newOrg();
      const otherStore = store;
      const otherId = await request(other);
      expect((await drive(other, otherStore, otherId)).state).toBe('finished');
      expect(await purgeExpiredExports(workerDb(), store, worker(owner), new Date())).toBe(1);
      expect((await getOrganizationExport(db(), other, otherId)).downloadable).toBe(true);
      await expect(downloadAndOpen(other, otherStore, otherId)).resolves.toBeDefined();
    });

    it('keeps its row when the store will not answer, and tries at the next sweep', async () => {
      const down: ObjectStore = {
        put: (key, body) => store.put(key, body),
        get: (...args) => store.get(...args),
        exists: (...args) => store.exists(...args),
        delete: async () => {
          throw new Error('down');
        },
      };
      expect(await purgeExpiredExports(workerDb(), down, worker(owner), new Date())).toBe(0);
      expect((await getOrganizationExport(db(), owner, exportId)).status).toBe('ready');
      await expect(openExportArchive(db(), store, owner, exportId)).rejects.toMatchObject({
        code: 'EXPORT_NOT_READY',
      });
      expect(await purgeExpiredExports(workerDb(), store, worker(owner), new Date())).toBe(1);
    });
  });

  it('removes the partial bytes of a failed export, and its row stays failed', async () => {
    const owner = await newOrg();
    const store = new MemoryStore();
    await createClient(db(), owner, { displayName: 'Same client name' });
    const exportId = await request(owner);
    const service = worker(owner);
    await beginExport(workerDb(), service, { exportId }, deps);
    let step = await exportNextBatch(workerDb(), store, service, { exportId }, deps);
    while (step.state === 'continue' && store.exportKeys().length === 0) {
      step = await exportNextBatch(workerDb(), store, service, { exportId }, deps);
    }
    await failExport(workerDb(), service, { exportId, code: 'STORE_UNAVAILABLE' });
    expect(store.exportKeys().length).toBeGreaterThan(0);
    // Failed is not expired, so it is not in the count, and its bytes go all the same.
    expect(await purgeExpiredExports(workerDb(), store, service, new Date())).toBe(0);
    expect(store.exportKeys()).toEqual([]);
    expect((await getOrganizationExport(db(), owner, exportId)).status).toBe('failed');
  });

  it('leaves no bytes it noted and never recorded behind a ready archive', async () => {
    const owner = await newOrg();
    const store = new MemoryStore();
    await createClient(db(), owner, { displayName: 'Same client name' });
    const exportId = await request(owner);
    await beginExport(workerDb(), worker(owner), { exportId }, deps);
    // What a step leaves when it wrote a part's bytes and then never committed that part: the path
    // noted in the row before the write, the bytes in the store, and no part row.
    const stray = artifactPartPath(randomUUID());
    const strayKey = `${EXPORT_OBJECT_PREFIX}${owner.organizationId}/${exportId}/${stray}`;
    await store.put(strayKey, Buffer.from('sealed bytes no part row names'));
    await su.query(
      `update sovereign.organization_exports
         set progress = jsonb_set(progress, '{pendingPaths}', jsonb_build_array($2::text))
       where id = $1`,
      [exportId, stray],
    );
    expect((await drive(owner, store, exportId)).state).toBe('finished');
    expect(store.objects.has(strayKey)).toBe(false);
    const opened = await downloadAndOpen(owner, store, exportId);
    expect(opened.parts.has(stray)).toBe(false);
    expect(store.exportKeys()).toHaveLength(opened.manifest.parts.length + 1);
  });

  it('runs through its Activities, taking only IDs', async () => {
    const owner = await newOrg();
    const store = new MemoryStore();
    await createClient(db(), owner, { displayName: 'Same client name' });
    const exportId = await request(owner);
    const activities = createPortabilityActivities({
      database: workerDb(),
      store,
      exportDeps: deps,
    });
    const input = { organizationId: owner.organizationId, exportId };

    await expect(
      activities.beginOrganizationExport({ ...input, note: 'free text' } as typeof input),
    ).rejects.toThrow();

    let step = await activities.beginOrganizationExport(input);
    while (step.state === 'continue') step = await activities.exportOrganizationBatch(input);
    do step = await activities.finishOrganizationExport(input);
    while (step.state === 'continue');
    expect(step.state).toBe('finished');
    // Enums and counters, so nothing about a record can go through Temporal.
    expect(Object.keys(step).sort()).toEqual(['parts', 'records', 'state']);
    await expect(downloadAndOpen(owner, store, exportId)).resolves.toBeDefined();

    // A store outage is named for the workflow, and is left to retry.
    const second = await request(owner);
    store.failNextPut = true;
    const secondInput = { organizationId: owner.organizationId, exportId: second };
    await activities.beginOrganizationExport(secondInput);
    await expect(activities.exportOrganizationBatch(secondInput)).rejects.toMatchObject({
      type: 'STORE_UNAVAILABLE',
      nonRetryable: false,
    });
  });

  it('claims a row written directly like any other, with nothing to go on but its key', async () => {
    const owner = await newOrg();
    const store = new MemoryStore();
    const exportId = await seedExportRow(db(), owner, recipient);
    expect((await drive(owner, store, exportId)).state).toBe('finished');
    await expect(downloadAndOpen(owner, store, exportId)).resolves.toBeDefined();
  });

  it('keeps a connection identified by what the row says, and nothing it holds', async () => {
    const owner = await newOrg();
    const store = new MemoryStore();
    const connectionId = await seedConnection(db(), owner, {
      displayName: 'Same connection name',
      config: { region: 'canary-config-value' },
    });
    const exportId = await request(owner);
    expect((await drive(owner, store, exportId)).state).toBe('finished');
    const opened = await downloadAndOpen(owner, store, exportId);
    const [record] = recordsOf(opened, 'connection');
    expect(record?.id).toBe(connectionId);
    expect(opened.text).not.toContain('canary-config-value');
    const [row] = await withTenantTx(db(), owner, (tx) =>
      tx.select({ state: connections.state }).from(connections),
    );
    expect(row?.state).toBe('active');
  });
});

function edPublicKey() {
  return generateKeyPairSync('ed25519')
    .publicKey.export({ type: 'spki', format: 'der' })
    .toString('base64');
}
