// Rules that act on work by themselves (ADR-053), the platform worker's half. Each rule acts as the person
// who saved it, through the same services as on a work page, and only on work that person may act on now.
// A firing is claimed before anything is done, under a key that makes a second pass do nothing, and settled
// with what happened. A rule whose person left is paused, never moved to someone else.
import { createHash } from 'node:crypto';
import {
  automationCursors,
  automationEvents,
  automationFirings,
  automationRules,
  domainEvents,
  TenantAccessDenied,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext } from '@ensemus/database/service';
import {
  FIRINGS_PER_PASS,
  MAX_RULES,
  WORK_TRIGGERS,
  eventFireKey,
  fillTitle,
  parseRuleDefinition,
  timeFireKey,
  timeWindow,
  type RuleAction,
  type RuleDefinition,
} from '@ensemus/domain/automation-rules';
import { TERMINAL_STATES } from '@ensemus/domain/work-unit';
import { and, asc, eq, gt, inArray, lte, notInArray, sql } from 'drizzle-orm';
import { AppError } from './errors';
import { createScheduledWorkInTx, loadReadable, notify, setOwner, updateWorkUnit } from './work';
import { addDelegatedWorkComment } from './work-comments';

export const NOTIFY_RULE_FIRED = 'automation.rule_fired';
const EVENTS_PER_PASS = 500;
const DAY_MS = 86_400_000;

type RuleRow = typeof automationRules.$inferSelect;
type Fire = {
  key: string;
  workUnitId: string | null;
  arrival?: { title: string | null; sender: string | null };
};

