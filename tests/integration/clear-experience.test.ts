// ADR-080, as the real roles: starting or finishing work in one press, giving new work to somebody, and the one
// page that switches assistants on. Generated data only. Written for CI's database run; it has not been run here.
// One press may save steps. It may never save a check, so each refusal of the long way is here too.
import {
  addDependency,
  AppError,
  carryWorkForward,
  createWorkUnit,
  getWorkDetail,
  transitionWorkUnit,
} from '@ensemus/application';
import {
  approveEveryonesAssistant,
  getAssistantSetup,
  prepareEveryonesAssistant,
} from '@ensemus/application/assistant-setup';
import { updateAgentDraft } from '@ensemus/application/agent-drafts';
import { removeAssistantTemplate } from '@ensemus/application/assistant-templates';
import { createRuntimeProductPorts } from '@ensemus/application/product-runtime';
import { runSimulationStep } from '@ensemus/application/simulations';
import { openAppDatabase, withTenantTx, type TenantContext } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TEST_TRUST } from '../../packages/application/src/ai/evaluation-attestation.test-support';
import { makeTwoTenants, proveSecondFactor } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

let web: ReturnType<typeof openAppDatabase>;
let worker: ReturnType<typeof openAppDatabase>;
let people: Awaited<ReturnType<typeof makeTwoTenants>>;
let owner: TenantContext;
let member: TenantContext;
let stranger: TenantContext;

beforeAll(async () => {
  web = openAppDatabase(urls.app());
  worker = openAppDatabase(urls.worker());
  people = await makeTwoTenants(web.db);
  owner = people.a.owner.context;
  member = people.a.member.context;
  stranger = people.b.owner.context;
});
afterAll(async () => {
  await web?.close();
  await worker?.close();
});

type NewWork = Parameters<typeof createWorkUnit>[2];
const make = (context: TenantContext, input: Partial<NewWork> = {}) =>
  createWorkUnit(web.db, context, {
    title: 'Send the price list',
    classification: 'internal',
    ...input,
  });

