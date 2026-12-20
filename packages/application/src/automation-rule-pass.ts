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
import { createDelegatedContext, withStandingInstruction } from '@ensemus/database/service';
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
import { and, asc, eq, gt, inArray, lte, notInArray, or, sql } from 'drizzle-orm';
import { AppError } from './errors';
import {
  createScheduledWorkInTx,
  loadReadable,
  notify,
  setOwner,
  updateWorkUnit,
  visibleTo,
} from './work';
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
        // Work named while it was being made stays named, even when a later step was refused.
        ...(outcome.workUnitId ? { workUnitId: outcome.workUnitId } : {}),
        // The database's clock, as fired_at and the events' own times are, so the three compare.
        settledAt: sql`now()`,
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
  service: TenantContext,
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
  // Named on the firing first: the rule may then read and comment on this work, and no other (0914).
  await withTenantTx(database, service, (tx) =>
    tx
      .update(automationFirings)
      .set({ workUnitId: id })
      .where(
        and(
          eq(automationFirings.ruleId, rule.id),
          eq(automationFirings.fireKey, fire.key),
          eq(automationFirings.outcome, 'claimed'),
        ),
      ),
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

/**
 * What a rule may act on: public or internal work its person can read now, narrowed as the rule says. The
 * worker reads it as itself, holding each row to the person's own access, so a rule never sees more.
 */
function withinRule(person: TenantContext, definition: RuleDefinition) {
  const { projectId, classification } = definition.conditions;
  return and(
    visibleTo(person),
    projectId ? eq(workUnits.projectId, projectId) : undefined,
    classification
      ? eq(workUnits.classification, classification)
      : inArray(workUnits.classification, ['public', 'internal']),
  );
}

/** Of the work some events are about, what this rule may act on. */
async function eventCandidates(
  database: AppDatabase,
  service: TenantContext,
  person: TenantContext,
  definition: RuleDefinition,
  events: readonly WorkEvent[],
): Promise<Fire[]> {
  const matched = events.filter((event) => eventMatches(definition, event));
  if (matched.length === 0) return [];
  const rows = await withTenantTx(database, service, (tx) =>
    tx
      .select({ id: workUnits.id })
      .from(workUnits)
      .where(
        and(
          inArray(workUnits.id, [...new Set(matched.map((event) => event.workUnitId))]),
          withinRule(person, definition),
        ),
      ),
  );
  const allowed = new Set(rows.map((row) => row.id));
  return matched
    .filter((event) => allowed.has(event.workUnitId))
    .map((event) => ({ key: eventFireKey(event.id), workUnitId: event.workUnitId }));
}

/** Work a time trigger picks that this rule has not already acted on for the same due date. */
async function timeCandidates(
  database: AppDatabase,
  service: TenantContext,
  person: TenantContext,
  ruleId: string,
  definition: RuleDefinition,
  now: Date,
): Promise<Fire[]> {
  const window = timeWindow(definition.trigger, now);
  if (!window) return [];
  const rows = await withTenantTx(database, service, (tx) =>
    tx
      .select({ id: workUnits.id, dueAt: workUnits.dueAt })
      .from(workUnits)
      .where(
        and(
          lte(workUnits.dueAt, window.before),
          window.after ? gt(workUnits.dueAt, window.after) : sql`true`,
          notInArray(workUnits.status, [...TERMINAL_STATES]),
          withinRule(person, definition),
          sql`not exists (select 1 from work.automation_firings f where f.organization_id = ${workUnits.organizationId}
            and f.rule_id = ${ruleId}::uuid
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

type WorkEvent = { id: string; type: string; workUnitId: string; to: string | null; at: string };

/**
 * The company's work events since the worker last looked. The first pass starts from now. Everything one
 * transaction wrote has one time, so a place is a time and an event's ID. It is compared and kept in SQL: a
 * Date drops the microseconds, and then the same page would come back for ever.
 */
async function newWorkEvents(database: AppDatabase, service: TenantContext, now: Date) {
  return withTenantTx(database, service, async (tx) => {
    const [cursor] = await tx.select().from(automationCursors);
    if (!cursor) {
      await tx
        .insert(automationCursors)
        .values({ organizationId: service.organizationId, eventsAfter: now })
        .onConflictDoNothing();
      return {
        events: [] as WorkEvent[],
        advance: async (_last: WorkEvent | undefined) => undefined,
      };
    }
    const rows = await tx
      .select({
        id: domainEvents.id,
        type: domainEvents.eventType,
        aggregateId: domainEvents.aggregateId,
        payload: domainEvents.payload,
        at: sql<string>`${domainEvents.occurredAt}::text`,
      })
      .from(domainEvents)
      .innerJoin(
        automationCursors,
        eq(automationCursors.organizationId, domainEvents.organizationId),
      )
      .where(
        and(
          or(
            gt(domainEvents.occurredAt, automationCursors.eventsAfter),
            and(
              eq(domainEvents.occurredAt, automationCursors.eventsAfter),
              gt(domainEvents.id, automationCursors.eventsAfterId),
            ),
          ),
          lte(domainEvents.occurredAt, now),
          inArray(domainEvents.eventType, ['work.transitioned', 'work.owner_changed']),
          // What a rule changed sets off no rule, so two rules can never pass work back and forth.
          sql`not exists (select 1 from work.automation_firings f
            where f.organization_id = ${domainEvents.organizationId} and f.work_unit_id = ${domainEvents.aggregateId}
              and f.outcome <> 'claimed' and ${domainEvents.occurredAt} between f.fired_at and f.settled_at)`,
        ),
      )
      .orderBy(asc(domainEvents.occurredAt), asc(domainEvents.id))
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
    return {
      events,
      advance: async (last: WorkEvent | undefined) => {
        if (!last) return;
        await withTenantTx(database, service, (inner) =>
          inner
            .update(automationCursors)
            .set({
              eventsAfter: sql`${last.at}::timestamptz`,
              eventsAfterId: last.id,
              updatedAt: new Date(),
            })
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
  // What a rule had no room for this time. It stays waiting, and the claims keep the others from acting twice.
  const left = new Set<string>();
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
      fires.push(...(await timeCandidates(database, service, person, rule.id, definition, now)));
    } else if (WORK_TRIGGERS.has(trigger.kind)) {
      fires.push(...(await eventCandidates(database, service, person, definition, events)));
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
    for (const fire of fires.slice(FIRINGS_PER_PASS)) left.add(fire.key);
    const acting = withStandingInstruction(person, { kind: 'rule', ref: rule.id });
    for (const fire of fires.slice(0, FIRINGS_PER_PASS)) {
      if (!(await claim(database, service, rule, fire))) continue;
      let outcome: { status: 'done' | 'refused'; code: string; workUnitId: string | null };
      try {
        const id = fire.workUnitId
          ? await actOnWork(database, acting, rule, definition, fire, now)
          : await actOnArrival(database, service, acting, rule, definition, fire);
        outcome = { status: 'done', code: 'DONE', workUnitId: id };
      } catch (error) {
        outcome = { status: 'refused', code: codeOf(error), workUnitId: fire.workUnitId };
      }
      await settle(database, service, rule, fire.key, outcome);
      settled += 1;
    }
  }
  const stop = events.findIndex((event) => left.has(eventFireKey(event.id)));
  await advance(stop === -1 ? events.at(-1) : events[stop - 1]);
  // Each of these has now been offered to every rule that wanted it; nothing waits on it any more.
  const offered = arrivals.filter((arrival) => !left.has(eventFireKey(arrival.id)));
  if (offered.length > 0)
    await withTenantTx(database, service, (tx) =>
      tx
        .update(automationEvents)
        .set({ status: 'done', settledAt: now })
        .where(
          and(
            eq(automationEvents.status, 'pending'),
            inArray(
              automationEvents.id,
              offered.map((arrival) => arrival.id),
            ),
          ),
        ),
    );
  return settled;
}