/** A request key a service accepts as an ID, derived from the rule and the occurrence. Same in, same out. */
export function keyedId(ruleId: string, fireKey: string): string {
  const hex = createHash('sha256').update(`${ruleId}:${fireKey}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function codeOf(error: unknown): string {
  if (error instanceof TenantAccessDenied) return 'PERSON_LEFT';
  if (!(error instanceof AppError)) return 'FAILED';
  if (error.code === 'FORBIDDEN' || error.code === 'NOT_FOUND') return 'NOT_ALLOWED';
  if (error.code === 'VERSION_CONFLICT' || error.code === 'INVALID_STATE') return 'STALE';
  return error.code.length <= 40 ? error.code : 'FAILED';
}

async function pause(database: AppDatabase, service: TenantContext, rule: RuleRow, code: string) {
  await withTenantTx(database, service, (tx) =>
    tx
      .update(automationRules)
      .set({ status: 'paused', stopCode: code, version: rule.version + 1, updatedAt: new Date() })
      .where(and(eq(automationRules.id, rule.id), eq(automationRules.version, rule.version))),
  );
}

/** Claims one occurrence for one rule. False when a pass has already claimed it. */
async function claim(database: AppDatabase, service: TenantContext, rule: RuleRow, fire: Fire) {
  const inserted = await withTenantTx(database, service, (tx) =>
    tx
      .insert(automationFirings)
      .values({
        organizationId: service.organizationId,
        ruleId: rule.id,
        fireKey: fire.key,
        workUnitId: fire.workUnitId,
      })
      .onConflictDoNothing()
      .returning({ key: automationFirings.fireKey }),
  );
  return inserted.length === 1;
}

async function settle(
  database: AppDatabase,
  service: TenantContext,
  rule: RuleRow,
  key: string,
  outcome: { status: 'done' | 'refused'; code: string; workUnitId: string | null },
) {
  await withTenantTx(database, service, (tx) =>
    tx
      .update(automationFirings)
      .set({
        outcome: outcome.status,
        resultCode: outcome.code,
        workUnitId: outcome.workUnitId,
        settledAt: new Date(),
      })
      .where(
        and(
          eq(automationFirings.ruleId, rule.id),
          eq(automationFirings.fireKey, key),
          eq(automationFirings.outcome, 'claimed'),
        ),
      ),
  );
}

async function alert(
  database: AppDatabase,
  person: TenantContext,
  action: Extract<RuleAction, { kind: 'alert' }>,
  workUnitId: string,
) {
  await withTenantTx(database, person, async (tx) => {
    const work = await loadReadable(tx, person, workUnitId);
    const to =
      action.to === 'owner'
        ? work.ownerMembershipId
        : action.to === 'rule_owner'
          ? person.membershipId
          : action.membershipId;
    await notify(tx, person, [to], NOTIFY_RULE_FIRED, `work_unit:${work.id}`);
  });
}

/** Does what the rule says to one piece of work, in order, as its person. The first refusal stops it. */
async function actOnWork(
  database: AppDatabase,
  person: TenantContext,
  rule: RuleRow,
  definition: RuleDefinition,
  fire: Fire,
  now: Date,
) {
  const id = fire.workUnitId!;
  const current = () => withTenantTx(database, person, (tx) => loadReadable(tx, person, id));
  for (const action of definition.actions) {
    switch (action.kind) {
      case 'reassign': {
        const work = await current();
        if (work.ownerMembershipId === action.membershipId) break;
        await setOwner(database, person, {
          id,
          expectedVersion: work.version,
          ownerMembershipId: action.membershipId,
        });
        break;
      }
      case 'move_due': {
        const work = await current();
        const from = work.dueAt && work.dueAt > now ? work.dueAt : now;
        await updateWorkUnit(database, person, id, work.version, {
          dueAt: new Date(from.getTime() + action.days * DAY_MS),
        });
        break;
      }
      case 'comment':
        await addDelegatedWorkComment(database, person, {
          workUnitId: id,
          requestKey: keyedId(rule.id, `${fire.key}:comment`),
          body: action.body,
        });
        break;
      case 'alert':
        await alert(database, person, action, id);
        break;
      case 'create_work':
        throw new AppError('INVALID_STATE');
    }
  }
  return id;
}

/** Makes the work an arrival asks for, as the rule's person, then does the rest to that work. */
async function actOnArrival(
  database: AppDatabase,
  person: TenantContext,
  rule: RuleRow,
  definition: RuleDefinition,
  fire: Fire,
) {
  const make = definition.actions.find((a) => a.kind === 'create_work');
  if (!make || make.kind !== 'create_work') throw new AppError('INVALID_STATE');
  const id = await withTenantTx(database, person, (tx) =>
    createScheduledWorkInTx(tx, person, {
      title: fillTitle(make.title, {
        ...(fire.arrival?.title ? { title: fire.arrival.title } : {}),
        ...(fire.arrival?.sender ? { from: fire.arrival.sender } : {}),
      }),
      requestKey: keyedId(rule.id, fire.key),
    }),
  );
  for (const action of definition.actions) {
    if (action.kind === 'alert') await alert(database, person, action, id);
    if (action.kind === 'comment')
      await addDelegatedWorkComment(database, person, {
        workUnitId: id,
        requestKey: keyedId(rule.id, `${fire.key}:comment`),
        body: action.body,
      });
  }
  return id;
}

/** Work a time trigger picks, read as the rule's person, so a rule never sees more than they do. */
async function timeCandidates(
  database: AppDatabase,
  person: TenantContext,
  definition: RuleDefinition,
  now: Date,
): Promise<Fire[]> {
  const window = timeWindow(definition.trigger, now);
  if (!window) return [];
  const conditions = definition.conditions;
  const rows = await withTenantTx(database, person, (tx) =>
    tx
      .select({ id: workUnits.id, dueAt: workUnits.dueAt })
      .from(workUnits)
      .where(
        and(
          lte(workUnits.dueAt, window.before),
          window.after ? gt(workUnits.dueAt, window.after) : sql`true`,
          notInArray(workUnits.status, [...TERMINAL_STATES]),
          conditions.projectId ? eq(workUnits.projectId, conditions.projectId) : sql`true`,
          conditions.classification
            ? eq(workUnits.classification, conditions.classification)
            : inArray(workUnits.classification, ['public', 'internal']),
          sql`not exists (select 1 from work.automation_firings f where f.organization_id = ${workUnits.organizationId}
            and f.work_unit_id = ${workUnits.id} and f.fire_key = ${definition.trigger.kind} || ':' ||
            to_char(${workUnits.dueAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`,
        ),
      )
      .orderBy(asc(workUnits.dueAt))
      .limit(FIRINGS_PER_PASS),
  );
  return rows.map((row) => ({
    key: timeFireKey(definition.trigger, row.dueAt!),
    workUnitId: row.id,
  }));
}

type WorkEvent = { id: string; type: string; workUnitId: string; to: string | null; at: Date };

/** The company's work events since the worker last looked. The first pass starts from now. */
async function newWorkEvents(database: AppDatabase, service: TenantContext, now: Date) {
  return withTenantTx(database, service, async (tx) => {
    const [cursor] = await tx.select().from(automationCursors);
    if (!cursor) {
      await tx
        .insert(automationCursors)
        .values({ organizationId: service.organizationId, eventsAfter: now })
        .onConflictDoNothing();
      return { events: [] as WorkEvent[], advance: async () => undefined };
    }
    const rows = await tx
      .select({
        id: domainEvents.id,
        type: domainEvents.eventType,
        aggregateId: domainEvents.aggregateId,
        payload: domainEvents.payload,
        at: domainEvents.occurredAt,
      })
      .from(domainEvents)
      .where(
        and(
          gt(domainEvents.occurredAt, cursor.eventsAfter),
          lte(domainEvents.occurredAt, now),
          inArray(domainEvents.eventType, ['work.transitioned', 'work.owner_changed']),
        ),
      )
      .orderBy(asc(domainEvents.occurredAt))
      .limit(EVENTS_PER_PASS);
    const events = rows.map((row) => ({
      id: row.id,
      type: row.type,
      workUnitId: row.aggregateId,
      to:
        typeof (row.payload as { to?: unknown })?.to === 'string'
          ? (row.payload as { to: string }).to
          : null,
      at: row.at,
    }));
    const last = events.at(-1)?.at;
    return {
      events,
      advance: async () => {
        if (!last) return;
        await withTenantTx(database, service, (inner) =>
          inner
            .update(automationCursors)
            .set({ eventsAfter: last, updatedAt: new Date() })
            .where(eq(automationCursors.organizationId, service.organizationId)),
        );
      },
    };
  });
}

function eventMatches(definition: RuleDefinition, event: WorkEvent) {
  const t = definition.trigger;
  if (t.kind === 'owner_changed') return event.type === 'work.owner_changed';
  if (t.kind === 'status_changed')
    return event.type === 'work.transitioned' && (t.to === null || event.to === t.to);
  return false;
}

/**
 * Runs every active rule of one company once. Returns how many occurrences were settled. One rule's failure
 * is recorded on its firing and does not stop the others.
 */
export async function runAutomationRules(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const rules = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(automationRules)
      .where(eq(automationRules.status, 'active'))
      .orderBy(asc(automationRules.createdAt))
      .limit(MAX_RULES),
  );
  const { events, advance } = await newWorkEvents(database, service, now);
  const arrivals = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(automationEvents)
      .where(eq(automationEvents.status, 'pending'))
      .orderBy(asc(automationEvents.receivedAt))
      .limit(EVENTS_PER_PASS),
  );
  let settled = 0;
  for (const rule of rules) {
    const definition = parseRuleDefinition(rule.definition);
    if (!definition) {
      await pause(database, service, rule, 'RULE_UNREADABLE');
      continue;
    }
    let person: TenantContext;
    try {
      person = await createDelegatedContext(
        database,
        service.organizationId,
        rule.createdByMembershipId,
      );
    } catch (error) {
      if (!(error instanceof TenantAccessDenied)) throw error;
      await pause(database, service, rule, 'PERSON_LEFT');
      continue;
    }
    const fires: Fire[] = [];
    const trigger = definition.trigger;
    if (trigger.kind === 'overdue' || trigger.kind === 'due_soon') {
      fires.push(...(await timeCandidates(database, person, definition, now)));
    } else if (WORK_TRIGGERS.has(trigger.kind)) {
      for (const event of events)
        if (eventMatches(definition, event))
          fires.push({ key: eventFireKey(event.id), workUnitId: event.workUnitId });
    } else {
      for (const arrival of arrivals) {
        const mine =
          trigger.kind === 'webhook'
            ? arrival.kind === 'webhook' && arrival.ruleId === rule.id
            : arrival.kind === 'email_received' &&
              (!definition.conditions.emailCategory ||
                (arrival.detail as { category?: unknown }).category ===
                  definition.conditions.emailCategory);
        if (mine)
          fires.push({
            key: eventFireKey(arrival.id),
            workUnitId: null,
            arrival: { title: arrival.title, sender: arrival.sender },
          });
      }
    }
    for (const fire of fires.slice(0, FIRINGS_PER_PASS)) {
      if (!(await claim(database, service, rule, fire))) continue;
      let outcome: { status: 'done' | 'refused'; code: string; workUnitId: string | null };
      try {
        const id = fire.workUnitId
          ? await actOnWork(database, person, rule, definition, fire, now)
          : await actOnArrival(database, person, rule, definition, fire);
        outcome = { status: 'done', code: 'DONE', workUnitId: id };
      } catch (error) {
        outcome = { status: 'refused', code: codeOf(error), workUnitId: fire.workUnitId };
      }
      await settle(database, service, rule, fire.key, outcome);
      settled += 1;
    }
  }
  await advance();
  // Every arrival has now been offered to every rule that wanted it; nothing waits on it any more.
  if (arrivals.length > 0)
    await withTenantTx(database, service, (tx) =>
      tx
        .update(automationEvents)
        .set({ status: 'done', settledAt: now })
        .where(
          and(
            eq(automationEvents.status, 'pending'),
            inArray(
              automationEvents.id,
              arrivals.map((arrival) => arrival.id),
            ),
          ),
        ),
    );
  return settled;
}
