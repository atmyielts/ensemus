import { updateSecurityPolicy } from '@ensemus/application/security-policy';
// Manual meeting notes through the real services, native sessions, forced RLS and consent triggers.
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { and, eq, sql } from 'drizzle-orm';
import {
  domainEvents,
  meetingConsentRecords,
  meetingNotes,
  meetingProviderApprovals,
  meetings,
  memberships,
  openAppDatabase,
  tombstones,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { ledgerKeyFor, serializeLedgerEntry } from '@ensemus/domain/tombstone-ledger';
import {
  addMeetingParticipant,
  approveMeetingProvider,
  listMeetingProviderTargets,
  listMeetingProviderApprovals,
  revokeMeetingProvider,
  createMeeting,
  disableMember,
  getMeeting,
  getMeetingSettings,
  importMeetingNotes,
  listMeetings,
  purgeMeetingContentInTx,
  recordMeetingConsent,
  reassignMeetingOrganizer,
  removeMeetingParticipant,
  countUnappliedTombstones,
  inspectTombstoneLedger,
  reapplyTombstoneLedger,
  updateMeetingSettings,
} from '@ensemus/application';
import {
  makePerson,
  makeTwoTenants,
  nativePersonContext,
  proveSecondFactor,
} from '../helpers/product';
import { urls } from '../helpers/stack';
import { seedConnection } from '../helpers/integrations';
import { seedActiveProfile, seedDraftProfile } from '../helpers/ai/fixtures';

const notice = 'generated-notice-v1';
const refused = (code: string) => expect.objectContaining({ code });
describe('manual meeting registration, consent and notes', () => {
  const app = openAppDatabase(urls.app());
  const worker = openAppDatabase(urls.worker());
  const agent = openAppDatabase(urls.agent());
  let pair: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext, admin: TenantContext, member: TenantContext, outsider: TenantContext;
  beforeAll(async () => {
    pair = await makeTwoTenants(app.db);
    owner = pair.a.owner.context;
    admin = pair.a.admin.context;
    member = pair.a.member.context;
    const person = await makePerson('meeting-outsider');
    await withTenantTx(app.db, owner, (tx) =>
      tx.insert(memberships).values({
        organizationId: owner.organizationId,
        userId: person.userId,
        role: 'member',
        status: 'active',
      }),
    );
    outsider = await nativePersonContext(app.db, person, owner.organizationId);
  });
  afterAll(async () => {
    await worker.close();
    await agent.close();
    await app.close();
  });
  async function enable() {
    const settings = await getMeetingSettings(app.db, owner);
    if (!settings.enabled || settings.noticeRef !== notice)
      await updateMeetingSettings(app.db, owner, {
        enabled: true,
        noticeRef: notice,
        expectedVersion: settings.version,
      });
  }
  async function meeting() {
    await enable();
    return createMeeting(app.db, owner, {
      title: `Private generated meeting ${randomUUID()}`,
      occurredAt: new Date(),
    });
  }
  async function granted() {
    const m = await meeting();
    await recordMeetingConsent(app.db, owner, {
      meetingId: m.id,
      participantId: m.participants[0]!.id,
      decision: 'granted',
      noticeRef: notice,
    });
    return getMeeting(app.db, owner, m.id);
  }
  it('starts off without a stored settings row and refuses creation', async () => {
    expect(await getMeetingSettings(app.db, owner)).toEqual({
      enabled: false,
      noticeRef: null,
      version: 1,
    });
    await expect(
      createMeeting(app.db, owner, { title: 'Generated', occurredAt: new Date() }),
    ).rejects.toEqual(refused('MEETINGS_NOT_ENABLED'));
  });
  it('requires an administrator, a notice and the current settings version', async () => {
    await expect(
      updateMeetingSettings(app.db, member, {
        enabled: true,
        noticeRef: notice,
        expectedVersion: 0,
      }),
    ).rejects.toEqual(refused('FORBIDDEN'));
    await expect(
      updateMeetingSettings(app.db, owner, { enabled: true, noticeRef: null, expectedVersion: 0 }),
    ).rejects.toEqual(refused('INVALID_INPUT'));
    await enable();
    await expect(
      updateMeetingSettings(app.db, admin, {
        enabled: false,
        noticeRef: notice,
        expectedVersion: 0,
      }),
    ).rejects.toEqual(refused('VERSION_CONFLICT'));
    expect((await getMeetingSettings(app.db, owner)).enabled).toBe(true);
  });
  it('records a scoped provider grant once per decision and denies other actors', async () => {
    const connection = await seedConnection(app.db, admin, {
      connectorType: 'meeting_notes_http',
      displayName: 'Generated tenant meeting notes',
    });
    const wrongKind = await seedConnection(app.db, admin);
    const anotherTenant = pair.b.owner.context;
    const foreign = await seedConnection(app.db, anotherTenant, {
      connectorType: 'meeting_notes_http',
    });
    const input = {
      kind: 'source' as const,
      connectionId: connection,
      maxClassification: 'internal' as const,
      termsRef: 'generated-approval-basis',
      expiresAt: new Date(Date.now() + 60_000),
    };
    await expect(approveMeetingProvider(app.db, member, input)).rejects.toEqual(
      refused('FORBIDDEN'),
    );
    await expect(listMeetingProviderTargets(app.db, member)).rejects.toEqual(refused('FORBIDDEN'));
    await expect(
      approveMeetingProvider(worker.db, createServiceContext(owner.organizationId), input),
    ).rejects.toEqual(refused('FORBIDDEN'));
    for (const connectionId of [wrongKind, foreign]) {
      await expect(
        approveMeetingProvider(app.db, admin, { ...input, connectionId }),
      ).rejects.toEqual(refused('NOT_FOUND'));
    }
    const draft = await seedDraftProfile(app.db, owner);
    await expect(
      approveMeetingProvider(app.db, owner, {
        kind: 'model',
        modelProfileId: draft,
        purposes: ['summarize'],
        maxClassification: 'internal',
        termsRef: input.termsRef,
        expiresAt: input.expiresAt,
      }),
    ).rejects.toEqual(refused('MODEL_PROFILE_NOT_ACTIVE'));

    // Both people are administrators. The caller cannot put the other person's name on a grant.
    await expect(
      withTenantTx(app.db, admin, (tx) =>
        tx.insert(meetingProviderApprovals).values({
          organizationId: owner.organizationId,
          kind: 'source',
          targetRef: 'connection:' + connection,
          purposes: ['import_notes'],
          maxClassification: 'internal',
          termsRef: input.termsRef,
          approvedByMembershipId: owner.membershipId,
          expiresAt: input.expiresAt,
        }),
      ),
    ).rejects.toMatchObject({ cause: { code: 'EN111' } });

    const approval = await approveMeetingProvider(app.db, admin, input);
    expect(approval).toMatchObject({
      approvedByMembershipId: admin.membershipId,
      targetRef: 'connection:' + connection,
      purposes: ['import_notes'],
      revokedAt: null,
    });
    await expect(listMeetingProviderApprovals(app.db, anotherTenant)).resolves.toEqual([]);
    await expect(
      revokeMeetingProvider(app.db, anotherTenant, { providerApprovalId: approval.id }),
    ).rejects.toEqual(refused('NOT_FOUND'));
    await revokeMeetingProvider(app.db, owner, { providerApprovalId: approval.id });
    await revokeMeetingProvider(app.db, owner, { providerApprovalId: approval.id });
    const [record] = await listMeetingProviderApprovals(app.db, owner);
    expect(record?.revokedAt).toEqual(expect.any(Date));
    const events = await withTenantTx(app.db, owner, (tx) =>
      tx
        .select({ kind: domainEvents.eventType, payload: domainEvents.payload })
        .from(domainEvents)
        .where(eq(domainEvents.aggregateId, approval.id))
        .orderBy(domainEvents.aggregateVersion),
    );
    expect(events).toEqual([
      { kind: 'meeting.provider_approved', payload: { provider_approval_id: approval.id } },
      { kind: 'meeting.provider_revoked', payload: { provider_approval_id: approval.id } },
    ]);
  });
  it('approves the named active model with only the selected purposes', async () => {
    await proveSecondFactor(pair.a.owner);
    const id = await seedActiveProfile(app.db, agent.db, owner);
    const approval = await approveMeetingProvider(app.db, owner, {
      kind: 'model',
      modelProfileId: id,
      purposes: ['extract_items'],
      maxClassification: 'internal',
      termsRef: 'generated-model-basis',
      expiresAt: new Date(Date.now() + 60_000),
    });
    expect(approval).toMatchObject({
      kind: 'model',
      targetRef: 'model_profile:' + id,
      purposes: ['extract_items'],
    });
    const targets = await listMeetingProviderTargets(app.db, owner);
    expect(targets.models).toContainEqual(expect.objectContaining({ id, status: 'active' }));
  });
  it('automatically lists the organizer, with confidential content and pending consent', async () => {
    const m = await meeting();
    expect(m).toMatchObject({
      classification: 'confidential',
      status: 'open',
      sourceKind: 'manual',
      consent: 'pending',
      version: 1,
      currentNotes: null,
    });
    expect(m.participants).toHaveLength(1);
    expect(m.participants[0]).toMatchObject({
      kind: 'member',
      membershipId: owner.membershipId,
      decision: null,
    });
  });
  it('normalizes capitalized IDs before checking duplicate or member participants', async () => {
    const m = await meeting();
    await expect(
      addMeetingParticipant(app.db, owner, {
        meetingId: m.id.toUpperCase(),
        expectedVersion: m.version,
        participant: { kind: 'member', membershipId: owner.membershipId.toUpperCase() },
      }),
    ).rejects.toEqual(refused('INVALID_STATE'));
    await addMeetingParticipant(app.db, owner, {
      meetingId: m.id.toUpperCase(),
      expectedVersion: m.version,
      participant: { kind: 'member', membershipId: member.membershipId.toUpperCase() },
    });
    const detail = await getMeeting(app.db, owner, m.id.toUpperCase());
    expect(detail.participants).toHaveLength(2);
    expect(detail.participants.find((p) => p.membershipId === member.membershipId)).toBeDefined();
  });

  it('reveals no title, notes or participants to an administrator outside the room', async () => {
    const m = await granted();
    await importMeetingNotes(app.db, owner, {
      meetingId: m.id,
      text: 'GENERATED_PRIVATE_NOTE_CANARY',
    });
    const view = await getMeeting(app.db, admin, m.id);
    expect(view).toMatchObject({
      title: null,
      participants: [],
      currentNotes: null,
      consent: 'complete',
    });
    expect(JSON.stringify(view)).not.toContain('GENERATED_PRIVATE_NOTE_CANARY');
    expect(JSON.stringify(view)).not.toContain(m.title!);
    const list = await listMeetings(app.db, admin, {});
    expect(list.items.find((row) => row.id === m.id)?.title).toBeNull();
  });
  it('answers not found for a same-company nonparticipant and another tenant', async () => {
    const m = await meeting();
    for (const who of [outsider, pair.b.owner.context]) {
      await expect(getMeeting(app.db, who, m.id)).rejects.toEqual(refused('NOT_FOUND'));
      expect((await listMeetings(app.db, who, {})).items.some((row) => row.id === m.id)).toBe(
        false,
      );
    }
  });
  it('lets each member answer only for themselves and checks the current notice', async () => {
    const m = await meeting();
    const p = await addMeetingParticipant(app.db, owner, {
      meetingId: m.id,
      expectedVersion: m.version,
      participant: { kind: 'member', membershipId: member.membershipId },
    });
    await expect(
      recordMeetingConsent(app.db, owner, {
        meetingId: m.id,
        participantId: p.id,
        decision: 'granted',
        noticeRef: notice,
      }),
    ).rejects.toEqual(refused('CONSENT_NOT_YOURS'));
    await expect(
      recordMeetingConsent(app.db, member, {
        meetingId: m.id,
        participantId: p.id,
        decision: 'granted',
        noticeRef: 'stale-notice',
      }),
    ).rejects.toEqual(refused('CONSENT_NOTICE_NOT_CURRENT'));
    expect(
      await recordMeetingConsent(app.db, member, {
        meetingId: m.id,
        participantId: p.id,
        decision: 'granted',
        noticeRef: notice,
      }),
    ).toMatchObject({ consent: 'pending' });
  });
  it('asks everyone again when the notice changes, and stops until they agree (RC2 finding 4)', async () => {
    const m = await meeting();
    const p = await addMeetingParticipant(app.db, owner, {
      meetingId: m.id,
      expectedVersion: m.version,
      participant: { kind: 'member', membershipId: member.membershipId },
    });
    const agree = (who: TenantContext, participantId: string, noticeRef: string) =>
      recordMeetingConsent(app.db, who, {
        meetingId: m.id,
        participantId,
        decision: 'granted',
        noticeRef,
      });
    await agree(owner, m.participants[0]!.id, notice);
    expect(await agree(member, p.id, notice)).toMatchObject({ consent: 'complete' });
    await importMeetingNotes(app.db, owner, { meetingId: m.id, text: 'Generated agreed notes' });

    const changed = `changed-notice-${randomUUID()}`;
    const before = await getMeetingSettings(app.db, owner);
    await updateMeetingSettings(app.db, owner, {
      enabled: true,
      noticeRef: changed,
      expectedVersion: before.version,
    });
    try {
      const complete = () =>
        withTenantTx(app.db, owner, async (tx) => {
          const { rows } = await tx.execute<{ ok: boolean }>(
            sql`select meetings.consent_complete(${owner.organizationId}::uuid, ${m.id}::uuid) as ok`,
          );
          return rows[0]?.ok;
        });
      expect(await complete()).toBe(false);
      const asked = await getMeeting(app.db, member, m.id);
      expect(asked.consent).toBe('pending');
      expect(asked.participants.map((row) => [row.decision, row.noticeCurrent])).toEqual([
        ['granted', false],
        ['granted', false],
      ]);
      await expect(
        importMeetingNotes(app.db, owner, { meetingId: m.id, text: 'Generated later notes' }),
      ).rejects.toEqual(refused('CONSENT_INCOMPLETE'));
      const told = await withTenantTx(app.db, member, async (tx) =>
        tx.execute(sql`select 1 from platform.notifications
          where recipient_membership_id = ${member.membershipId}
            and kind = 'meeting.consent_requested' and target_ref = ${`meeting:${m.id}`}`),
      );
      // Once when added to the meeting, and once more now.
      expect(told.rows).toHaveLength(2);
      await agree(owner, m.participants[0]!.id, changed);
      expect(await complete()).toBe(false);
      expect(await agree(member, p.id, changed)).toMatchObject({ consent: 'complete' });
      expect(await complete()).toBe(true);
    } finally {
      await enable();
    }
  });
  it("records an outside answer as the organizer's attestation, never another member's", async () => {
    const m = await meeting();
    const p = await addMeetingParticipant(app.db, owner, {
      meetingId: m.id,
      expectedVersion: m.version,
      participant: { kind: 'external', label: 'Generated outside participant' },
    });
    await expect(
      recordMeetingConsent(app.db, member, {
        meetingId: m.id,
        participantId: p.id,
        decision: 'granted',
        noticeRef: notice,
      }),
    ).rejects.toEqual(refused('NOT_FOUND'));
    await recordMeetingConsent(app.db, owner, {
      meetingId: m.id,
      participantId: p.id,
      decision: 'granted',
      noticeRef: notice,
    });
    expect(
      (await getMeeting(app.db, owner, m.id)).participants.find((row) => row.id === p.id),
    ).toMatchObject({ basis: 'attested', decision: 'granted' });
  });
  it('refuses notes until everyone agrees, appends versions and freezes the participant list', async () => {
    const m = await meeting();
    await expect(
      importMeetingNotes(app.db, owner, { meetingId: m.id, text: 'not admitted' }),
    ).rejects.toEqual(refused('CONSENT_INCOMPLETE'));
    await recordMeetingConsent(app.db, owner, {
      meetingId: m.id,
      participantId: m.participants[0]!.id,
      decision: 'granted',
      noticeRef: notice,
    });
    expect(
      await importMeetingNotes(app.db, owner, {
        meetingId: m.id,
        text: 'Generated notes version one',
      }),
    ).toMatchObject({ version: 1 });
    expect(
      await importMeetingNotes(app.db, owner, {
        meetingId: m.id,
        text: 'Generated notes version two',
      }),
    ).toMatchObject({ version: 2 });
    const current = await getMeeting(app.db, owner, m.id);
    expect(current.currentNotes?.text).toBe('Generated notes version two');
    await expect(
      addMeetingParticipant(app.db, owner, {
        meetingId: m.id,
        expectedVersion: current.version,
        participant: { kind: 'external', label: 'Too late' },
      }),
    ).rejects.toEqual(refused('MEETING_PARTICIPANTS_FROZEN'));
  });
  it('does not accept notes or participant changes from an administrator who was not there', async () => {
    const m = await granted();
    await expect(
      importMeetingNotes(app.db, admin, { meetingId: m.id, text: 'Forbidden' }),
    ).rejects.toEqual(refused('FORBIDDEN'));
    await expect(
      addMeetingParticipant(app.db, admin, {
        meetingId: m.id,
        expectedVersion: m.version,
        participant: { kind: 'member', membershipId: admin.membershipId },
      }),
    ).rejects.toEqual(refused('FORBIDDEN'));
  });
  it('bounds note bytes independently of character count and validates meeting inputs', async () => {
    const m = await granted();
    await expect(
      importMeetingNotes(app.db, owner, { meetingId: m.id, text: '\u00e9'.repeat(262145) }),
    ).rejects.toEqual(refused('INVALID_INPUT'));
    await expect(
      createMeeting(app.db, owner, { title: '', occurredAt: new Date() }),
    ).rejects.toEqual(refused('INVALID_INPUT'));
    await expect(
      createMeeting(app.db, owner, { title: 'Generated', occurredAt: new Date('invalid') }),
    ).rejects.toEqual(refused('INVALID_INPUT'));
  });
  it('rejects foreign participants, stale meeting versions and removal of the organizer', async () => {
    const m = await meeting();
    await expect(
      addMeetingParticipant(app.db, owner, {
        meetingId: m.id,
        expectedVersion: m.version,
        participant: { kind: 'member', membershipId: pair.b.member.context.membershipId },
      }),
    ).rejects.toEqual(refused('NOT_FOUND'));
    await expect(
      addMeetingParticipant(app.db, owner, {
        meetingId: m.id,
        expectedVersion: 0,
        participant: { kind: 'external', label: 'Generated' },
      }),
    ).rejects.toEqual(refused('VERSION_CONFLICT'));
    await expect(
      removeMeetingParticipant(app.db, owner, {
        meetingId: m.id,
        participantId: m.participants[0]!.id,
        expectedVersion: m.version,
      }),
    ).rejects.toEqual(refused('INVALID_STATE'));
  });
  it('removes an unanswered outside participant before notes and advances the meeting version', async () => {
    const m = await meeting();
    const p = await addMeetingParticipant(app.db, owner, {
      meetingId: m.id,
      expectedVersion: m.version,
      participant: { kind: 'external', label: 'Generated' },
    });
    const added = await getMeeting(app.db, owner, m.id);
    await removeMeetingParticipant(app.db, owner, {
      meetingId: m.id,
      participantId: p.id,
      expectedVersion: added.version,
    });
    expect((await getMeeting(app.db, owner, m.id)).version).toBe(added.version + 1);
    expect((await getMeeting(app.db, owner, m.id)).participants).toHaveLength(1);
  });
  it('purges every note in the same withdrawal transaction and refuses any resurrection', async () => {
    const m = await granted();
    await importMeetingNotes(app.db, owner, {
      meetingId: m.id,
      text: 'GENERATED_PURGE_CANARY_ONE',
    });
    await importMeetingNotes(app.db, owner, {
      meetingId: m.id,
      text: 'GENERATED_PURGE_CANARY_TWO',
    });
    expect(
      await recordMeetingConsent(app.db, owner, {
        meetingId: m.id,
        participantId: m.participants[0]!.id,
        decision: 'withdrawn',
        noticeRef: notice,
      }),
    ).toEqual({ consent: 'withdrawn', status: 'purged' });
    const purged = await getMeeting(app.db, owner, m.id);
    expect(purged).toMatchObject({ status: 'purged', title: 'Removed' });
    expect(purged.currentNotes?.text ?? null).toBeNull();
    const facts = await withTenantTx(app.db, owner, async (tx) => ({
      notes: await tx.select().from(meetingNotes).where(eq(meetingNotes.meetingId, m.id)),
      tombstones: await tx
        .select()
        .from(tombstones)
        .where(and(eq(tombstones.targetType, 'meeting'), eq(tombstones.targetId, m.id))),
      events: await tx.select().from(domainEvents).where(eq(domainEvents.aggregateId, m.id)),
      consents: await tx
        .select()
        .from(meetingConsentRecords)
        .where(eq(meetingConsentRecords.meetingId, m.id)),
    }));
    expect(facts.notes).toHaveLength(2);
    expect(facts.notes.every((row) => row.body === null && row.purgedAt !== null)).toBe(true);
    expect(facts.tombstones).toHaveLength(1);
    expect(facts.consents).toHaveLength(2);
    expect(facts.events.map((row) => row.eventType)).toContain('tombstone.recorded');
    expect(JSON.stringify(facts.events)).not.toContain('GENERATED_PURGE_CANARY');
    await expect(
      importMeetingNotes(app.db, owner, { meetingId: m.id, text: 'Resurrect' }),
    ).rejects.toEqual(refused('MEETING_PURGED'));
  });
  it('rolls a purge back in full on a caller transaction failure', async () => {
    const m = await granted();
    await importMeetingNotes(app.db, owner, { meetingId: m.id, text: 'Generated still present' });
    await expect(
      withTenantTx(app.db, owner, async (tx) => {
        await tx.insert(meetingConsentRecords).values({
          organizationId: owner.organizationId,
          meetingId: m.id,
          participantId: m.participants[0]!.id,
          decision: 'withdrawn',
          basis: 'self',
          noticeRef: notice,
          recordedByMembershipId: owner.membershipId,
        });
        await purgeMeetingContentInTx(tx, owner, {
          meetingId: m.id,
          reasonCode: 'CONSENT_WITHDRAWN',
        });
        throw new Error('GENERATED_TRANSACTION_ABORT');
      }),
    ).rejects.toThrow('GENERATED_TRANSACTION_ABORT');
    expect((await getMeeting(app.db, owner, m.id)).currentNotes?.text).toBe(
      'Generated still present',
    );
  });
  it('allows withdrawal after an administrator switches meetings off', async () => {
    const m = await granted();
    await importMeetingNotes(app.db, owner, {
      meetingId: m.id,
      text: 'Generated withdraw after disabling',
    });
    const settings = await getMeetingSettings(app.db, owner);
    await updateMeetingSettings(app.db, owner, {
      enabled: false,
      noticeRef: notice,
      expectedVersion: settings.version,
    });
    try {
      expect(
        await recordMeetingConsent(app.db, owner, {
          meetingId: m.id,
          participantId: m.participants[0]!.id,
          decision: 'withdrawn',
          noticeRef: notice,
        }),
      ).toMatchObject({ status: 'purged' });
    } finally {
      await enable();
    }
  });
  it('reapplies an external meeting tombstone after a restore, without an artifact deletion', async () => {
    const m = await granted();
    await importMeetingNotes(app.db, owner, {
      meetingId: m.id,
      text: 'Generated restored notes must disappear',
    });
    const entry = {
      organizationId: owner.organizationId,
      targetType: 'meeting',
      targetId: m.id,
      deletedAt: new Date(),
    };
    const key = ledgerKeyFor(entry);
    const store = {
      async *listPages(prefix: string) {
        if (key.startsWith(prefix)) yield [key];
      },
      async get() {
        return serializeLedgerEntry(entry);
      },
      async exists() {
        return false;
      },
      async put() {
        throw new Error('NOT_AN_ARTIFACT');
      },
      async delete() {
        throw new Error('NOT_AN_ARTIFACT');
      },
    };
    expect(await countUnappliedTombstones(app.db, store, owner)).toBe(1);
    // A report names it, and leaves the notes where they are.
    const named: string[] = [];
    const inspect = () =>
      inspectTombstoneLedger(worker.db, store, createServiceContext, undefined, {
        onToApply: (found) => named.push(found.targetId),
      });
    expect(await inspect()).toMatchObject({ tombstonesAdded: 1, toApply: 1, failed: 0 });
    expect(named).toEqual([m.id]);
    expect((await getMeeting(app.db, owner, m.id)).currentNotes?.text).toContain('disappear');
    const result = await reapplyTombstoneLedger(worker.db, store, createServiceContext);
    expect(result).toMatchObject({
      entries: 1,
      tombstonesAdded: 1,
      artifactsRemoved: 0,
      bytesRemoved: 0,
      failed: 0,
    });
    expect((await getMeeting(app.db, owner, m.id)).currentNotes?.text ?? null).toBeNull();
    expect(await countUnappliedTombstones(app.db, store, owner)).toBe(0);
    expect(await reapplyTombstoneLedger(worker.db, store, createServiceContext)).toMatchObject({
      tombstonesAdded: 0,
      failed: 0,
    });
    expect(await inspect()).toMatchObject({ toApply: 0, failed: 0 });
  });

  it('applies the current company MFA policy to meeting administration for an admin', async () => {
    const fresh = await makeTwoTenants(app.db);
    await proveSecondFactor(fresh.a.owner);
    await updateSecurityPolicy(
      app.db,
      fresh.a.owner.context,
      { sessionId: fresh.a.owner.sessionId },
      {
        expectedVersion: 1,
        mfaForAdministration: true,
        mfaMaxAgeSeconds: 900,
        ssoEnforcement: 'optional',
      },
    );
    const input = { enabled: true, noticeRef: notice, expectedVersion: 1 };
    await expect(updateMeetingSettings(app.db, fresh.a.admin.context, input)).rejects.toMatchObject(
      { code: 'MFA_REQUIRED' },
    );
    await proveSecondFactor(fresh.a.admin);
    expect(await updateMeetingSettings(app.db, fresh.a.admin.context, input)).toMatchObject({
      enabled: true,
    });
  });

  it('hands a former organizer’s meeting to a listed member without widening room access', async () => {
    const fresh = await makeTwoTenants(app.db);
    const owner = fresh.a.owner.context;
    const admin = fresh.a.admin.context;
    const former = fresh.a.member.context;
    await updateMeetingSettings(app.db, owner, {
      enabled: true,
      noticeRef: notice,
      expectedVersion: 1,
    });
    const first = await createMeeting(app.db, former, {
      title: 'PRIVATE_HANDOFF_TITLE',
      occurredAt: new Date(),
    });
    const next = await addMeetingParticipant(app.db, former, {
      meetingId: first.id,
      expectedVersion: first.version,
      participant: { kind: 'member', membershipId: owner.membershipId },
    });
    for (const [actor, participantId] of [
      [former, first.participants[0]!.id],
      [owner, next.id],
    ] as const)
      await recordMeetingConsent(app.db, actor, {
        meetingId: first.id,
        participantId,
        decision: 'granted',
        noticeRef: notice,
      });
    await importMeetingNotes(app.db, former, {
      meetingId: first.id,
      text: 'PRIVATE_HANDOFF_NOTES',
    });
    const before = await getMeeting(app.db, admin, first.id);
    const input = {
      meetingId: before.id,
      expectedVersion: before.version,
      organizerMembershipId: owner.membershipId,
    };
    await expect(reassignMeetingOrganizer(app.db, admin, input)).rejects.toEqual(
      refused('INVALID_STATE'),
    );
    await expect(reassignMeetingOrganizer(app.db, former, input)).rejects.toEqual(
      refused('FORBIDDEN'),
    );
    await expect(reassignMeetingOrganizer(app.db, fresh.b.admin.context, input)).rejects.toEqual(
      refused('NOT_FOUND'),
    );
    await expect(
      reassignMeetingOrganizer(app.db, createServiceContext(owner.organizationId), input),
    ).rejects.toEqual(refused('FORBIDDEN'));

    await disableMember(app.db, owner, { membershipId: former.membershipId });
    await expect(
      reassignMeetingOrganizer(app.db, admin, {
        ...input,
        organizerMembershipId: admin.membershipId,
      }),
    ).rejects.toEqual(refused('INVALID_STATE'));
    await expect(
      reassignMeetingOrganizer(app.db, admin, {
        ...input,
        organizerMembershipId: fresh.b.owner.context.membershipId,
      }),
    ).rejects.toEqual(refused('INVALID_STATE'));
    await expect(
      withTenantTx(worker.db, createServiceContext(owner.organizationId), (tx) =>
        tx
          .update(meetings)
          .set({ organizerMembershipId: owner.membershipId, version: before.version + 1 })
          .where(eq(meetings.id, first.id)),
      ),
    ).rejects.toMatchObject({ cause: { code: 'EN405' } });

    await proveSecondFactor(fresh.a.owner);
    await updateSecurityPolicy(
      app.db,
      owner,
      { sessionId: fresh.a.owner.sessionId },
      {
        expectedVersion: 1,
        mfaForAdministration: true,
        mfaMaxAgeSeconds: 900,
        ssoEnforcement: 'optional',
      },
    );
    await expect(reassignMeetingOrganizer(app.db, admin, input)).rejects.toEqual(
      refused('MFA_REQUIRED'),
    );
    await proveSecondFactor(fresh.a.admin);
    const outcomes = await Promise.allSettled([
      reassignMeetingOrganizer(app.db, admin, input),
      reassignMeetingOrganizer(app.db, admin, input),
    ]);
    const denied = outcomes.filter((result) => result.status === 'rejected');
    expect(denied).toHaveLength(1);
    expect(denied[0]?.reason).toEqual(refused('VERSION_CONFLICT'));

    expect(await getMeeting(app.db, admin, first.id)).toEqual({
      ...before,
      organizerMembershipId: owner.membershipId,
      version: before.version + 1,
      title: null,
      currentNotes: null,
      participants: [],
    });
    const after = await getMeeting(app.db, owner, first.id);
    expect(after.currentNotes?.text).toBe('PRIVATE_HANDOFF_NOTES');
    expect(after.consent).toBe('complete');
    expect(after.participants.map((participant) => participant.id)).toEqual([
      first.participants[0]!.id,
      next.id,
    ]);
    await expect(
      importMeetingNotes(app.db, owner, {
        meetingId: first.id,
        text: 'New version by the new organizer',
      }),
    ).resolves.toMatchObject({ version: 2 });
  });

  it("refuses service callers even if they supply a valid person's IDs", async () => {
    const service = createServiceContext(owner.organizationId);
    for (const run of [
      () => getMeetingSettings(app.db, service),
      () => listMeetings(app.db, service, {}),
      () => createMeeting(app.db, service, { title: 'Generated', occurredAt: new Date() }),
    ])
      await expect(run()).rejects.toEqual(refused('FORBIDDEN'));
  });
});
