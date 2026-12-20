// Work that repeats (0860, ADR-040). The refusals matter most here: a schedule may only ever act as the person
// who saved it, with what they may do now, and nobody else can change what it will make in their name.
import { randomUUID } from 'node:crypto';
import {
  changeWorkSchedule,
  createProject,
  createWorkSchedule,
  getWorkSchedule,
  getWorkUnit,
  listMyNotifications,
  listWorkSchedules,
  replaceWorkSchedule,
  setProjectArchived,
} from '@ensemus/application';
import { setTenantStandingInTx } from '@ensemus/application/saas/standing';
import { createStandingAgentHaltPort } from '@ensemus/application/saas/standing-agent-port';
import { fireDueWorkSchedules } from '@ensemus/application/work-schedule-due';
import {
  openAppDatabase,
  withTenantTx,
  workScheduleOccurrences,
  workSchedules,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext, createServiceContext } from '@ensemus/database/service';
import type { Recurrence } from '@ensemus/domain/recurrence';
import { eq, sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { makeTwoTenants } from '../helpers/product';
import { openTieredAppDatabase } from '../helpers/tiered-database';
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
const WEEK = 7 * 24 * 60 * MINUTE;

describe('repeating work', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let agent: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let admin: TenantContext;
  let member: TenantContext;
  let service: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    agent = openAppDatabase(urls.agent());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    admin = people.a.admin.context;
    member = people.a.member.context;
    service = createServiceContext(people.a.organizationId);
  });
  afterAll(async () => {
    await agent?.close();
    await worker?.close();
    await web?.close();
  });

  const save = (
    context: TenantContext,
    extra: Partial<Parameters<typeof createWorkSchedule>[2]> = {},
  ) =>
    createWorkSchedule(web.db, context, {
      title: `Generated ${randomUUID()}`,
      rule: RULE,
      ...extra,
    });
  const asSuperuser = async (statement: string, values: unknown[]) => {
    const client = new pg.Client({ connectionString: urls.superuser() });
    await client.connect();
    try {
      await inFixtureTenant(client, people.a.organizationId, () => client.query(statement, values));
    } finally {
      await client.end();
    }
  };
  const occurrencesOf = (id: string) =>
    withTenantTx(worker.db, service, (tx) =>
      tx.select().from(workScheduleOccurrences).where(eq(workScheduleOccurrences.scheduleId, id)),
    );

  it('makes the work once for one due moment, as the person it belongs to', async () => {
    const schedule = await save(member, { objective: 'Generated detail', dueInDays: 2 });
    const now = new Date(schedule.nextDueAt.getTime() + MINUTE);

    // Two workers at once, and a repeat after both.
    await Promise.all([
      fireDueWorkSchedules(worker.db, service, now),
      fireDueWorkSchedules(worker.db, service, now),
    ]);
    await fireDueWorkSchedules(worker.db, service, now);

    const { schedule: after, occurrences } = await getWorkSchedule(web.db, member, schedule.id);
    expect(occurrences).toHaveLength(1);
    expect(occurrences[0]).toMatchObject({ outcome: 'created', missed: 0 });
    expect(after.nextDueAt.getTime()).toBe(schedule.nextDueAt.getTime() + WEEK);
    const work = await getWorkUnit(web.db, member, occurrences[0]!.workUnitId!);
    expect(work).toMatchObject({
      title: schedule.title,
      objective: 'Generated detail',
      ownerMembershipId: member.membershipId,
      createdByMembershipId: member.membershipId,
      status: 'queued',
    });
    const dueDay = new Date(schedule.nextDueAt.getTime() + 2 * 24 * 60 * MINUTE);
    expect(work.dueAt?.toISOString().slice(0, 10)).toBe(dueDay.toISOString().slice(0, 10));
  });

  it('makes nothing before it is due', async () => {
    const schedule = await save(member);
    await fireDueWorkSchedules(worker.db, service, new Date(schedule.nextDueAt.getTime() - MINUTE));
    expect(await occurrencesOf(schedule.id)).toEqual([]);
  });

  it('makes up only the latest of several missed dates, and counts the others', async () => {
    const schedule = await save(member);
    await fireDueWorkSchedules(
      worker.db,
      service,
      new Date(schedule.nextDueAt.getTime() + 3 * WEEK + MINUTE),
    );
    expect(await occurrencesOf(schedule.id)).toMatchObject([
      { outcome: 'created', missed: 3, dueAt: new Date(schedule.nextDueAt.getTime() + 3 * WEEK) },
    ]);
  });

  it('saves one schedule for one form, however many times it is sent', async () => {
    const input = { title: 'Generated once', rule: RULE, requestKey: randomUUID() };
    const [first, second] = await Promise.all([
      createWorkSchedule(web.db, member, input),
      createWorkSchedule(web.db, member, input),
    ]);
    expect(second.id).toBe(first.id);
  });

  it('pauses, and tells its person, when the project has been put away', async () => {
    const project = await createProject(web.db, owner, { name: `Generated ${randomUUID()}` });
    const schedule = await save(member, { projectId: project!.id });
    await setProjectArchived(web.db, owner, {
      projectId: project!.id,
      expectedVersion: 1,
      archived: true,
    });
    await fireDueWorkSchedules(worker.db, service, new Date(schedule.nextDueAt.getTime() + MINUTE));

    const after = await getWorkSchedule(web.db, member, schedule.id);
    expect(after.schedule).toMatchObject({ status: 'paused', stopCode: 'PROJECT_ARCHIVED' });
    expect(after.occurrences).toMatchObject([{ outcome: 'skipped', workUnitId: null }]);
    const told = await listMyNotifications(web.db, member);
    expect(JSON.stringify(told)).toContain(`work_schedule:${schedule.id}`);
  });

  it('waits while the company is suspended, and carries on afterwards', async () => {
    const schedule = await save(member);
    const now = new Date(schedule.nextDueAt.getTime() + MINUTE);
    // Through the real standing service, as an operator would, so the change is recorded.
    const setStanding = async (to: 'active' | 'suspended') => {
      const database = openTieredAppDatabase();
      const operator = createServiceContext(people.a.organizationId);
      try {
        await withTenantTx(database.db, operator, (tx) =>
          setTenantStandingInTx(
            tx,
            operator,
            {
              to,
              reasonCode: 'GENERATED_SCHEDULE_TEST',
              actor: { type: 'operator', ref: 'work-schedules-test' },
            },
            createStandingAgentHaltPort(),
          ),
        );
      } finally {
        await database.close();
      }
    };
    await setStanding('suspended');
    try {
      await fireDueWorkSchedules(worker.db, service, now);
      expect(await occurrencesOf(schedule.id)).toEqual([]);
    } finally {
      await setStanding('active');
    }
    await fireDueWorkSchedules(worker.db, service, now);
    expect(await occurrencesOf(schedule.id)).toMatchObject([{ outcome: 'created' }]);
  });

  it('stops for someone who has left, and makes nothing as anyone else', async () => {
    const schedule = await save(admin);
    const setStatus = (value: string) =>
      asSuperuser('update org.memberships set status = $2 where id = $1', [
        admin.membershipId,
        value,
      ]);
    await setStatus('disabled');
    try {
      await fireDueWorkSchedules(
        worker.db,
        service,
        new Date(schedule.nextDueAt.getTime() + MINUTE),
      );
      const after = await getWorkSchedule(web.db, owner, schedule.id);
      expect(after.schedule).toMatchObject({ status: 'paused', stopCode: 'PERSON_LEFT' });
      expect(after.occurrences).toMatchObject([{ outcome: 'skipped', workUnitId: null }]);
    } finally {
      await setStatus('active');
    }
  });

  it('shows one to its person, owners and admins, and to nobody else', async () => {
    const mine = await save(owner);
    const hidden = await save(member, { classification: 'restricted' });
    await expect(getWorkSchedule(web.db, member, mine.id)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect((await getWorkSchedule(web.db, admin, mine.id)).schedule.isMine).toBe(false);
    // Restricted work is out of an owner's sight, and so is a schedule for it.
    await expect(getWorkSchedule(web.db, owner, hidden.id)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(getWorkSchedule(web.db, people.b.owner.context, mine.id)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    const other = await listWorkSchedules(web.db, people.b.owner.context);
    expect(other.items).toEqual([]);
  });

  it('lets an owner stop another person’s, and never start it again', async () => {
    const schedule = await save(member);
    const paused = await changeWorkSchedule(web.db, owner, {
      id: schedule.id,
      expectedVersion: schedule.version,
      to: 'paused',
    });
    await expect(
      changeWorkSchedule(web.db, owner, {
        id: schedule.id,
        expectedVersion: paused.version,
        to: 'active',
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    const resumed = await changeWorkSchedule(web.db, member, {
      id: schedule.id,
      expectedVersion: paused.version,
      to: 'active',
    });
    const ended = await changeWorkSchedule(web.db, member, {
      id: schedule.id,
      expectedVersion: resumed.version,
      to: 'ended',
    });
    await expect(
      changeWorkSchedule(web.db, member, {
        id: schedule.id,
        expectedVersion: ended.version,
        to: 'active',
      }),
    ).rejects.toMatchObject({ code: 'INVALID_STATE' });
  });

  it('refuses a change made on a page that is out of date', async () => {
    const schedule = await save(member);
    await expect(
      changeWorkSchedule(web.db, member, {
        id: schedule.id,
        expectedVersion: schedule.version + 1,
        to: 'paused',
      }),
    ).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
  });

  describe('copy and change', () => {
    const replace = (
      context: TenantContext,
      id: string,
      extra: Partial<Parameters<typeof replaceWorkSchedule>[2]> = {},
      now?: Date,
    ) =>
      replaceWorkSchedule(
        web.db,
        context,
        { title: 'Generated copy', rule: RULE, ...extra, id },
        now,
      );

    it('starts the new one and ends the old one together, leaving the old one as it was', async () => {
      const old = await save(member);
      const copy = await replace(member, old.id);
      expect(copy).toMatchObject({ title: 'Generated copy', status: 'active', isMine: true });
      const { schedule } = await getWorkSchedule(web.db, member, old.id);
      expect(schedule).toMatchObject({ title: old.title, status: 'ended' });
    });

    it('hands over a date that had come due and was not handled yet, once', async () => {
      const old = await save(member);
      const now = new Date(old.nextDueAt.getTime() + MINUTE);
      const copy = await replace(member, old.id, {}, now);
      expect(copy.nextDueAt).toEqual(old.nextDueAt);
      await fireDueWorkSchedules(worker.db, service, now);
      expect(await occurrencesOf(old.id)).toEqual([]);
      expect(await occurrencesOf(copy.id)).toMatchObject([{ outcome: 'created' }]);
      // One that was handled already is not made again by its copy.
      const second = await replace(member, copy.id, { title: 'Generated again' }, now);
      expect(second.nextDueAt.getTime()).toBe(old.nextDueAt.getTime() + WEEK);
    });

    it('saves one for one form, however many times it is sent', async () => {
      const old = await save(member);
      const requestKey = randomUUID();
      const [first, second] = await Promise.all([
        replace(member, old.id, { requestKey }),
        replace(member, old.id, { requestKey }),
      ]);
      expect(second.id).toBe(first.id);
      await expect(replace(member, old.id)).rejects.toMatchObject({ code: 'INVALID_STATE' });
    });

    it('changes nothing when the new one is refused', async () => {
      const old = await save(member);
      await expect(replace(member, old.id, { projectId: randomUUID() })).rejects.toMatchObject({
        code: 'INVALID_INPUT',
      });
      const { schedule } = await getWorkSchedule(web.db, member, old.id);
      expect(schedule).toMatchObject({ status: 'active', version: old.version });
    });

    it('belongs to whoever saves it, and is only for those who could end the old one', async () => {
      const old = await save(admin);
      for (const context of [member, people.b.owner.context])
        await expect(replace(context, old.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
      const copy = await replace(owner, old.id);
      expect(copy.createdByMembershipId).toBe(owner.membershipId);
      expect((await getWorkSchedule(web.db, admin, old.id)).schedule.status).toBe('ended');
    });
  });

  describe('in the database, whatever the service says', () => {
    it('keeps what it will make, and whose it is, fixed for everyone', async () => {
      const schedule = await save(member);
      for (const change of [{ title: 'Changed' }, { createdByMembershipId: owner.membershipId }])
        for (const [database, context] of [
          [web.db, member],
          [web.db, owner],
          [worker.db, service],
        ] as const)
          await expect(
            withTenantTx(database, context, (tx) =>
              tx.update(workSchedules).set(change).where(eq(workSchedules.id, schedule.id)),
            ),
          ).rejects.toThrow();
    });

    it('refuses one saved in another person’s name', async () => {
      await expect(
        withTenantTx(web.db, owner, (tx) =>
          tx.insert(workSchedules).values({
            organizationId: owner.organizationId,
            createdByMembershipId: member.membershipId,
            title: 'Generated',
            classification: 'internal',
            rule: RULE,
            nextDueAt: new Date(Date.now() + WEEK),
          }),
        ),
      ).rejects.toThrow();
    });

    it('lets only the worker record what a date came to', async () => {
      const schedule = await save(member);
      const row = {
        organizationId: member.organizationId,
        scheduleId: schedule.id,
        dueAt: schedule.nextDueAt,
        outcome: 'skipped',
        stopCode: 'FORBIDDEN',
      };
      await expect(
        withTenantTx(web.db, member, (tx) => tx.insert(workScheduleOccurrences).values(row)),
      ).rejects.toThrow();
    });

    it('gives the worker, acting for one person, no sight of another’s', async () => {
      const schedule = await save(owner);
      const acting = await createDelegatedContext(
        worker.db,
        people.a.organizationId,
        member.membershipId,
      );
      const rows = await withTenantTx(worker.db, acting, (tx) =>
        tx.select().from(workSchedules).where(eq(workSchedules.id, schedule.id)),
      );
      expect(rows).toEqual([]);
    });

    it('shows an assistant none of them', async () => {
      await save(member);
      const counted = await withTenantTx(agent.db, service, (tx) =>
        tx.execute<{ n: number }>(sql`select count(*)::int as n from work.work_schedules`),
      );
      expect(counted.rows[0]?.n).toBe(0);
    });
  });
});
