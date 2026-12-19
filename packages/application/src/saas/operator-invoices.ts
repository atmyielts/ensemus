// What an operator settles by hand (ADR-076): a payment that came by another road, such as a bank transfer,
// and an invoice that should not be paid at all. It moves no money. It records what a person says happened.
//
// Recording a payment takes two connections, because the database asks for proof before a payment succeeds
// (migration 0934). The operator's role states the facts. The application's role marks the payment succeeded,
// and only with exactly those facts. Neither can do the other's half, so no page and no worker can.
import { randomUUID } from 'node:crypto';
import {
  collectionCases,
  invoices,
  operatorActions,
  organizations,
  payments,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { withAccountTx } from '@ensemus/database/account';
import type { EnsemusDrizzle } from '@ensemus/database/operator';
import { createServiceContext } from '@ensemus/database/service';
import { invoiceTargetRef, paymentTargetRef } from '@ensemus/saas/events';
import { paymentIdempotencyKey } from '@ensemus/saas/payment';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError, pgCode } from '../errors';
import { idSchema } from '../ids';
import { auditAction } from '../work';
import { voidInvoiceInTx } from './invoices';
import { recoverCollectedStandingInTx, settle } from './payments';
import type { AgentHaltPort } from './ports';

/** Not a payment company. Migration 0934 asks an operator's statement of every payment with this name. */
export const OUTSIDE_PROCESSOR = 'outside';
const OPERATOR_REQUEST = 'operator:outside-payment';
const UNIQUE_VIOLATION = '23505';
/** Somewhere it is already tomorrow. */
const FURTHEST_AHEAD_MS = 14 * 60 * 60 * 1000;
const I64_MAX = 9_223_372_036_854_775_807n;

const line = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine((value) => !/\p{Cc}/u.test(value));
const named = { organizationId: idSchema, invoiceId: idSchema, operatorRef: line };

/** The operator's command reads its file with these, and the services check again. */
export const invoiceCommandSchemas = {
  recordPayment: z.strictObject({
    ...named,
    /** What the bank calls this one transfer. */
    reference: line,
    amountMicros: z.bigint().min(1n).max(I64_MAX),
    currency: z.string().regex(/^[A-Z]{3}$/),
    receivedOn: z.iso.date(),
  }),
  voidInvoice: z.strictObject({
    ...named,
    reasonCode: z.string().regex(/^[A-Z][A-Z0-9_]{0,63}$/),
  }),
};
export type OutsidePayment = z.infer<typeof invoiceCommandSchemas.recordPayment>;
export type OperatorVoid = z.infer<typeof invoiceCommandSchemas.voidInvoice>;

/** The operator's half, on the operator role's own connection. */
export interface InvoiceStatementPort {
  statePayment(input: OutsidePayment): Promise<void>;
  stateVoid(input: OperatorVoid): Promise<void>;
}

export function createInvoiceStatements(
  operator: Pick<EnsemusDrizzle, 'execute' | 'insert'>,
): InvoiceStatementPort {
  return {
    async statePayment(input) {
      await operator.execute(sql`select billing.state_outside_payment(${input.organizationId}::uuid,
        ${input.invoiceId}::uuid, ${input.reference}, ${input.amountMicros}::bigint, ${input.currency},
        ${input.receivedOn}::date, ${input.operatorRef})`);
    },
    async stateVoid(input) {
      await operator.insert(operatorActions).values({
        action: 'invoice.void_requested',
        targetRef: invoiceTargetRef(input.invoiceId),
        operatorRef: input.operatorRef,
        reasonCode: input.reasonCode,
      });
    },
  };
}

/** The database compares references this way too, so a second typing of one is the same one. */
const sameReference = (one: string, other: string) => {
  const plain = (value: string) => value.replace(/\s+/g, '').toUpperCase();
  return plain(one) === plain(other);
};

async function billedInvoice(tx: Tx, context: TenantContext, invoiceId: string) {
  const [org] = await tx
    .select()
    .from(organizations)
    .where(eq(organizations.id, context.organizationId))
    .for('no key update');
  if (!org || org.lifecycle === 'deleted') throw new AppError('NOT_FOUND');
  if (org.commercialMode === 'sovereign') throw new AppError('BILLING_NOT_ENABLED');
  const [invoice] = await tx
    .select()
    .from(invoices)
    .where(and(eq(invoices.organizationId, context.organizationId), eq(invoices.id, invoiceId)))
    .for('update');
  if (!invoice) throw new AppError('NOT_FOUND');
  return invoice;
}

/**
 * Operators only, from the command line. The whole amount of one open invoice, in its own currency: there
 * are no part payments. From there it is settled as a payment company's answer settles one. The same facts
 * given again change nothing, and one reference never settles a second invoice, of any customer.
 */
