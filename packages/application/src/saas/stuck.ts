// Where an operator sees what the billing cycle could not do (BILL-02, BILL-04). A stuck item is an audit
// row with a code, never an amount, and the cycle carries on without it.
import { auditEvents, type AppDatabase, type TenantContext, type Tx } from '@ensemus/database';
import { withAccountTx } from '@ensemus/database/account';
import { AppError, RETRYABLE_CODES } from '../errors';

export type BillingStuck = {
  action: 'billing.invoice_refused' | 'billing.usage_unpriced' | 'billing.cycle_blocked';
  /** `invoice:<id>`, `billing_period:<id>`, or `organization:<id>` when nothing narrower is at fault. */
  targetRef: string;
  reasonCode: string;
  now?: Date;
};

/**
 * Records a stuck item once for each target and reason, so an hourly cycle does not fill the audit log. An
 * organization is never finished with, as an invoice or a period is, so its rows can come back each day.
 */
export async function recordBillingStuckInTx(
  tx: Tx,
  context: TenantContext,
  stuck: BillingStuck,
): Promise<void> {
  if (context.actorType !== 'service') throw new AppError('NOT_FOUND');
  // Another transaction held the row, and the next attempt gets it. Nothing is stuck.
  if (RETRYABLE_CODES.has(stuck.reasonCode)) return;
  const now = stuck.now ?? new Date();
  const day = stuck.targetRef.startsWith('organization:')
    ? `:${now.toISOString().slice(0, 10)}`
    : '';
  await tx
    .insert(auditEvents)
    .values({
      organizationId: context.organizationId,
      actorType: 'service',
      action: stuck.action,
      targetRef: stuck.targetRef,
      decision: 'deny',
      safeReason: stuck.reasonCode,
      dedupeKey: `${stuck.action}:${stuck.targetRef}:${stuck.reasonCode}${day}`,
      occurredAt: now,
    })
    .onConflictDoNothing();
}

/** The same, in its own transaction, for an Activity whose own work has rolled back. */
export async function recordBillingStuck(
  database: AppDatabase,
  context: TenantContext,
  stuck: BillingStuck,
): Promise<void> {
  return withAccountTx(database, context, (tx) => recordBillingStuckInTx(tx, context, stuck));
}
