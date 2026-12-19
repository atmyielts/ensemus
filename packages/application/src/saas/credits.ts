// Owned by the credits slice (BILL-04, BILL-05). See docs/06-delivery/m8-slices.md and ADR-032 D2, D9.
import {
  billingPeriods,
  creditAccounts,
  creditLedger,
  memberships,
  organizations,
  subscriptions,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { withAccountTx } from '@ensemus/database/account';
import { can } from '@ensemus/domain/policy';
import { priceUsage, type RateCardFacts } from '@ensemus/saas/catalog';
import { creditKeys } from '@ensemus/saas/credits';
import {
  AGGREGATE_ORGANIZATION,
  CREDITS_EXHAUSTED,
  NOTIFY_CREDITS_EXHAUSTED,
  organizationTargetRef,
} from '@ensemus/saas/events';
import type { UsageEntry } from '@ensemus/saas/usage';
import { and, desc, eq, gt, lte } from 'drizzle-orm';
import { loadEntitlementMetadataInTx } from './entitlement-metadata';
import { AppError } from '../errors';
import { idSchema } from '../ids';
import { emit } from '../events';
import { notify } from '../work';
import { loadPlanTerms, requirePublishedRateCard } from './catalog';
import type { UsageLedgerPort } from './ports';
import { recordBillingStuckInTx } from './stuck';

export type CreditSummary = {
  /** Null for BYOM, whose provider bills its customer, so Ensemus shows no balance at all. */
  balanceMicrocredits: bigint | null;
  includedMicrocredits: bigint | null;
  overagePolicy: 'pause' | 'explicit_top_up' | null;
  recent: readonly { kind: string; amountMicrocredits: bigint; occurredAt: Date }[];
};

/** `billing.view`. */
export async function getCreditSummary(
  database: AppDatabase,
  context: TenantContext,
): Promise<CreditSummary> {
  if (context.actorType !== 'user' || !can(context.role, 'billing.view'))
    throw new AppError('NOT_FOUND');
  return withAccountTx(database, context, async (tx) => {
    const [org] = await tx
      .select()
      .from(organizations)
      .where(eq(organizations.id, context.organizationId));
    if (!org || org.lifecycle === 'deleted') throw new AppError('NOT_FOUND');
    if (org.commercialMode !== 'cloud')
      return {
        balanceMicrocredits: null,
        includedMicrocredits: null,
        overagePolicy: null,
        recent: [],
      };
    const [sub] = await tx
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.organizationId, context.organizationId))
      .orderBy(desc(subscriptions.createdAt), desc(subscriptions.id))
      .limit(1);
    const plan = sub ? await loadPlanTerms(tx, sub.planVersionId) : null;
    const recent = await tx
      .select({
        kind: creditLedger.kind,
        amountMicrocredits: creditLedger.amountMicrocredits,
        occurredAt: creditLedger.occurredAt,
      })
      .from(creditLedger)
      .where(eq(creditLedger.organizationId, context.organizationId))
      .orderBy(desc(creditLedger.occurredAt), desc(creditLedger.id))
      .limit(100);
    return {
      balanceMicrocredits: await loadCreditBalanceInTx(tx, context),
      includedMicrocredits: plan?.includedMicrocredits ?? null,
      overagePolicy: plan?.overagePolicy ?? null,
      recent,
    };
  });
}

/** Service only, once per period, by key. A plan with no allowance allocates nothing. */
export async function allocatePeriodCreditsInTx(
  tx: Tx,
  context: TenantContext,
  input: { billingPeriodId: string; includedMicrocredits: bigint; rateCardId: string },
): Promise<void> {
  if (context.actorType !== 'service') throw new AppError('NOT_FOUND');
  if (
    !idSchema.safeParse(input.billingPeriodId).success ||
    !idSchema.safeParse(input.rateCardId).success ||
    input.includedMicrocredits < 0n
  )
    throw new AppError('INVALID_INPUT');
  const [period] = await tx
    .select()
    .from(billingPeriods)
    .where(
      and(
        eq(billingPeriods.organizationId, context.organizationId),
        eq(billingPeriods.id, input.billingPeriodId),
      ),
    );
  if (!period) throw new AppError('NOT_FOUND');
  const plan = await loadPlanTerms(tx, period.planVersionId);
  if (
    !plan ||
    plan.commercialMode !== 'cloud' ||
    plan.rateCardId !== input.rateCardId ||
    period.rateCardId !== input.rateCardId ||
    plan.includedMicrocredits !== input.includedMicrocredits
  )
    throw new AppError('INVALID_INPUT');
  await requirePublishedRateCard(tx, input.rateCardId);
  if (input.includedMicrocredits === 0n) return;
  await tx
    .insert(creditLedger)
    .values({
      organizationId: context.organizationId,
      idempotencyKey: creditKeys.allocation(input.billingPeriodId),
      kind: 'allocation',
      amountMicrocredits: input.includedMicrocredits,
      billingPeriodId: input.billingPeriodId,
      rateCardId: input.rateCardId,
    })
    .onConflictDoNothing();
}

