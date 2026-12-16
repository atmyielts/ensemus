// 0810 to 0812: the pages behind clients, projects, people and teams, and who someone reports to.
// Two organizations hold the same names throughout, and one member loses access part-way.
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { and, eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  addTeamMember,
  AppError,
  createClient,
  createProject,
  createTeam,
  createWorkUnit,
  decideApproval,
  deleteTeam,
  disableMember,
  getClientPage,
  getPersonPage,
  getProjectPage,
  getTeamPage,
  getWorkUnit,
  listClients,
  listDirectory,
  listProjects,
  listTeams,
  previewClientChange,
  previewProjectMove,
  renameTeam,
  requestWorkReview,
  setClientArchived,
  setClientReaders,
  setMemberManager,
  setProjectArchived,
  transitionWorkUnit,
  updateClient,
  updateProject,
} from '@ensemus/application';
import { createObjectRecord, createObjectType } from '@ensemus/application/custom-objects';
import { searchCompany } from '@ensemus/application/knowledge/company-search';
import { proposeFact } from '@ensemus/application/knowledge/facts';
import { linkNodes } from '@ensemus/application/knowledge/graph';
import {
  advanceProcessRun,
  getProcessRun,
  startProcessRun,
} from '@ensemus/application/process-runs';
import { createRuntimeProductPorts } from '@ensemus/application/product-runtime';
import {
  approvals,
  auditEvents,
  clients,
  connections,
  directoryGroups,
  knowledgeSourceGrants,
  memberships,
  notifications,
  openAppDatabase,
  projects,
  teams,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext, createServiceContext } from '@ensemus/database/service';
import type { ProcessGraph } from '@ensemus/domain/process-spec';
import { pgCode } from '../../packages/application/src/errors';
import { knowledgeCanary, seedSearchableSource } from '../helpers/knowledge';
import { makeTwoTenants, proveSecondFactor } from '../helpers/product';
import { publishReviewedProcess } from '../helpers/studio';
import { urls } from '../helpers/stack';
import { openTieredAppDatabase } from '../helpers/tiered-database';

type Tenants = Awaited<ReturnType<typeof makeTwoTenants>>;
const NOT_FOUND = new AppError('NOT_FOUND');
const code = (value: ConstructorParameters<typeof AppError>[0]) => new AppError(value);
const refusal = (operation: Promise<unknown>) => operation.then(() => null, pgCode);