export async function recordOutsidePayment(
  database: AppDatabase,
  statements: InvoiceStatementPort,
  input: OutsidePayment,
  agents: AgentHaltPort,
  now = new Date(),
): Promise<{ paymentId: string; outcome: 'recorded' | 'unchanged' }> {
  const parsed = invoiceCommandSchemas.recordPayment.safeParse(input);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const facts = parsed.data;
  const latest = new Date(now.getTime() + FURTHEST_AHEAD_MS).toISOString().slice(0, 10);
  if (facts.receivedOn > latest) throw new AppError('INVALID_INPUT');
  await statements.statePayment(facts);
  const context = createServiceContext(facts.organizationId);
  try {
    return await withAccountTx(database, context, async (tx) => {
      const invoice = await billedInvoice(tx, context, facts.invoiceId);
      const [live] = await tx
        .select()
        .from(payments)
        .where(
          and(
            eq(payments.organizationId, context.organizationId),
            eq(payments.invoiceId, invoice.id),
            inArray(payments.status, ['ready', 'sending', 'reconciling', 'unknown', 'succeeded']),
          ),
        )
        .for('update');
      if (
        live?.status === 'succeeded' &&
        live.processor === OUTSIDE_PROCESSOR &&
        sameReference(live.processorPaymentRef ?? '', facts.reference) &&
        live.amountMicros === facts.amountMicros &&
        live.currency === facts.currency &&
        live.settledAt?.toISOString().slice(0, 10) === facts.receivedOn
      )
        return { paymentId: live.id, outcome: 'unchanged' as const };
      if (invoice.status !== 'open' || invoice.totalMicros <= 0n)
        throw new AppError('INVOICE_NOT_PAYABLE');
      if (live) throw new AppError('PAYMENT_UNDER_WAY');
      if (invoice.totalMicros !== facts.amountMicros || invoice.currency !== facts.currency)
        throw new AppError('PAYMENT_DOES_NOT_MATCH');
      const paymentId = randomUUID();
      // It says nothing to the workflow that charges, so nobody is ever asked to take this money.
      await tx.insert(payments).values({
        organizationId: context.organizationId,
        id: paymentId,
        invoiceId: invoice.id,
        amountMicros: facts.amountMicros,
        currency: facts.currency,
        idempotencyKey: paymentIdempotencyKey(context.organizationId, paymentId),
        processor: OUTSIDE_PROCESSOR,
        requestedByRef: OPERATOR_REQUEST,
      });
      const [payment] = await tx
        .update(payments)
        .set({ status: 'sending', version: 2, updatedAt: new Date() })
        .where(eq(payments.id, paymentId))
        .returning();
      await settle(
        tx,
        context,
        payment!,
        invoice,
        'RECEIVED_OUTSIDE',
        facts.reference,
        agents,
        new Date(`${facts.receivedOn}T00:00:00Z`),
      );
      await auditAction(
        tx,
        context,
        'payment.recorded_outside',
        paymentTargetRef(paymentId),
        'RECEIVED_OUTSIDE',
      );
      return { paymentId, outcome: 'recorded' as const };
    });
  } catch (error) {
    // The invoice is locked and has no live payment, so only the reference can have been there before.
    if (pgCode(error) === UNIQUE_VIOLATION) throw new AppError('PAYMENT_REFERENCE_USED');
    throw error;
  }
}

/**
 * Operators only, from the command line. An unpaid invoice with no payment under way is kept and marked void.
 * Its collection case ends, and a restriction that came only from late invoices is lifted once none is left.
 */
export async function voidInvoiceAsOperator(
  database: AppDatabase,
  statements: InvoiceStatementPort,
  input: OperatorVoid,
  agents: AgentHaltPort,
): Promise<'voided' | 'unchanged'> {
  const parsed = invoiceCommandSchemas.voidInvoice.safeParse(input);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const { organizationId, invoiceId, reasonCode } = parsed.data;
  await statements.stateVoid(parsed.data);
  const context = createServiceContext(organizationId);
  return withAccountTx(database, context, async (tx) => {
    const outcome = await voidInvoiceInTx(tx, context, { id: invoiceId, reasonCode });
    if (outcome === 'unchanged' || !(await recoverCollectedStandingInTx(tx, context, agents)))
      return outcome;
    await tx
      .update(collectionCases)
      .set({
        status: 'written_off',
        resolvedAt: new Date(),
        nextStepAt: null,
        version: sql`${collectionCases.version} + 1`,
      })
      .where(and(eq(collectionCases.invoiceId, invoiceId), eq(collectionCases.status, 'open')));
    return outcome;
  });
}