type PricedEntry =
  | {
      kind: 'priced';
      amount: bigint;
      period: typeof billingPeriods.$inferSelect;
      originalId: string | null;
    }
  /** `waiting` has no price only because the next period is not open yet, which the sweep may put right. */
  | { kind: 'waiting' | 'stuck'; reasonCode: string; targetRef: string };

/** Prices one entry, or says why it has no price. It never guesses one (ADR-032 D2). */
async function priceEntryInTx(
  tx: Tx,
  context: TenantContext,
  entry: UsageEntry,
): Promise<PricedEntry> {
  const [original] =
    entry.status === 'correction' && entry.correctsUsageId
      ? await tx.select().from(creditLedger).where(eq(creditLedger.usageRef, entry.correctsUsageId))
      : [];
  const waiting = (reasonCode: string) =>
    ({
      kind: 'waiting',
      reasonCode,
      targetRef: `organization:${context.organizationId}`,
    }) as const;
  // What it corrects has not been charged, so there is nothing to give back yet.
  if (entry.status === 'correction' && !original) return waiting('CORRECTED_USAGE_UNPRICED');
  const [period] = original?.billingPeriodId
    ? await tx.select().from(billingPeriods).where(eq(billingPeriods.id, original.billingPeriodId))
    : await tx
        .select()
        .from(billingPeriods)
        .where(
          and(
            eq(billingPeriods.organizationId, context.organizationId),
            lte(billingPeriods.startsAt, entry.occurredAt),
            gt(billingPeriods.endsAt, entry.occurredAt),
          ),
        )
        .orderBy(desc(billingPeriods.startsAt))
        .limit(1);
  if (!period) return waiting('BILLING_PERIOD_MISSING');
  const stuck = (reasonCode: string) =>
    ({ kind: 'stuck', reasonCode, targetRef: `billing_period:${period.id}` }) as const;
  if (!period.rateCardId) return stuck('RATE_CARD_MISSING');
  let card: RateCardFacts;
  try {
    card = await requirePublishedRateCard(tx, period.rateCardId);
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    return stuck(error.code);
  }
  const priced = priceUsage(
    card,
    [{ meter: entry.meter, unit: entry.unit, quantity: entry.quantity }],
    original ? period.startsAt : entry.occurredAt,
  );
  if (!priced.ok) return stuck(priced.code);
  const amount = -priced.meters[0]!.microcredits;
  if (
    amount < -9223372036854775808n ||
    amount > 9223372036854775807n ||
    (entry.status !== 'correction' && amount > 0n)
  )
    return stuck('USAGE_AMOUNT_INVALID');
  return { kind: 'priced', amount, period, originalId: original?.id ?? null };
}

export type ConsumedPage = {
  entries: number;
  microcredits: bigint;
  exhausted: boolean;
  more: boolean;
  /** Where the next page of this cycle starts: the last entry seen, priced or not. */
  lastEntryId: string | null;
  /** Entries the next period may give a price. */
  waiting: number;
  /** Why entries on this page could not be priced, each code once. They are recorded, and stay unconsumed. */
  stuckCodes: readonly string[];
};

/**
 * Service only. Reads new ledger entries through the port and writes one consumption row per billable entry,
 * keyed by the entry's own ID, so it can run any number of times. Priced by the period's card. One with no
 * price is recorded for an operator and left unconsumed, and the entries after it are still priced. A
 * non-billable entry is skipped, so BYOM is never charged (QA-027). Emits CREDITS_LOW and CREDITS_EXHAUSTED
 * once each, on crossing.
 *
 * `pastEntryId` pages one cycle, and is null for its first page. A caller that leaves it out is told of more
 * only while pages still get something done, since it would see the same unpriced entries again for ever.
 * `settled` says the periods have moved on, so use that still has none is recorded too.
 */
