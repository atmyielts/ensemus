// 0934 (ADR-076), against real roles, RLS and triggers. FLAGGED FOR HUMAN SECURITY REVIEW, with the migration it
// tests. Written for CI's database run; it has not been run here. An operator says that an invoice was paid by
// another road, or ends one. Which role can do which half, that a reference settles one invoice, and that
// collections and standing follow as they do after a payment company's answer. Every amount is generated.
import { randomUUID } from 'node:crypto';
import { drizzle } from 'drizzle-orm/node-postgres';
import { and, eq, sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pgCode } from '@ensemus/application';
import { runCollections } from '@ensemus/application/saas/collections';
import { getInvoice } from '@ensemus/application/saas/invoices';
import {
  createInvoiceStatements,
  recordOutsidePayment,
  voidInvoiceAsOperator,
  type OutsidePayment,
} from '@ensemus/application/saas/operator-invoices';
import { listInvoicePayments } from '@ensemus/application/saas/payments';
import {
  auditEvents,
  collectionCases,
  domainEvents,
  openAppDatabase,
  organizations,
  payments,
  subscriptions,
} from '@ensemus/database';
import { withAccountTx } from '@ensemus/database/account';
import { paymentIdempotencyKey } from '@ensemus/saas/payment';
import { asRole, seedCollectionPolicy, seedTaxTreatment, TEST_OPERATOR } from '../helpers/saas';
import { urls } from '../helpers/stack';
import { paymentAgents, paymentFixture } from './saas-payment-fixture';

const refusal = async (work: Promise<unknown>) =>
  work.then(
    () => null,
    (error: unknown) => pgCode({ cause: error }) ?? pgCode(error),
  );