describe('clients, projects, people and teams have pages that hold their rules', () => {
  let database: ReturnType<typeof openTieredAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let auth: pg.Client;
  let t: Tenants;
  let owner: TenantContext, admin: TenantContext, member: TenantContext, foreign: TenantContext;

  beforeAll(async () => {
    database = openTieredAppDatabase();
    worker = openAppDatabase(urls.worker());
    auth = new pg.Client({ connectionString: urls.auth() });
    await auth.connect();
    t = await makeTwoTenants(database.db);
    owner = t.a.owner.context;
    admin = t.a.admin.context;
    member = t.a.member.context;
    foreign = t.b.owner.context;
  });
  afterAll(async () => {
    await auth?.end();
    await worker?.close();
    await database?.close();
  });

  const newClient = async (classification = 'internal', context = owner, displayName?: string) => {
    const row = await createClient(database.db, context, {
      displayName: displayName ?? knowledgeCanary('Client'),
      classification,
    });
    if (!row) throw new Error('TEST_CLIENT_MISSING');
    return row;
  };
  const newProject = async (clientId: string | null, context = owner, name?: string) => {
    const row = await createProject(database.db, context, {
      name: name ?? knowledgeCanary('Project'),
      ...(clientId ? { clientId } : {}),
    });
    if (!row) throw new Error('TEST_PROJECT_MISSING');
    return row;
  };
  const audited = (context: TenantContext, targetRef: string) =>
    withTenantTx(database.db, context, (tx) =>
      tx
        .select({ action: auditEvents.action })
        .from(auditEvents)
        .where(eq(auditEvents.targetRef, targetRef))
        .orderBy(auditEvents.occurredAt),
    ).then((rows) => rows.map((row) => row.action));
  const stop = (context: TenantContext, id: string) =>
    transitionWorkUnit(database.db, context, { id, expectedVersion: 1, to: 'cancelled' });

  describe('a client nobody told you about', () => {
    it('is missing in every way, for a colleague, an administrator and another company alike', async () => {
      const name = knowledgeCanary('Same');
      const hidden = await newClient('restricted', owner, name);
      const elsewhere = await newClient('internal', foreign, name);
      const project = await newProject(hidden.id, owner, name);
      const never = randomUUID();

      for (const person of [member, admin, foreign]) {
        // The same refusal for one that is hidden and one that never was: code, words and all.
        for (const id of [hidden.id, never, 'not-an-id']) {
          await expect(getClientPage(database.db, person, id)).rejects.toEqual(NOT_FOUND);
          await expect(
            previewClientChange(database.db, person, { clientId: id, classification: 'internal' }),
          ).rejects.toEqual(NOT_FOUND);
          await expect(
            updateClient(database.db, person, {
              clientId: id,
              expectedVersion: 1,
              displayName: 'Taken',
            }),
          ).rejects.toEqual(NOT_FOUND);
          await expect(
            setClientArchived(database.db, person, {
              clientId: id,
              expectedVersion: 1,
              archived: true,
            }),
          ).rejects.toEqual(NOT_FOUND);
        }
        for (const id of [project.id, never]) {
          await expect(getProjectPage(database.db, person, id)).rejects.toEqual(NOT_FOUND);
          await expect(
            updateProject(database.db, person, { projectId: id, expectedVersion: 1, name: 'Mine' }),
          ).rejects.toEqual(NOT_FOUND);
          await expect(
            setProjectArchived(database.db, person, {
              projectId: id,
              expectedVersion: 1,
              archived: true,
            }),
          ).rejects.toEqual(NOT_FOUND);
        }
        for (const archived of ['exclude', 'only', 'include'] as const) {
          expect(
            (await listClients(database.db, person, { archived })).some(
              (row) => row.id === hidden.id,
            ),
          ).toBe(false);
          expect(
            (await listProjects(database.db, person, { archived })).some(
              (row) => row.id === project.id,
            ),
          ).toBe(false);
        }
      }
      // Two companies, one name: each finds its own and nothing of the other's.
      expect(await searchCompany(database.db, member, { query: name })).toEqual([]);
      expect((await searchCompany(database.db, foreign, { query: name })).map((h) => h.id)).toEqual(
        [elsewhere.id],
      );
      await expect(getClientPage(database.db, owner, elsewhere.id)).rejects.toEqual(NOT_FOUND);
    });

    it('cannot be learned of by moving a project to it, or from its owner’s own page', async () => {
      const hidden = await newClient('restricted');
      const open = await newProject(null, member);
      for (const clientId of [hidden.id, randomUUID()]) {
        await expect(
          previewProjectMove(database.db, member, { projectId: open.id, clientId }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND', message: NOT_FOUND.message });
        await expect(
          updateProject(database.db, member, { projectId: open.id, expectedVersion: 1, clientId }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND', message: NOT_FOUND.message });
      }
      const ownersPage = await getPersonPage(database.db, member, owner.membershipId);
      expect(ownersPage.clients.some((row) => row.id === hidden.id)).toBe(false);
      expect(JSON.stringify(ownersPage)).not.toContain(hidden.displayName);
    });

    it('shows a member nothing more from the moment they lose sight of it', async () => {
      const client = await newClient('restricted');
      const project = await newProject(client.id);
      const source = await seedSearchableSource(database.db, owner, {
        passages: ['Generated evidence passage'],
        grants: [{ kind: 'organization' }],
      });
      const claim = knowledgeCanary('claim');
      await proposeFact(database.db, owner, {
        subjectRef: `client:${client.id}`,
        predicate: 'relationship.note',
        claim,
        origin: 'person',
        evidence: [{ chunkId: source.chunkIds[0]!, quoteStart: 0, quoteEnd: 9 }],
      });
      await linkNodes(database.db, owner, {
        from: { type: 'knowledge_source', id: source.sourceId },
        relation: 'documents',
        to: { type: 'client', id: client.id },
      });
      expect(await searchCompany(database.db, member, { query: claim })).toEqual([]);
      await setClientReaders(database.db, owner, {
        clientId: client.id,
        expectedVersion: 1,
        readerMembershipIds: [member.membershipId],
      });
      const seen = await getClientPage(database.db, member, client.id);
      expect(seen.client.displayName).toBe(client.displayName);
      expect(seen.projects.map((row) => row.id)).toEqual([project.id]);
      expect(seen.sources.map((row) => row.id)).toEqual([source.sourceId]);
      // Who was named is the owner's to see. How many can see it is not a secret to someone who can.
      expect(seen).toMatchObject({ canManage: false, namedPeople: null, audienceSize: 2 });
      expect(
        (await searchCompany(database.db, member, { query: claim })).map((h) => h.kind),
      ).toEqual(['fact']);

      await setClientReaders(database.db, owner, {
        clientId: client.id,
        expectedVersion: 2,
        readerMembershipIds: [],
      });
      await expect(getClientPage(database.db, member, client.id)).rejects.toEqual(NOT_FOUND);
      await expect(getProjectPage(database.db, member, project.id)).rejects.toEqual(NOT_FOUND);
      for (const query of [claim, client.displayName, project.name])
        expect(await searchCompany(database.db, member, { query })).toEqual([]);
    });
  });

  describe('changing a client', () => {
    it('is its owner’s: a colleague who can see it is refused, by the service and by the database', async () => {
      const client = await newClient('internal');
      for (const person of [member, admin]) {
        expect((await getClientPage(database.db, person, client.id)).canManage).toBe(false);
        await expect(
          updateClient(database.db, person, {
            clientId: client.id,
            expectedVersion: 1,
            displayName: 'Not mine',
          }),
        ).rejects.toEqual(code('FORBIDDEN'));
        // Straight at the table, past every service check.
        for (const change of [
          { displayName: 'Not mine' },
          { archivedAt: new Date() },
          { ownerMembershipId: person.membershipId },
          { classification: 'restricted' },
        ])
          expect(
            await refusal(
              withTenantTx(database.db, person, (tx) =>
                tx.update(clients).set(change).where(eq(clients.id, client.id)),
              ),
            ),
          ).toBe('42501');
      }
      const delegated = await createDelegatedContext(
        database.db,
        owner.organizationId,
        owner.membershipId,
      );
      expect(
        await refusal(
          withTenantTx(database.db, delegated, (tx) =>
            tx.update(clients).set({ displayName: 'Agent' }).where(eq(clients.id, client.id)),
          ),
        ),
      ).toBe('42501');
      await expect(getClientPage(database.db, delegated, client.id)).rejects.toEqual(
        code('FORBIDDEN'),
      );
    });

    it('renames it once, refuses a stale form, and writes down that it happened', async () => {
      const client = await newClient();
      const rename = (displayName: string, expectedVersion: number) =>
        updateClient(database.db, owner, { clientId: client.id, expectedVersion, displayName });
      expect(await rename('  Renamed  ', 1)).toEqual({ version: 2 });
      expect((await getClientPage(database.db, owner, client.id)).client.displayName).toBe(
        'Renamed',
      );
      await expect(rename('Too late', 1)).rejects.toEqual(code('VERSION_CONFLICT'));
      await expect(rename('   ', 2)).rejects.toEqual(code('INVALID_INPUT'));
      expect(await audited(owner, `client:${client.id}`)).toEqual(['client.renamed']);
    });

    it('never widens or narrows who can see it until the people affected have been named', async () => {
      const client = await newClient('restricted');
      const to = { clientId: client.id, classification: 'confidential' };
      const preview = await previewClientChange(database.db, owner, to);
      expect(preview.gains.map((person) => person.membershipId)).toEqual([admin.membershipId]);
      expect(preview.loses).toEqual([]);
      expect(preview.after).toBe(2);

      await expect(updateClient(database.db, owner, { ...to, expectedVersion: 1 })).rejects.toEqual(
        code('ACCESS_CHANGE_UNCONFIRMED'),
      );
      const other = await previewClientChange(database.db, owner, {
        clientId: client.id,
        classification: 'internal',
      });
      await expect(
        updateClient(database.db, owner, { ...to, expectedVersion: 1, impact: other.impact }),
      ).rejects.toEqual(code('VERSION_CONFLICT'));
      await expect(getClientPage(database.db, admin, client.id)).rejects.toEqual(NOT_FOUND);

      await updateClient(database.db, owner, { ...to, expectedVersion: 1, impact: preview.impact });
      expect((await getClientPage(database.db, admin, client.id)).client.classification).toBe(
        'confidential',
      );
      const back = { clientId: client.id, classification: 'restricted' };
      const narrowing = await previewClientChange(database.db, owner, back);
      expect(narrowing.loses.map((person) => person.membershipId)).toEqual([admin.membershipId]);
      await updateClient(database.db, owner, {
        ...back,
        expectedVersion: 2,
        impact: narrowing.impact,
      });
      await expect(getClientPage(database.db, admin, client.id)).rejects.toEqual(NOT_FOUND);
    });

    it('hands a restricted client over, keeps the old owner in sight, and tells the new one', async () => {
      const client = await newClient('restricted');
      const to = { clientId: client.id, ownerMembershipId: member.membershipId };
      const preview = await previewClientChange(database.db, owner, to);
      expect(preview.gains.map((person) => person.membershipId)).toEqual([member.membershipId]);
      expect(preview.loses).toEqual([]);
      await updateClient(database.db, owner, { ...to, expectedVersion: 1, impact: preview.impact });

      const theirs = await getClientPage(database.db, member, client.id);
      expect(theirs).toMatchObject({
        canManage: true,
        namedPeople: [{ membershipId: owner.membershipId }],
      });
      expect((await getClientPage(database.db, owner, client.id)).canManage).toBe(false);
      await expect(getClientPage(database.db, admin, client.id)).rejects.toEqual(NOT_FOUND);
      const told = await withTenantTx(database.db, member, (tx) =>
        tx
          .select({ kind: notifications.kind })
          .from(notifications)
          .where(
            and(
              eq(notifications.recipientMembershipId, member.membershipId),
              eq(notifications.targetRef, `client:${client.id}`),
            ),
          ),
      );
      expect(told).toEqual([{ kind: 'client.assigned' }]);
      // Someone from elsewhere is nobody here.
      await expect(
        previewClientChange(database.db, member, {
          clientId: client.id,
          ownerMembershipId: foreign.membershipId,
        }),
      ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    });

    it('lets an administrator who can already see an ownerless client name an owner, and do no more', async () => {
      const open = await newClient('internal');
      const hidden = await newClient('restricted');
      await withTenantTx(database.db, createServiceContext(owner.organizationId), (tx) =>
        tx
          .update(clients)
          .set({ ownerMembershipId: null })
          .where(sql`${clients.id} in (${open.id}::uuid, ${hidden.id}::uuid)`),
      );
      const page = await getClientPage(database.db, admin, open.id);
      expect(page).toMatchObject({ owner: null, canManage: false, canAssignOwner: true });
      expect((await getClientPage(database.db, member, open.id)).canAssignOwner).toBe(false);
      expect(
        await refusal(
          withTenantTx(database.db, admin, (tx) =>
            tx
              .update(clients)
              .set({ ownerMembershipId: admin.membershipId, classification: 'restricted' })
              .where(eq(clients.id, open.id)),
          ),
        ),
      ).toBe('42501');
      await updateClient(database.db, admin, {
        clientId: open.id,
        expectedVersion: 1,
        ownerMembershipId: admin.membershipId,
      });
      expect((await getClientPage(database.db, admin, open.id)).canManage).toBe(true);
      // Nobody can see the restricted one now, and that is not a way in.
      for (const person of [owner, admin, member])
        await expect(
          updateClient(database.db, person, {
            clientId: hidden.id,
            expectedVersion: 1,
            ownerMembershipId: person.membershipId,
          }),
        ).rejects.toEqual(NOT_FOUND);
    });
  });

  describe('putting a client or a project away', () => {
    it('refuses while work is open, then leaves lists and pickers and keeps its history', async () => {
      const client = await newClient();
      const project = await newProject(client.id);
      const work = await createWorkUnit(database.db, owner, {
        title: 'Generated open work',
        projectId: project.id,
      });
      const archive = (archived: boolean, expectedVersion: number) =>
        setClientArchived(database.db, owner, { clientId: client.id, expectedVersion, archived });
      await expect(archive(true, 1)).rejects.toEqual(code('CLIENT_HAS_OPEN_WORK'));
      await expect(
        setProjectArchived(database.db, member, {
          projectId: project.id,
          expectedVersion: 1,
          archived: true,
        }),
      ).rejects.toEqual(code('PROJECT_HAS_OPEN_WORK'));
      const before = await getClientPage(database.db, owner, client.id);
      expect(before.openWork).toBe(1);
      expect(before.work.map((line) => line.id)).toEqual([work.id]);
      await stop(owner, work.id);
      expect(await archive(true, 1)).toEqual({ version: 2 });

      const ids = async (archived?: 'only' | 'include') => ({
        clients: (await listClients(database.db, member, archived ? { archived } : {})).map(
          (row) => row.id,
        ),
        projects: (await listProjects(database.db, member, archived ? { archived } : {})).map(
          (row) => row.id,
        ),
      });
      expect((await ids()).clients).not.toContain(client.id);
      expect((await ids()).projects).not.toContain(project.id);
      expect((await ids('only')).clients).toContain(client.id);
      expect((await ids('only')).projects).toContain(project.id);
      const page = await getProjectPage(database.db, member, project.id);
      expect(page.client?.archivedAt).toBeInstanceOf(Date);
      expect(page.workByStatus).toEqual([{ status: 'cancelled', count: 1 }]);

      // Nothing new goes into it, from any direction.
      await expect(
        createWorkUnit(database.db, member, { title: 'Late', projectId: project.id }),
      ).rejects.toEqual(code('PROJECT_ARCHIVED'));
      await expect(
        createProject(database.db, member, { name: 'Late', clientId: client.id }),
      ).rejects.toEqual(code('CLIENT_ARCHIVED'));
      const loose = await newProject(null);
      await expect(
        previewProjectMove(database.db, owner, { projectId: loose.id, clientId: client.id }),
      ).rejects.toEqual(code('CLIENT_ARCHIVED'));

      expect(await archive(false, 2)).toEqual({ version: 3 });
      expect((await ids()).clients).toContain(client.id);
      expect((await ids()).projects).toContain(project.id);
      expect(await audited(owner, `client:${client.id}`)).toEqual([
        'client.archived',
        'client.restored',
      ]);
    });

    it('never says there is open work this person cannot see', async () => {
      const project = await newProject(null);
      const hidden = await createWorkUnit(database.db, member, {
        title: 'Generated private work',
        classification: 'restricted',
        projectId: project.id,
      });
      const page = await getProjectPage(database.db, owner, project.id);
      expect(page).toMatchObject({ openWork: 0, work: [], workByStatus: [], dueNext: [] });
      expect(JSON.stringify(page)).not.toContain(hidden.id);
      await setProjectArchived(database.db, owner, {
        projectId: project.id,
        expectedVersion: 1,
        archived: true,
      });
      // The person on it still has it, and their project says it is put away.
      expect((await getProjectPage(database.db, member, project.id)).openWork).toBe(1);
    });

    it('does not reopen finished work inside a project that was put away', async () => {
      const project = await newProject(null);
      const work = await createWorkUnit(database.db, owner, {
        title: 'Generated finished work',
        projectId: project.id,
      });
      let version = 1;
      for (const to of ['ready', 'running', 'verifying', 'completed'] as const)
        version = (
          await transitionWorkUnit(database.db, owner, {
            id: work.id,
            expectedVersion: version,
            to,
          })
        ).version;
      await setProjectArchived(database.db, owner, {
        projectId: project.id,
        expectedVersion: 1,
        archived: true,
      });
      const reopen = () =>
        transitionWorkUnit(database.db, owner, {
          id: work.id,
          expectedVersion: version,
          to: 'ready',
          reason: 'Generated reason',
        });
      await expect(reopen()).rejects.toEqual(code('PROJECT_ARCHIVED'));
      await setProjectArchived(database.db, owner, {
        projectId: project.id,
        expectedVersion: 2,
        archived: false,
      });
      expect((await reopen()).status).toBe('ready');
    });
  });

  describe('moving a project', () => {
    it('says who gains sight of it, and only its private client’s owner may take it out', async () => {
      const hidden = await newClient('restricted');
      const open = await newClient('internal');
      await setClientReaders(database.db, owner, {
        clientId: hidden.id,
        expectedVersion: 1,
        readerMembershipIds: [member.membershipId],
      });
      const project = await newProject(hidden.id);
      const move = { projectId: project.id, clientId: open.id };
      expect((await getProjectPage(database.db, member, project.id)).canMove).toBe(false);
      await expect(previewProjectMove(database.db, member, move)).rejects.toEqual(
        code('FORBIDDEN'),
      );
      const preview = await previewProjectMove(database.db, owner, move);
      expect(preview.gains.map((person) => person.membershipId)).toEqual([admin.membershipId]);
      await expect(
        updateProject(database.db, owner, { ...move, expectedVersion: 1 }),
      ).rejects.toEqual(code('ACCESS_CHANGE_UNCONFIRMED'));
      await updateProject(database.db, owner, {
        ...move,
        expectedVersion: 1,
        impact: preview.impact,
      });
      expect((await getProjectPage(database.db, admin, project.id)).client?.id).toBe(open.id);
      // Renaming changes nobody's sight of it, so it asks for nothing.
      expect(
        await updateProject(database.db, admin, {
          projectId: project.id,
          expectedVersion: 2,
          name: 'Plain name',
        }),
      ).toEqual({ version: 3 });
      await expect(
        updateProject(database.db, admin, {
          projectId: project.id,
          expectedVersion: 2,
          name: 'Stale',
        }),
      ).rejects.toEqual(code('VERSION_CONFLICT'));
      const delegated = await createDelegatedContext(
        database.db,
        owner.organizationId,
        owner.membershipId,
      );
      expect(
        await refusal(
          withTenantTx(database.db, delegated, (tx) =>
            tx.update(projects).set({ name: 'Agent' }).where(eq(projects.id, project.id)),
          ),
        ),
      ).toBe('42501');
    });
  });

  describe('someone’s page', () => {
    it('holds only what the person looking may see', async () => {
      const shared = await createTeam(database.db, owner, { name: knowledgeCanary('Shared') });
      const apart = await createTeam(database.db, owner, { name: knowledgeCanary('Apart') });
      for (const [teamId, membershipId] of [
        [shared!.id, admin.membershipId],
        [shared!.id, member.membershipId],
        [apart!.id, admin.membershipId],
      ] as const)
        await addTeamMember(database.db, owner, { teamId, membershipId });
      const visible = await createWorkUnit(database.db, admin, { title: 'Generated shared work' });
      const secret = await createWorkUnit(database.db, admin, {
        title: knowledgeCanary('secret'),
        classification: 'restricted',
      });
      const review = await requestWorkReview(database.db, owner, {
        workUnitId: (
          await createWorkUnit(database.db, owner, { title: 'Generated work to review' })
        ).id,
        expectedVersion: 1,
        approverMembershipId: admin.membershipId,
      });

      const asMember = await getPersonPage(database.db, member, admin.membershipId);
      expect(asMember.email).toBeNull();
      expect(asMember.canSetManager).toBe(false);
      expect(asMember.teams.map((team) => team.id)).toEqual([shared!.id]);
      expect(asMember.work.map((line) => line.id)).toContain(visible.id);
      expect(asMember.decisions.map((row) => row.id)).toEqual([review.id]);
      expect(JSON.stringify(asMember)).not.toContain(secret.title);

      const asOwner = await getPersonPage(database.db, owner, admin.membershipId);
      expect(asOwner.email).toContain('@');
      expect(asOwner.teams.map((team) => team.id).sort()).toEqual([shared!.id, apart!.id].sort());
      expect(JSON.stringify(asOwner)).not.toContain(secret.title);
      const asThemselves = await getPersonPage(database.db, admin, admin.membershipId);
      expect(asThemselves.work.map((line) => line.id)).toContain(secret.id);

      for (const id of [foreign.membershipId, randomUUID(), 'nobody'])
        await expect(getPersonPage(database.db, owner, id)).rejects.toEqual(NOT_FOUND);
    });
  });

  describe('who someone reports to', () => {
    const set = (
      context: TenantContext,
      membershipId: string,
      managerMembershipId: string | null,
      expectedManagerId: string | null = null,
    ) =>
      setMemberManager(database.db, context, {
        membershipId,
        managerMembershipId,
        expectedManagerId,
      });

    it('is set by someone who manages members, once each, and never in a loop', async () => {
      const own = await makeTwoTenants(database.db);
      const [o, a, m] = [own.a.owner.context, own.a.admin.context, own.a.member.context];
      await expect(set(m, m.membershipId, a.membershipId)).rejects.toEqual(code('FORBIDDEN'));
      await expect(set(a, o.membershipId, a.membershipId)).rejects.toEqual(code('FORBIDDEN'));
      await set(a, m.membershipId, a.membershipId);
      expect((await getPersonPage(database.db, m, m.membershipId)).manager?.membershipId).toBe(
        a.membershipId,
      );
      expect(
        (await getPersonPage(database.db, m, a.membershipId)).reports.map((r) => r.membershipId),
      ).toEqual([m.membershipId]);
      await expect(set(o, m.membershipId, o.membershipId)).rejects.toEqual(
        code('VERSION_CONFLICT'),
      );
      await set(o, a.membershipId, o.membershipId);
      for (const below of [a.membershipId, m.membershipId, o.membershipId])
        await expect(set(o, o.membershipId, below)).rejects.toEqual(code('MANAGER_CYCLE'));
      for (const id of [own.b.owner.context.membershipId, randomUUID()])
        await expect(set(o, o.membershipId, id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
      // The database holds each rule by itself.
      const direct = (context: TenantContext, id: string, managerMembershipId: string) =>
        refusal(
          withTenantTx(database.db, context, (tx) =>
            tx.update(memberships).set({ managerMembershipId }).where(eq(memberships.id, id)),
          ),
        );
      expect(await direct(o, o.membershipId, m.membershipId)).toBe('EN811');
      expect(await direct(m, m.membershipId, o.membershipId)).toBe('EN405');
      expect(await direct(a, o.membershipId, a.membershipId)).toBe('42501');
      await set(o, m.membershipId, null, a.membershipId);
      expect((await getPersonPage(database.db, o, m.membershipId)).manager).toBeNull();
      expect(await audited(o, `membership:${m.membershipId}`)).toEqual(
        expect.arrayContaining(['member.manager_changed', 'member.manager_cleared']),
      );
    });

    const graph: ProcessGraph = {
      schemaVersion: 1,
      nodes: [
        { id: 'start', kind: 'start', label: 'Start', x: 0, y: 0 },
        {
          id: 'ask',
          kind: 'human_approval',
          approverRole: 'starter_manager',
          label: 'Ask the manager',
          x: 1,
          y: 0,
        },
        { id: 'after', kind: 'work_item', label: 'Carry on', x: 2, y: 0 },
        { id: 'end', kind: 'end', label: 'End', x: 3, y: 0 },
      ],
      edges: [
        { from: 'start', to: 'ask' },
        { from: 'ask', to: 'after' },
        { from: 'after', to: 'end' },
      ],
    };

    it('decides who a process step asks, and says so plainly when there is nobody to ask', async () => {
      const own = (await makeTwoTenants(database.db)).a;
      const [o, a, m] = [own.owner.context, own.admin.context, own.member.context];
      await proveSecondFactor(own.owner);
      await proveSecondFactor(own.admin);
      const ports = createRuntimeProductPorts(database.db);
      const service = createServiceContext(own.organizationId);
      const spec = await publishReviewedProcess(database.db, a, graph, 'Generated manager step');
      const begin = () =>
        startProcessRun(database.db, a, {
          specId: spec.specId,
          title: 'Generated run',
          requestKey: randomUUID(),
        });
      const advance = async (runId: string) => {
        await advanceProcessRun(worker.db, service, createRuntimeProductPorts(worker.db), {
          runId,
          temporalRunId: 'generated-manager-run',
        });
        const run = await getProcessRun(database.db, a, ports, runId);
        return { run, ask: run.steps.find((step) => step.key === 'ask')! };
      };
      const pendingFor = (context: TenantContext) =>
        withTenantTx(database.db, context, (tx) =>
          tx
            .select({ id: approvals.id, actionHash: approvals.actionHash })
            .from(approvals)
            .where(
              and(
                eq(approvals.approverMembershipId, context.membershipId),
                eq(approvals.status, 'pending'),
              ),
            ),
        );

      const first = await begin();
      expect((await advance(first.id)).ask).toMatchObject({
        status: 'ready',
        stopCode: 'MANAGER_NEEDED',
      });
      await set(o, a.membershipId, m.membershipId);
      await disableMember(database.db, o, { membershipId: m.membershipId });
      expect((await advance(first.id)).ask).toMatchObject({
        status: 'ready',
        stopCode: 'MANAGER_LEFT',
      });
      // Setting one is all it takes: the same step then asks them, and nobody else.
      await set(o, a.membershipId, o.membershipId, m.membershipId);
      expect((await advance(first.id)).ask).toMatchObject({ status: 'waiting', stopCode: null });
      const [asked] = await pendingFor(o);
      if (!asked) throw new Error('TEST_APPROVAL_MISSING');
      await decideApproval(database.db, o, {
        approvalId: asked.id,
        decision: 'approve',
        shownHash: asked.actionHash,
      });
      // Reporting to someone else afterwards does not unmake what their manager decided.
      await set(o, a.membershipId, null, o.membershipId);
      const decided = await advance(first.id);
      expect(decided.ask).toMatchObject({
        status: 'waiting',
        stopCode: 'WORK_CONFIRMATION_REQUIRED',
      });
      for (;;) {
        const work = await getWorkUnit(database.db, a, decided.ask.workUnitId!);
        const to = (
          {
            queued: 'ready',
            ready: 'running',
            running: 'verifying',
            verifying: 'completed',
          } as const
        )[work.status as 'queued' | 'ready' | 'running' | 'verifying'];
        if (!to) break;
        await transitionWorkUnit(database.db, a, {
          id: work.id,
          expectedVersion: work.version,
          to,
        });
      }
      const after = await advance(first.id);
      expect(after.ask).toMatchObject({ status: 'done', stopCode: null });
      expect(after.run.status).not.toBe('failed');

      // Asked, and gone before they answered: the run ends, and says why.
      const [leaver] = (await listDirectory(database.db, o)).filter(
        (person) => ![o.membershipId, a.membershipId, m.membershipId].includes(person.membershipId),
      );
      await set(o, a.membershipId, leaver!.membershipId);
      const second = await begin();
      expect((await advance(second.id)).ask.status).toBe('waiting');
      await disableMember(database.db, o, { membershipId: leaver!.membershipId });
      const ended = await advance(second.id);
      expect(ended.run.status).toBe('failed');
      expect(ended.ask.stopCode).toBe('MANAGER_LEFT_UNDECIDED');
    });
  });

  describe('a team', () => {
    it('is renamed by someone who manages teams, and says who is on it only to those who may know', async () => {
      const team = (await createTeam(database.db, owner, { name: 'Generated team' }))!;
      await addTeamMember(database.db, owner, {
        teamId: team.id,
        membershipId: admin.membershipId,
      });
      const rename = (context: TenantContext, name: string, expectedName: string) =>
        renameTeam(database.db, context, { teamId: team.id, name, expectedName });
      await expect(rename(member, 'Mine', 'Generated team')).rejects.toEqual(code('FORBIDDEN'));
      await rename(admin, 'Better name', 'Generated team');
      await expect(rename(owner, 'Stale', 'Generated team')).rejects.toEqual(
        code('VERSION_CONFLICT'),
      );
      expect(await getTeamPage(database.db, member, team.id)).toMatchObject({
        name: 'Better name',
        members: [],
        memberCount: 1,
        membersHidden: true,
        canManage: false,
        deletion: null,
      });
      for (const id of [team.id, randomUUID()])
        await expect(getTeamPage(database.db, foreign, id)).rejects.toEqual(NOT_FOUND);
    });

    it('is deleted only as its page described, and takes nobody with it', async () => {
      const make = async (name: string, parentId?: string) =>
        (await createTeam(database.db, owner, { name, ...(parentId ? { parentId } : {}) }))!;
      const above = await make('Generated above');
      const team = await make('Generated middle', above.id);
      const inside = await make('Generated inside', team.id);
      await addTeamMember(database.db, owner, {
        teamId: team.id,
        membershipId: member.membershipId,
      });
      const source = await seedSearchableSource(database.db, owner, {
        passages: ['Generated evidence passage'],
        grants: [{ kind: 'team', teamId: team.id }],
      });
      const { deletion } = await getTeamPage(database.db, admin, team.id);
      expect(deletion).toMatchObject({
        members: 1,
        teamsInside: [{ id: inside.id, name: 'Generated inside' }],
        sharedDocuments: 1,
      });
      await expect(
        deleteTeam(database.db, member, { teamId: team.id, impact: deletion!.impact }),
      ).rejects.toEqual(code('FORBIDDEN'));
      await addTeamMember(database.db, owner, {
        teamId: team.id,
        membershipId: admin.membershipId,
      });
      await expect(
        deleteTeam(database.db, admin, { teamId: team.id, impact: deletion!.impact }),
      ).rejects.toEqual(code('VERSION_CONFLICT'));
      const now = await getTeamPage(database.db, admin, team.id);
      await deleteTeam(database.db, admin, { teamId: team.id, impact: now.deletion!.impact });

      await expect(getTeamPage(database.db, admin, team.id)).rejects.toEqual(NOT_FOUND);
      expect(
        (await listTeams(database.db, owner)).find((row) => row.id === inside.id)?.parentId,
      ).toBe(above.id);
      expect((await getPersonPage(database.db, owner, member.membershipId)).status).toBe('active');
      expect(
        await withTenantTx(database.db, owner, (tx) =>
          tx
            .select()
            .from(knowledgeSourceGrants)
            .where(
              and(
                eq(knowledgeSourceGrants.sourceId, source.sourceId),
                eq(knowledgeSourceGrants.teamId, team.id),
              ),
            ),
        ),
      ).toEqual([]);
      expect(await audited(owner, `team:${team.id}`)).toContain('team.deleted');
    });

    it('that mirrors a Google or Microsoft group is left alone, whatever is tried', async () => {
      const team = (await createTeam(database.db, owner, { name: 'Generated group' }))!;
      const connectionId = randomUUID();
      await withTenantTx(database.db, owner, (tx) =>
        tx.insert(connections).values({
          organizationId: owner.organizationId,
          id: connectionId,
          connectorType: 'google_workspace',
          displayName: 'Generated directory',
        } as typeof connections.$inferInsert),
      );
      await withTenantTx(database.db, createServiceContext(owner.organizationId), async (tx) => {
        await tx.execute(sql`select set_config('ensemus.directory_sync',${connectionId},true)`);
        await tx.insert(directoryGroups).values({
          organizationId: owner.organizationId,
          connectionId,
          externalId: 'generated-group',
          teamId: team.id,
          displayName: 'Generated group',
          seenGeneration: 0,
        });
      });
      expect(await getTeamPage(database.db, owner, team.id)).toMatchObject({
        mirrored: true,
        canManage: false,
        deletion: null,
      });
      await expect(
        renameTeam(database.db, owner, {
          teamId: team.id,
          name: 'Ours now',
          expectedName: 'Generated group',
        }),
      ).rejects.toEqual(code('DIRECTORY_TEAM_READ_ONLY'));
      await expect(
        deleteTeam(database.db, owner, { teamId: team.id, impact: '0'.repeat(64) }),
      ).rejects.toEqual(code('DIRECTORY_TEAM_READ_ONLY'));
      expect(
        await refusal(
          withTenantTx(database.db, owner, (tx) => tx.delete(teams).where(eq(teams.id, team.id))),
        ),
      ).toBe('EN123');
    });
  });

  it('search sends each result to its own page, and finds custom records and facts a person may read', async () => {
    const word = knowledgeCanary('found');
    const base = `/o/${owner.organizationId}`;
    const client = await newClient('internal', owner, word);
    const project = await newProject(client.id, owner, word);
    const team = (await createTeam(database.db, owner, { name: word }))!;
    await auth.query('update identity.users set name=$2 where id=$1', [admin.userId, word]);
    const type = async (context: TenantContext, classification: 'internal' | 'restricted') => {
      const made = await createObjectType(database.db, context, {
        slug: `item_${randomUUID().replaceAll('-', '')}`,
        displayName: 'Vans',
        classification,
        fields: [],
        relations: [],
      });
      return createObjectRecord(database.db, context, {
        typeId: made.id,
        displayName: word,
        attributes: {},
      });
    };
    const record = await type(owner, 'internal');
    const hiddenRecord = await type(owner, 'restricted');
    await type(foreign, 'internal');
    const source = await seedSearchableSource(database.db, owner, {
      passages: ['Generated evidence passage'],
      grants: [{ kind: 'organization' }],
    });
    const evidence = [{ chunkId: source.chunkIds[0]!, quoteStart: 0, quoteEnd: 9 }];
    const fact = await proposeFact(database.db, owner, {
      subjectRef: `client:${client.id}`,
      predicate: 'relationship.note',
      claim: word,
      origin: 'person',
      evidence,
    });
    const hiddenClient = await newClient('restricted');
    await proposeFact(database.db, owner, {
      subjectRef: `client:${hiddenClient.id}`,
      predicate: 'relationship.note',
      claim: word,
      origin: 'person',
      evidence,
    });
    const hits = await searchCompany(database.db, member, { query: word });
    expect(Object.fromEntries(hits.map((hit) => [hit.kind, hit.path]))).toEqual({
      client: `${base}/clients/${client.id}`,
      project: `${base}/projects/${project.id}`,
      person: `${base}/people/${admin.membershipId}`,
      team: `${base}/people/teams/${team.id}`,
      record: `${base}/objects/records/${record.id}`,
      fact: `${base}/knowledge/facts/${fact.factId}`,
    });
    expect(hits).toHaveLength(6);
    expect(hits.find((hit) => hit.kind === 'record')?.excerpt).toBe('Vans');
    expect(
      (await searchCompany(database.db, owner, { query: word, kinds: ['record'] }))
        .map((hit) => hit.id)
        .sort(),
    ).toEqual([record.id, hiddenRecord.id].sort());
  });
});