export async function consumeUsage(
  database: AppDatabase,
  context: TenantContext,
  usage: UsageLedgerPort,
  input: { limit: number; pastEntryId?: string | null; settled?: boolean },
): Promise<ConsumedPage> {
  if (context.actorType !== 'service') throw new AppError('NOT_FOUND');
  if (
    !Number.isSafeInteger(input.limit) ||
    input.limit < 1 ||
    input.limit > 1000 ||
    (input.pastEntryId != null && !idSchema.safeParse(input.pastEntryId).success)
  )
    throw new AppError('INVALID_INPUT');
  return withAccountTx(database, context, async (tx) => {
    const [org] = await tx
      .select()
      .from(organizations)
      .where(eq(organizations.id, context.organizationId))
      .for('no key update');
    if (!org || org.lifecycle === 'deleted') throw new AppError('NOT_FOUND');
    if (org.commercialMode !== 'cloud')
      return {
        entries: 0,
        microcredits: 0n,
        exhausted: false,
        more: false,
        lastEntryId: null,
        waiting: 0,
        stuckCodes: [],
      };
    await tx
      .insert(creditAccounts)
      .values({ organizationId: context.organizationId })
      .onConflictDoNothing();
    const [account] = await tx
      .select()
      .from(creditAccounts)
      .where(eq(creditAccounts.organizationId, context.organizationId))
      .for('update');
    const page = await usage.listSince(tx, context, {
      after: account!.usageCursor,
      limit: input.limit,
      pastEntryId: input.pastEntryId ?? null,
    });
    let entries = 0;
    let microcredits = 0n;
    let waiting = 0;
    const stuck = new Map<string, { reasonCode: string; targetRef: string }>();
    for (const entry of page.entries) {
      if (!entry.billable) continue;
      if (!idSchema.safeParse(entry.id).success || !Number.isFinite(entry.occurredAt.getTime()))
        throw new AppError('INVALID_INPUT');
      const [existing] = await tx
        .select({ id: creditLedger.id })
        .from(creditLedger)
        .where(eq(creditLedger.idempotencyKey, creditKeys.consumption(entry.id)));
      if (existing) continue;
      const result = await priceEntryInTx(tx, context, entry);
      if (result.kind !== 'priced') {
        if (result.kind === 'waiting') waiting += 1;
        if (result.kind === 'stuck' || input.settled)
          stuck.set(`${result.targetRef}:${result.reasonCode}`, result);
        continue;
      }
      const written = await tx
        .insert(creditLedger)
        .values({
          organizationId: context.organizationId,
          idempotencyKey: creditKeys.consumption(entry.id),
          kind: result.originalId ? 'correction' : 'consumption',
          amountMicrocredits: result.amount,
          billingPeriodId: result.period.id,
          rateCardId: result.period.rateCardId,
          usageRef: entry.id,
          correctsId: result.originalId,
        })
        .onConflictDoNothing()
        .returning({ id: creditLedger.id });
      if (written.length) {
        entries += 1;
        microcredits -= result.amount;
      }
    }
    for (const { reasonCode, targetRef } of stuck.values())
      await recordBillingStuckInTx(tx, context, {
        action: 'billing.usage_unpriced',
        targetRef,
        reasonCode,
      });
    const cursorMoved = page.nextCursor !== null && page.nextCursor !== account!.usageCursor;
    if (cursorMoved)
      await tx
        .update(creditAccounts)
        .set({ usageCursor: page.nextCursor, updatedAt: new Date() })
        .where(eq(creditAccounts.organizationId, context.organizationId));
    const balance = await loadCreditBalanceInTx(tx, context);
    if (account!.balanceMicrocredits > 0n && balance <= 0n) {
      await emit(tx, context, {
        eventType: CREDITS_EXHAUSTED,
        aggregateType: AGGREGATE_ORGANIZATION,
        aggregateId: context.organizationId,
        aggregateVersion: account!.version + entries,
        classification: 'internal',
        payload: { organization_id: context.organizationId },
      });
      const owners = await tx
        .select({ id: memberships.id })
        .from(memberships)
        .where(and(eq(memberships.role, 'owner'), eq(memberships.status, 'active')));
      await notify(
        tx,
        context,
        owners.map((row) => row.id),
        NOTIFY_CREDITS_EXHAUSTED,
        organizationTargetRef(context.organizationId),
      );
    }
    const more = page.more ?? page.nextCursor !== null;
    return {
      entries,
      microcredits,
      exhausted: balance <= 0n,
      more: more && (input.pastEntryId !== undefined || entries > 0 || cursorMoved),
      lastEntryId: page.entries.at(-1)?.id ?? null,
      waiting,
      stuckCodes: [...new Set([...stuck.values()].map((item) => item.reasonCode))],
    };
  });
}

/** What the entitlement check asks when a Cloud model call is about to start. */
export async function loadCreditBalanceInTx(tx: Tx, context: TenantContext): Promise<bigint> {
  // The SQL function checks the real caller and current tenant; no raw account/usage cursor read.
  if (!context.organizationId) throw new AppError('NOT_FOUND');
  return (await loadEntitlementMetadataInTx(tx, context)).balanceMicrocredits;
}
