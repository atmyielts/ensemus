// ADR-053 and 0901: rules, as the real roles. Generated data only. Written for CI's database run; it has
// not been run here. The refusals matter most: only an owner or admin sees or saves a rule, a rule acts only
// as its own person, a rule's web address reaches only its own rule, and no company sees another's.
import { randomUUID } from 'node:crypto';
import {
  AppError,
  createWorkUnit,
  getWorkUnit,
  listMyNotifications,
  transitionWorkUnit,
  updateWorkUnit,
} from '@ensemus/application';
import {
  createRule,
  draftRule,
  getRule,
  listRules,
  recordRuleHookCall,
  removeRule,
  replaceRule,
  setRuleActive,
} from '@ensemus/application/automation-rules';
import { runAutomationRules } from '@ensemus/application/automation-rule-pass';
import {
  automationEvents,
  automationFirings,
  automationRules,
  openAppDatabase,
  withTenantTx,
  workComments,
  workUnits,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { eq, sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pgCode } from '../../packages/application/src/errors';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { makeTwoTenants } from '../helpers/product';
import { unlocked, urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );
const DAY = 86_400_000;

describe('rules', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  const su = new pg.Client({ connectionString: urls.superuser() });
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;
  let service: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    await su.connect();
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
    service = createServiceContext(people.a.organizationId);
  });
  afterAll(async () => {
    await su.end();
    await worker?.close();
    await web?.close();
  });

  it('is made and seen only by an owner or admin, in their own company', async () => {
    await refusedWith('FORBIDDEN', draftRule(web.db, member, 'If overdue, alert'));
    await refusedWith(
      'FORBIDDEN',
      createRule(web.db, member, {
        name: 'x',
        definition: {
          trigger: { kind: 'overdue', days: 0 },
          actions: [{ kind: 'alert', to: 'owner' }],
        },
      }),
    );
    const { id } = await createRule(web.db, owner, {
      name: 'Overdue reassigns',
      definition: {
        trigger: { kind: 'overdue', days: 1 },
        actions: [
          { kind: 'reassign', membershipId: member.membershipId },
          { kind: 'alert', to: 'owner' },
        ],
      },
    });
    expect((await listRules(web.db, owner)).map((rule) => rule.id)).toContain(id);
    expect(await listRules(web.db, stranger)).toEqual([]);
    // Nobody at the web tier below admin reads a rule, even by asking the table.
    expect(await withTenantTx(web.db, member, (tx) => tx.select().from(automationRules))).toEqual(
      [],
    );
    await refusedWith('NOT_FOUND', removeRule(web.db, stranger, id));
  });

  it('refuses a rule naming someone who is not a member', async () => {
    await refusedWith(
      'INVALID_INPUT',
      createRule(web.db, owner, {
        name: 'Gives work away',
        definition: {
          trigger: { kind: 'overdue', days: 1 },
          actions: [{ kind: 'reassign', membershipId: stranger.membershipId }],
        },
      }),
    );
  });

  it('acts on overdue work as its person, once', async () => {
    const work = await createWorkUnit(web.db, owner, {
      title: `Overdue ${randomUUID().slice(0, 6)}`,
      dueAt: new Date(Date.now() - 3 * DAY),
    });
    const now = new Date();
    // The first pass also starts the company's place in its events.
    await runAutomationRules(worker.db, service, now);
    const after = await getWorkUnit(web.db, owner, work.id);
    expect(after.ownerMembershipId).toBe(member.membershipId);
    const again = await getWorkUnit(web.db, owner, work.id);
    await runAutomationRules(worker.db, service, new Date(now.getTime() + 1000));
    expect((await getWorkUnit(web.db, owner, work.id)).version).toBe(again.version);
    // Another company's pass never touches this company's rules or work.
    expect(
      await runAutomationRules(worker.db, createServiceContext(people.b.organizationId), now),
    ).toBe(0);
  });

  it('takes a call to its web address, for its own rule only, and makes work from it', async () => {
    const { id, hookToken } = await createRule(web.db, owner, {
      name: 'Orders',
      definition: {
        trigger: { kind: 'webhook' },
        actions: [
          { kind: 'create_work', title: 'Order: {title}' },
          { kind: 'alert', to: 'rule_owner' },
        ],
      },
    });
    expect(hookToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(await recordRuleHookCall(web.db, 'x'.repeat(43), { title: 'nope' }, unlocked)).toBe(
      false,
    );
    const title = randomUUID().slice(0, 8);
    expect(await recordRuleHookCall(web.db, hookToken!, { title }, unlocked)).toBe(true);
    await runAutomationRules(worker.db, service, new Date());
    const [made] = await withTenantTx(web.db, owner, (tx) =>
      tx
        .select()
        .from(workUnits)
        .where(eq(workUnits.title, `Order: ${title}`)),
    );
    expect(made?.createdByMembershipId).toBe(owner.membershipId);
    expect(
      (await listMyNotifications(web.db, owner)).some((n) => n.kind === 'automation.rule_fired'),
    ).toBe(true);
    // A paused rule's address takes nothing.
    const [rule] = (await listRules(web.db, owner)).filter((r) => r.id === id);
    await setRuleActive(web.db, owner, { id, version: rule!.version, active: false });
    expect(await recordRuleHookCall(web.db, hookToken!, { title: 'later' }, unlocked)).toBe(false);
  });

  describe('copy and change', () => {
    const definition = {
      trigger: { kind: 'overdue', days: 1 },
      actions: [{ kind: 'alert', to: 'owner' }],
    };
    const webhook = {
      trigger: { kind: 'webhook' },
      actions: [{ kind: 'create_work', title: 'Call: {title}' }],
    };
    const ids = async () => (await listRules(web.db, owner)).map((rule) => rule.id);

    it('puts the new rule in the old one’s place, acting as whoever saved it', async () => {
      const admin = people.a.admin.context;
      const { id } = await createRule(web.db, admin, { name: 'Before', definition });
      const old = await getRule(web.db, owner, id);
      expect(old).toMatchObject({ name: 'Before', definition });
      const changed = await replaceRule(web.db, owner, {
        id,
        version: old.version,
        name: 'After',
        definition: { ...definition, trigger: { kind: 'overdue', days: 3 } },
      });
      expect(changed.hookToken).toBeNull();
      const now = await ids();
      expect(now).toContain(changed.id);
      expect(now).not.toContain(id);
      const [row] = await withTenantTx(web.db, owner, (tx) =>
        tx.select().from(automationRules).where(eq(automationRules.id, changed.id)),
      );
      expect(row).toMatchObject({
        name: 'After',
        status: 'active',
        createdByMembershipId: owner.membershipId,
      });
    });

    it('keeps the old rule when the new one is refused or the page was out of date', async () => {
      const { id } = await createRule(web.db, owner, { name: 'Stays', definition });
      const gives = {
        ...definition,
        actions: [{ kind: 'reassign', membershipId: stranger.membershipId }],
      };
      await refusedWith(
        'INVALID_INPUT',
        replaceRule(web.db, owner, { id, version: 1, name: 'x', definition: gives }),
      );
      await refusedWith(
        'VERSION_CONFLICT',
        replaceRule(web.db, owner, { id, version: 2, name: 'x', definition }),
      );
      expect(await ids()).toContain(id);
    });

    it('is refused to a member, and finds nothing for another company', async () => {
      const { id } = await createRule(web.db, owner, { name: 'Ours', definition });
      const input = { id, version: 1, name: 'Theirs', definition };
      await refusedWith('FORBIDDEN', getRule(web.db, member, id));
      await refusedWith('FORBIDDEN', replaceRule(web.db, member, input));
      await refusedWith('NOT_FOUND', getRule(web.db, stranger, id));
      await refusedWith('NOT_FOUND', replaceRule(web.db, stranger, input));
      expect(await ids()).toContain(id);
    });

    it('keeps a web address working, and makes a new one only when there was none', async () => {
      const first = await createRule(web.db, owner, { name: 'Called', definition: webhook });
      const same = await replaceRule(web.db, owner, {
        id: first.id,
        version: 1,
        name: 'Called again',
        definition: webhook,
      });
      expect(same.hookToken).toBeNull();
      expect(await recordRuleHookCall(web.db, first.hookToken!, { title: 'x' }, unlocked)).toBe(
        true,
      );
      // Set off by something else now, so the address stops, and coming back to one makes a new one.
      const other = await replaceRule(web.db, owner, {
        id: same.id,
        version: 1,
        name: 'Overdue',
        definition,
      });
      expect(await recordRuleHookCall(web.db, first.hookToken!, { title: 'x' }, unlocked)).toBe(
        false,
      );
      const back = await replaceRule(web.db, owner, {
        id: other.id,
        version: 1,
        name: 'Called',
        definition: webhook,
      });
      expect(back.hookToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
      expect(back.hookToken).not.toBe(first.hookToken);
      await removeRule(web.db, owner, back.id);
    });

    describe('what the old rule did', () => {
      const says = (trigger: Record<string, unknown>) => {
        const body = `Rule note ${randomUUID()}`;
        return { body, definition: { trigger, actions: [{ kind: 'comment', body }] } };
      };
      const told = async (body: string) =>
        (
          await withTenantTx(web.db, owner, (tx) =>
            tx.select().from(workComments).where(eq(workComments.body, body)),
          )
        ).length;
      const firingsOf = (ruleId: string) =>
        withTenantTx(web.db, owner, (tx) =>
          tx.select().from(automationFirings).where(eq(automationFirings.ruleId, ruleId)),
        );
      const pass = () => runAutomationRules(worker.db, service, new Date());
      const swap = async (id: string, changed: ReturnType<typeof says>['definition']) =>
        (
          await replaceRule(web.db, owner, {
            id,
            version: 1,
            name: 'Changed',
            definition: changed,
          })
        ).id;

      it('is not done again for the same due date, through two replacements', async () => {
        const note = says({ kind: 'overdue', days: 1 });
        const work = await createWorkUnit(web.db, owner, {
          title: 'Late once',
          dueAt: new Date(Date.now() - 3 * DAY),
        });
        const { id } = await createRule(web.db, owner, { name: 'First', ...note });
        await pass();
        expect(await told(note.body)).toBeGreaterThan(0);
        const first = await firingsOf(id);
        const about = await told(note.body);

        const second = await swap(id, note.definition);
        await pass();
        const third = await swap(second, note.definition);
        await pass();
        expect(await told(note.body)).toBe(about);
        // Carried to the microsecond, and gone from the rules that were replaced.
        const key = (one: { fireKey: string }) => one.fireKey;
        const kept = await firingsOf(third);
        expect(kept.map(key).sort()).toEqual(first.map(key).sort());
        expect(kept.find((one) => one.workUnitId === work.id)).toMatchObject({
          outcome: 'done',
          firedAt: first.find((one) => one.workUnitId === work.id)!.firedAt,
        });
        expect(await firingsOf(id)).toEqual([]);

        // A new due date is a new happening.
        const now = await getWorkUnit(web.db, owner, work.id);
        await updateWorkUnit(web.db, owner, work.id, now.version, {
          dueAt: new Date(Date.now() - 2 * DAY),
        });
        await pass();
        expect(await told(note.body)).toBe(about + 1);
        await removeRule(web.db, owner, third);
      });

      it('is not done again for the same event, through two replacements', async () => {
        const note = says({ kind: 'status_changed', to: 'ready' });
        const { id } = await createRule(web.db, owner, { name: 'Ready', ...note });
        await pass();
        const { rows } = await su.query<{ at: string }>(
          'select events_after::text as at from work.automation_cursors where organization_id = $1',
          [people.a.organizationId],
        );
        const work = await createWorkUnit(web.db, owner, { title: 'Made ready' });
        await transitionWorkUnit(web.db, owner, { id: work.id, expectedVersion: 1, to: 'ready' });
        await pass();
        expect(await told(note.body)).toBe(1);

        const third = await swap(await swap(id, note.definition), note.definition);
        // The same events once more, as after a pass that was cut short before it kept its place.
        await inFixtureTenant(su, people.a.organizationId, () =>
          su.query(
            `update work.automation_cursors set events_after = $2::timestamptz, events_after_id = null
              where organization_id = $1`,
            [people.a.organizationId, rows[0]!.at],
          ),
        );
        await pass();
        expect(await told(note.body)).toBe(1);
        expect(await firingsOf(third)).toHaveLength(1);
        await removeRule(web.db, owner, third);
      });

      it('counts as done when the worker was in the middle of it', async () => {
        const note = says({ kind: 'overdue', days: 1 });
        const dueAt = new Date(Date.now() - 5 * DAY);
        const work = await createWorkUnit(web.db, owner, { title: 'Half way', dueAt });
        const { id } = await createRule(web.db, owner, { name: 'Interrupted', ...note });
        await withTenantTx(worker.db, service, (tx) =>
          tx.insert(automationFirings).values({
            organizationId: service.organizationId,
            ruleId: id,
            fireKey: `overdue:${dueAt.toISOString()}`,
            workUnitId: work.id,
          }),
        );
        const next = await swap(id, note.definition);
        await pass();
        expect((await firingsOf(next)).find((one) => one.workUnitId === work.id)).toMatchObject({
          outcome: 'refused',
          resultCode: 'REPLACED',
        });
        await removeRule(web.db, owner, next);
      });

      it('cannot be written by an administrator for any other rule', async () => {
        const { id } = await createRule(web.db, owner, { name: 'Already there', definition });
        const write = (values: Partial<typeof automationFirings.$inferInsert>) =>
          expect(
            withTenantTx(web.db, owner, (tx) =>
              tx.insert(automationFirings).values({
                organizationId: owner.organizationId,
                ruleId: id,
                fireKey: 'overdue:generated',
                outcome: 'done',
                settledAt: new Date(),
                ...values,
              }),
            ),
          ).rejects.toSatisfy((error: unknown) => pgCode(error) === '42501');
        await write({});
        await write({ outcome: 'claimed', settledAt: null });
        await removeRule(web.db, owner, id);
      });
    });
  });

  describe('more than fits in one pass', () => {
    const busy = () => createServiceContext(people.b.organizationId);

    it('misses nothing when more than a page of events has one time, and repeats nothing', async () => {
      const work = await createWorkUnit(web.db, stranger, { title: 'Much moved' });
      const { id } = await createRule(web.db, stranger, {
        name: 'Every move',
        definition: {
          trigger: { kind: 'status_changed', to: 'blocked' },
          actions: [{ kind: 'alert', to: 'rule_owner' }],
        },
      });
      // Starts the company's place, if no pass has run yet.
      await runAutomationRules(worker.db, busy(), new Date());
      let seen = 0;
      // A time in whole milliseconds used to lose the rest, and any other to bring one page back for ever.
      for (const precision of ['microseconds', 'milliseconds']) {
        // 505 the rule does not want, which fill the first page, then 60 it does, more than it does in one pass.
        await inFixtureTenant(su, people.b.organizationId, () =>
          su.query(
            `insert into platform.domain_events
               (organization_id, id, event_type, aggregate_type, aggregate_id, aggregate_version,
                actor_type, classification, payload, occurred_at)
             select $1, (case when n <= 505 then '0' else 'f' end
                 || substr(md5($2 || n::text), 2, 11) || '4' || substr(md5(n::text), 1, 3)
                 || '8' || substr(md5(n::text || $2), 1, 15))::uuid,
               case when n <= 505 then 'work.owner_changed' else 'work.transitioned' end,
               'work_unit', $3, 1, 'user', 'internal', '{"to":"blocked"}',
               date_trunc($2, now()) + interval '1 hour'
             from generate_series(1, 565) n`,
            [people.b.organizationId, precision, work.id],
          ),
        );
        const settled: number[] = [];
        for (let pass = 0; pass < 4; pass += 1)
          settled.push(
            await runAutomationRules(worker.db, busy(), new Date(Date.now() + 2 * 3_600_000)),
          );
        expect(settled).toEqual([0, 50, 10, 0]);
        seen += 60;
        const done = await withTenantTx(web.db, stranger, (tx) =>
          tx.select().from(automationFirings).where(eq(automationFirings.ruleId, id)),
        );
        expect(done).toHaveLength(seen);
        expect(done.every((one) => one.outcome === 'done')).toBe(true);
      }
      await removeRule(web.db, stranger, id);
    });

    it('keeps the calls it had no room for until the next pass', async () => {
      const { id, hookToken } = await createRule(web.db, stranger, {
        name: 'Many calls',
        definition: {
          trigger: { kind: 'webhook' },
          actions: [{ kind: 'create_work', title: 'Burst {title}' }],
        },
      });
      for (let n = 0; n < 60; n += 1)
        expect(await recordRuleHookCall(web.db, hookToken!, { title: `${n}` }, unlocked)).toBe(
          true,
        );
      const settled: number[] = [];
      for (let pass = 0; pass < 3; pass += 1)
        settled.push(await runAutomationRules(worker.db, busy(), new Date()));
      expect(settled).toEqual([50, 10, 0]);
      await removeRule(web.db, stranger, id);
    });
  });

  it('keeps the events from people at the web tier', async () => {
    const seen = await withTenantTx(web.db, owner, (tx) => tx.select().from(automationEvents));
    expect(seen).toEqual([]);
    // And a web login cannot pretend to be a rule's address without the secret.
    await expect(
      web.db.transaction(
        { 'app.organization_id': people.a.organizationId, 'app.actor_type': 'service' },
        (tx) =>
          tx.execute(
            sql`insert into work.automation_events (organization_id, kind, rule_id) select organization_id, 'webhook', id from work.automation_rules limit 1`,
          ),
      ),
    ).resolves.toMatchObject({ rowCount: 0 });
  });
});
