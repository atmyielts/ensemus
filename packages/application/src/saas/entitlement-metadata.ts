// A private SQL projection supplies licensing/standing facts without granting financial bodies.
import type { TenantContext, Tx } from '@ensemus/database';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError, pgCode } from '../errors';
import { idSchema } from '../ids';

const metadata = z
  .strictObject({
    planVersionId: idSchema.nullable(),
    subscriptionStatus: z.enum(['active', 'past_due', 'canceled']).nullable(),
    balanceMicrocredits: z
      .union([z.bigint(), z.string().regex(/^-?[0-9]{1,19}$/)])
      .transform(BigInt),
    standingReasonCode: z
      .string()
      .regex(/^[A-Z][A-Z0-9_]{0,63}$/)
      .nullable(),
    standingChangedAt: z.coerce.date().nullable(),
  })
  .refine((value) => (value.planVersionId === null) === (value.subscriptionStatus === null));

export async function loadEntitlementMetadataInTx(tx: Tx, context: TenantContext) {
  const result = await tx
    .execute(
      sql`select "planVersionId","subscriptionStatus","balanceMicrocredits","standingReasonCode","standingChangedAt" from billing.current_entitlement_metadata() where app.current_organization_id()=${context.organizationId}::uuid`,
    )
    .catch((error: unknown) => {
      // This fixed SQL refusal is stale/disabled person authority, not an empty subscription or outage.
      const reason = (error as { cause?: { message?: unknown } })?.cause?.message;
      if (pgCode(error) === '42501' && reason === 'ENTITLEMENT_METADATA_PERSON')
        throw new AppError('NOT_FOUND');
      throw error;
    });
  const parsed = metadata.safeParse(result.rows[0]);
  if (result.rows.length !== 1 || !parsed.success) throw new AppError('NOT_FOUND');
  return parsed.data;
}

/** How long a hold on prepaid credit lasts: past any one model call, and well before the next day. */
export const PREPAID_HOLD_SECONDS = 900;

/**
 * Takes a hold on prepaid credit for one hosted model call, or says no (ADR-051). The SQL function
 * checks the caller, the person and the tenant again, and counts every open hold under one lock per
 * organization, so two calls can never spend the same credit. `false` means there is not enough.
 */
export async function admitPrepaidCallInTx(
  tx: Tx,
  context: TenantContext,
  holdMicrocredits: bigint,
): Promise<boolean> {
  if (!context.organizationId) throw new AppError('NOT_FOUND');
  if (holdMicrocredits <= 0n || holdMicrocredits > 1_000_000_000_000n)
    throw new AppError('INVALID_INPUT');
  const result = await tx.execute(
    sql`select billing.admit_prepaid_call(${holdMicrocredits.toString()}::bigint, ${PREPAID_HOLD_SECONDS}::integer) as admitted where app.current_organization_id()=${context.organizationId}::uuid`,
  );
  return result.rows.length === 1 && (result.rows[0] as { admitted?: unknown }).admitted === true;
}