describe('work in one press', () => {
  it('goes from not started to done, and records every step it took', async () => {
    const work = await make(member);
    const done = await carryWorkForward(web.db, member, {
      id: work.id,
      expectedVersion: work.version,
      to: 'completed',
    });
    expect(done.status).toBe('completed');
    const { history } = await getWorkDetail(web.db, member, work.id);
    expect(history.map((step) => step.toStatus).sort()).toEqual(
      ['completed', 'ready', 'running', 'verifying'].sort(),
    );
  });

  it('starts work, and stops there', async () => {
    const work = await make(member);
    const started = await carryWorkForward(web.db, member, {
      id: work.id,
      expectedVersion: work.version,
      to: 'running',
    });
    expect(started.status).toBe('running');
  });

  it('is not done while a file is still asked for, and leaves the work where it was', async () => {
    const work = await make(member, { completionCriteria: [{ kind: 'artifact_exists' }] });
    await expect(
      carryWorkForward(web.db, member, {
        id: work.id,
        expectedVersion: work.version,
        to: 'completed',
      }),
    ).rejects.toBeInstanceOf(AppError);
    const { work: after, history } = await getWorkDetail(web.db, member, work.id);
    expect([after.status, after.version, history.length]).toEqual(['queued', work.version, 0]);
  });

  it('is only the owner’s word when nothing was asked for', async () => {
    const work = await make(member, { ownerMembershipId: owner.membershipId });
    await expect(
      carryWorkForward(web.db, member, {
        id: work.id,
        expectedVersion: work.version,
        to: 'completed',
      }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it('does not pass what the work waits for, a stale page, or somebody else’s company', async () => {
    const [first, second] = [await make(member), await make(member)];
    await addDependency(web.db, member, { dependentId: second.id, prerequisiteId: first.id });
    const { work: waiting } = await getWorkDetail(web.db, member, second.id);
    await refusedWith(
      'PREREQUISITES_INCOMPLETE',
      carryWorkForward(web.db, member, {
        id: second.id,
        expectedVersion: waiting.version,
        to: 'running',
      }),
    );
    await transitionWorkUnit(web.db, member, {
      id: first.id,
      expectedVersion: first.version,
      to: 'ready',
    });
    await refusedWith(
      'VERSION_CONFLICT',
      carryWorkForward(web.db, member, {
        id: first.id,
        expectedVersion: first.version,
        to: 'completed',
      }),
    );
    await refusedWith(
      'NOT_FOUND',
      carryWorkForward(web.db, stranger, { id: first.id, expectedVersion: 2, to: 'completed' }),
    );
  });
});

describe('giving new work to somebody', () => {
  const told = (id: string) =>
    withTenantTx(web.db, owner, (tx) =>
      tx.execute<{ n: number }>(sql`select count(*)::int as n from platform.notifications
        where kind = 'work.assigned' and target_ref = ${`work_unit:${id}`}`),
    ).then(({ rows }) => rows[0]?.n);

  it('tells them once, however often the form is sent, and keeps whoever wrote it on the work', async () => {
    const requestKey = crypto.randomUUID();
    const input = { ownerMembershipId: owner.membershipId, requestKey };
    const work = await make(member, input);
    expect((await make(member, input)).id).toBe(work.id);
    expect(work.ownerMembershipId).toBe(owner.membershipId);
    expect(await told(work.id)).toBe(1);
    const { people: onIt } = await getWorkDetail(web.db, member, work.id);
    expect(onIt.map((person) => person.membershipId)).toContain(member.membershipId);
  });

  it('says nothing to somebody about their own', async () => {
    expect(await told((await make(owner)).id)).toBe(0);
  });
});

describe('switching assistants on from one page', () => {
  const ports = () => createRuntimeProductPorts(web.db, { evaluationTrust: TEST_TRUST });
  const limit = { maxCostMicros: 500_000 };

  it('is for whoever may publish an assistant, and only in their own company', async () => {
    await refusedWith('FORBIDDEN', getAssistantSetup(web.db, member, ports()));
    await refusedWith('FORBIDDEN', prepareEveryonesAssistant(web.db, member, ports(), limit));
  });

  it('starts at the AI model, and prepares only one assistant however often it is asked', async () => {
    const before = await getAssistantSetup(web.db, owner, ports());
    expect([before.ready, before.next, before.draft]).toEqual([false, 'model', null]);
    // What one request may cost is a person's to say, and nothing is made until somebody has.
    await refusedWith('INVALID_INPUT', prepareEveryonesAssistant(web.db, owner, ports()));
    expect((await getAssistantSetup(web.db, owner, ports())).draft).toBeNull();
    await prepareEveryonesAssistant(web.db, owner, ports(), limit);
    const first = await getAssistantSetup(web.db, owner, ports());
    expect(first.draft?.answers.maxCostMicros).toBe(limit.maxCostMicros);
    // Asked once. After that, pressing again needs no limit and changes nothing.
    await prepareEveryonesAssistant(web.db, owner, ports());
    const again = await getAssistantSetup(web.db, owner, ports());
    expect(again.draft?.id).toBe(first.draft?.id);
    expect(again.rehearsal?.id).toBe(first.rehearsal?.id);
    expect(first.draft?.status).toBe('editing');
    expect((await getAssistantSetup(web.db, stranger, ports())).draft).toBeNull();
  });

  it('approves nothing before the rehearsal has passed, and nothing that was not read', async () => {
    const { draft, rehearsal } = await getAssistantSetup(web.db, owner, ports());
    const proof = { sessionId: people.a.owner.sessionId };
    const shown = { specSha256: draft!.specSha256! };
    await refusedWith(
      'SIMULATION_REQUIRED',
      approveEveryonesAssistant(web.db, owner, ports(), proof, shown),
    );
    await runSimulationStep(worker.db, createServiceContext(owner.organizationId), {
      simulationId: rehearsal!.id,
    });
    await refusedWith(
      'SIMULATION_STALE',
      approveEveryonesAssistant(web.db, owner, ports(), proof, { specSha256: '0'.repeat(64) }),
    );
    // The second factor is asked for here as on the review's own page.
    await refusedWith(
      'MFA_REQUIRED',
      approveEveryonesAssistant(web.db, owner, ports(), proof, shown),
    );
    await proveSecondFactor(people.a.owner);
    await approveEveryonesAssistant(web.db, owner, ports(), proof, shown);
    const after = await getAssistantSetup(web.db, owner, ports());
    expect(after.review?.status).toBe('approved');
    // Approved is not published, and it is nobody's yet.
    expect([after.ready, after.publishedDefinitionId]).toEqual([false, null]);
  });

  it('forgets the approval when the draft changes, and starts afresh when it was put away', async () => {
    const { draft } = await getAssistantSetup(web.db, owner, ports());
    await updateAgentDraft(web.db, owner, ports(), {
      draftId: draft!.id,
      expectedVersion: draft!.version,
      answers: { ...draft!.answers, intendedOutcome: 'A shorter answer with its sources.' },
    });
    const changed = await getAssistantSetup(web.db, owner, ports());
    expect([changed.rehearsal, changed.review]).toEqual([null, null]);
    await removeAssistantTemplate(web.db, owner, 'personal_assistant');
    expect((await getAssistantSetup(web.db, owner, ports())).draft).toBeNull();
    await prepareEveryonesAssistant(web.db, owner, ports(), limit);
    expect((await getAssistantSetup(web.db, owner, ports())).draft?.id).not.toBe(draft!.id);
  });
});
