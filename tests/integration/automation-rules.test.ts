// ADR-053 and 0901: rules, as the real roles. Generated data only. Written for CI's database run; it has
// not been run here. The refusals matter most: only an owner or admin sees or saves a rule, a rule acts only
// as its own person, a rule's web address reaches only its own rule, and no company sees another's.
import { randomUUID } from 'node:crypto';
import { AppError, createWorkUnit, getWorkUnit, listMyNotifications } from '@ensemus/application';
import {
  createRule,
  draftRule,
  listRules,
  recordRuleHookCall,
  removeRule,
  setRuleActive,
} from '@ensemus/application/automation-rules';
import { runAutomationRules } from '@ensemus/application/automation-rule-pass';
import {
  automationEvents,
  automationRules,
  openAppDatabase,
  withTenantTx,
  workUnits,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;
  let service: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
    service = createServiceContext(people.a.organizationId);
  });
  afterAll(async () => {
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