describe('an invoice an operator settles by hand', () => {
  const app = openAppDatabase(urls.app());
  const auth = new pg.Client({ connectionString: urls.auth() });
  // The operator role cannot log in until someone allows it, so this session becomes it.
  const operatorClient = new pg.Client({ connectionString: urls.superuser() });
  const statements = createInvoiceStatements(
    drizzle(operatorClient, { casing: 'snake_case' }) as never,
  );
  const clock = () => new Date(Date.now() + 1000);

  type Fixture = Awaited<ReturnType<typeof paymentFixture>>;
  const facts = (who: Fixture, change: Partial<OutsidePayment> = {}): OutsidePayment => ({
    organizationId: who.owner.organizationId,
    invoiceId: who.invoice.id,
    operatorRef: TEST_OPERATOR,
    reference: `TRANSFER ${randomUUID()}`,
    amountMicros: who.invoice.totalMicros,
    currency: who.invoice.currency,
    receivedOn: new Date().toISOString().slice(0, 10),
    ...change,
  });
  const record = (input: OutsidePayment) =>
    recordOutsidePayment(app.db, statements, input, paymentAgents);
  const statusOf = async (who: Fixture) =>
    (await getInvoice(app.db, who.owner, who.invoice.id)).status;
  /** Late, with rules that make the workspace read-only at once. */
  const late = async () => {
    const who = await paymentFixture(app.db, auth);
    const policy = await seedCollectionPolicy([{ afterDays: 0, action: 'read_only' }]);
    await withAccountTx(app.db, who.service, (tx) =>
      tx
        .update(subscriptions)
        .set({ collectionPolicyId: policy })
        .where(eq(subscriptions.id, who.subscription.subscriptionId)),
    );
    await runCollections(app.db, who.service, { agents: paymentAgents }, clock());
    expect(await standing(who)).toEqual({ lifecycle: 'read_only', cases: ['open'] });
    return who;
  };
  const standing = (who: Fixture) =>
    withAccountTx(app.db, who.service, async (tx) => ({
      lifecycle: (await tx.select().from(organizations))[0]!.lifecycle,
      cases: (await tx.select().from(collectionCases)).map((row) => row.status),
    }));

  beforeAll(async () => {
    await Promise.all([auth.connect(), operatorClient.connect()]);
    await operatorClient.query('set session authorization ensemus_operator');
    await seedTaxTreatment();
  });
  afterAll(async () => {
    await Promise.all([auth.end(), operatorClient.end()]);
    await app.close();
  });

  it('marks it paid, ends its collection and opens the workspace, and keeps who said so', async () => {
    const who = await late();
    const input = facts(who);
    const { paymentId, outcome } = await record(input);
    expect(outcome).toBe('recorded');
    expect(await statusOf(who)).toBe('paid');
    expect(await standing(who)).toEqual({ lifecycle: 'active', cases: ['resolved'] });
    expect(await listInvoicePayments(app.db, who.owner, { invoiceId: who.invoice.id })).toEqual([
      expect.objectContaining({
        id: paymentId,
        status: 'succeeded',
        statusReason: 'RECEIVED_OUTSIDE',
      }),
    ]);
    const { payment, audit, events } = await withAccountTx(app.db, who.service, async (tx) => ({
      payment: (await tx.select().from(payments).where(eq(payments.id, paymentId)))[0]!,
      audit: await tx
        .select()
        .from(auditEvents)
        .where(
          and(
            eq(auditEvents.action, 'payment.recorded_outside'),
            eq(auditEvents.targetRef, `payment:${paymentId}`),
          ),
        ),
      events: (await tx.select({ type: domainEvents.eventType }).from(domainEvents)).map(
        (row) => row.type,
      ),
    }));
    expect(payment.processorPaymentRef).toBe(input.reference);
    expect(payment.settledAt?.toISOString().slice(0, 10)).toBe(input.receivedOn);
    expect(audit).toHaveLength(1);
    expect(events).toEqual(expect.arrayContaining(['invoice.paid', 'payment.succeeded']));
    // Nothing asks a payment company for this money.
    expect(events).not.toContain('payment.requested');
    const { rows } = await operatorClient.query(
      `select operator_ref, target_ref from billing.operator_actions
        where action = 'payment.outside_recorded' and target_ref like $1`,
      [`%:payment:${paymentId}`],
    );
    expect(rows).toEqual([
      { operator_ref: TEST_OPERATOR, target_ref: expect.not.stringContaining(input.reference) },
    ]);
  });

  it('takes the same facts again without a second payment, and one reference for one invoice only', async () => {
    const who = await paymentFixture(app.db, auth);
    const other = await paymentFixture(app.db, auth);
    const input = facts(who);
    const first = await record(input);
    expect(await record(input)).toEqual({ paymentId: first.paymentId, outcome: 'unchanged' });
    // Another customer's invoice, and the same reference typed another way.
    const twice = input.reference.toLowerCase().replace(' ', '  ');
    await expect(record(facts(other, { reference: twice }))).rejects.toMatchObject({
      code: 'PAYMENT_REFERENCE_USED',
    });
    expect(await statusOf(other)).toBe('open');
    // A second transfer for an invoice that is paid is not recorded as its payment.
    await expect(record(facts(who))).rejects.toMatchObject({ code: 'INVOICE_NOT_PAYABLE' });
  });

  it('refuses another amount, another currency and an invoice of another company', async () => {
    const who = await paymentFixture(app.db, auth);
    const other = await paymentFixture(app.db, auth);
    for (const change of [
      { amountMicros: who.invoice.totalMicros - 1n },
      { amountMicros: who.invoice.totalMicros + 1n },
      { currency: who.invoice.currency === 'XXX' ? 'XTS' : 'XXX' },
    ])
      await expect(record(facts(who, change))).rejects.toMatchObject({
        code: 'PAYMENT_DOES_NOT_MATCH',
      });
    await expect(
      record(facts(who, { organizationId: other.owner.organizationId })),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(await statusOf(who)).toBe('open');
    expect(await listInvoicePayments(app.db, who.owner, { invoiceId: who.invoice.id })).toEqual([]);
  });

  it('waits for a payment that is under way, whether it records or voids', async () => {
    const who = await paymentFixture(app.db, auth);
    const id = randomUUID();
    await withAccountTx(app.db, who.service, (tx) =>
      tx.insert(payments).values({
        organizationId: who.owner.organizationId,
        id,
        invoiceId: who.invoice.id,
        amountMicros: who.invoice.totalMicros,
        currency: who.invoice.currency,
        idempotencyKey: paymentIdempotencyKey(who.owner.organizationId, id),
        processor: 'test_scripted',
        requestedByRef: 'test',
      }),
    );
    await expect(record(facts(who))).rejects.toMatchObject({ code: 'PAYMENT_UNDER_WAY' });
    await expect(
      voidInvoiceAsOperator(
        app.db,
        statements,
        {
          organizationId: who.owner.organizationId,
          invoiceId: who.invoice.id,
          operatorRef: TEST_OPERATOR,
          reasonCode: 'TEST_VOID',
        },
        paymentAgents,
      ),
    ).rejects.toMatchObject({ code: 'PAYMENT_UNDER_WAY' });
  });

  it('the application alone can never mark an outside payment succeeded', async () => {
    const who = await paymentFixture(app.db, auth);
    const silent = { statePayment: async () => undefined, stateVoid: async () => undefined };
    expect(await refusal(recordOutsidePayment(app.db, silent, facts(who), paymentAgents))).toBe(
      'EN803',
    );
    // A statement of other facts is no statement of these.
    const input = facts(who);
    const misstated = {
      ...silent,
      statePayment: () => statements.statePayment({ ...input, receivedOn: '2026-01-01' }),
    };
    expect(await refusal(recordOutsidePayment(app.db, misstated, input, paymentAgents))).toBe(
      'EN803',
    );
    expect(await statusOf(who)).toBe('open');
    for (const statement of [
      sql`select billing.state_outside_payment(${who.owner.organizationId}::uuid, ${who.invoice.id}::uuid,
        'x', 1, 'XTS', current_date, 'x')`,
      sql`insert into billing.operator_actions (action, target_ref, operator_ref) values ('a.b', 'x', 'x')`,
      sql`select * from billing.operator_actions`,
    ])
      expect(await refusal(withAccountTx(app.db, who.service, (tx) => tx.execute(statement)))).toBe(
        '42501',
      );
    // And the operator role writes neither payments nor invoices.
    for (const statement of [
      `update billing.invoices set status = 'paid' where id = '${who.invoice.id}'`,
      `update billing.payments set status = 'succeeded'`,
    ])
      expect(await refusal(asRole('ensemus_operator', (client) => client.query(statement)))).toBe(
        '42501',
      );
  });

  it('voids with a reason, writes the case off and opens the workspace', async () => {
    const who = await late();
    const input = {
      organizationId: who.owner.organizationId,
      invoiceId: who.invoice.id,
      operatorRef: TEST_OPERATOR,
      reasonCode: 'ISSUED_IN_ERROR',
    };
    expect(await voidInvoiceAsOperator(app.db, statements, input, paymentAgents)).toBe('voided');
    expect(await statusOf(who)).toBe('void');
    expect(await standing(who)).toEqual({ lifecycle: 'active', cases: ['written_off'] });
    const audit = await withAccountTx(app.db, who.service, (tx) =>
      tx.select().from(auditEvents).where(eq(auditEvents.action, 'invoice.voided')),
    );
    expect(audit).toEqual([
      expect.objectContaining({
        targetRef: `invoice:${who.invoice.id}`,
        safeReason: 'ISSUED_IN_ERROR',
      }),
    ]);
    expect(await voidInvoiceAsOperator(app.db, statements, input, paymentAgents)).toBe('unchanged');
    // It stays as it was issued, and nobody pays it.
    await expect(record(facts(who))).rejects.toMatchObject({ code: 'INVOICE_NOT_PAYABLE' });
    const paid = await paymentFixture(app.db, auth);
    await record(facts(paid));
    await expect(
      voidInvoiceAsOperator(
        app.db,
        statements,
        { ...input, organizationId: paid.owner.organizationId, invoiceId: paid.invoice.id },
        paymentAgents,
      ),
    ).rejects.toMatchObject({ code: 'INVOICE_NOT_PAYABLE' });
    await expect(
      voidInvoiceAsOperator(
        app.db,
        statements,
        { ...input, organizationId: paid.owner.organizationId },
        paymentAgents,
      ),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});
