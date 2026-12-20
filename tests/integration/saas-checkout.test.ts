// Hosted checkout under the actual roles (ADR-032 D4a, migration 0580). Generated values only; no provider
// is contacted. What matters here is what PostgreSQL refuses, whatever the application layer decided.
import { randomBytes, randomUUID } from 'node:crypto';
import {
  closeCheckout,
  getCheckoutStatus,
  recordCheckoutOpened,
  startCheckout,
  type CheckoutSettings,
} from '@ensemus/application/saas/checkout';
import { startSubscription } from '@ensemus/application/saas/subscriptions';
import {
  draftDuePeriodInvoices,
  issueInvoice,
  listInvoices,
} from '@ensemus/application/saas/invoices';
import { checkoutSessions, openAppDatabase, payments, withTenantTx } from '@ensemus/database';
import { bindCheckoutBillingOrganization, openSecretsDatabase } from '@ensemus/database/secrets';
import { createServiceContext } from '@ensemus/database/service';
import { eq, sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seedBillingAccount, seedPlan, seedTaxTreatment } from '../helpers/saas';
import { urls } from '../helpers/stack';
import { paymentAgents, paymentTenant } from './saas-payment-fixture';

const settings: CheckoutSettings = {
  providers: ['paddle'],
  payme: null,
  click: null,
  paddle: { environment: 'sandbox' },
  publicUrl: 'https://ensemus.example.invalid',
};

describe('hosted checkout is moved only by an attested provider word', () => {
  const database = openAppDatabase(urls.app()),
    auth = new pg.Client({ connectionString: urls.auth() });
  beforeAll(async () => {
    await auth.connect();
    await seedTaxTreatment();
  });
  afterAll(async () => {
    await auth.end();
    await database.close();
  });

  async function openInvoice() {
    const owner = await paymentTenant(database.db, auth);
    const service = createServiceContext(owner.organizationId);
    await seedBillingAccount(database.db, owner, {});
    const plan = await seedPlan({ mode: 'byom', currency: 'USD' });
    await startSubscription(database.db, service, {
      planVersionId: plan.planVersionId,
      startsAt: new Date(Date.now() - 40 * 86400000),
    });
    const drafted = await draftDuePeriodInvoices(
      database.db,
      service,
      {
        usage: {
          listSince: async () => ({ entries: [], nextCursor: null }),
          sumForPeriod: async () => [],
        },
        agents: paymentAgents,
      },
      new Date(),
    );
    expect(drafted.refusedCode).toBeNull();
    const invoice = (await listInvoices(database.db, owner, {})).items[0]!;
    await issueInvoice(database.db, service, {
      invoiceId: invoice.id,
      tax: { taxMicros: 0n, providerRef: null },
    });
    return { owner, service, invoiceId: invoice.id };
  }

  it('opens one checkout per invoice, with its payment committed as sending', async () => {
    const { owner, invoiceId } = await openInvoice();
    const first = await startCheckout(
      database.db,
      owner,
      { invoiceId, provider: 'paddle', language: 'en' },
      settings,
    );
    const again = await startCheckout(
      database.db,
      owner,
      { invoiceId, provider: 'paddle', language: 'en' },
      settings,
    );
    expect(first.created).toBe(true);
    expect(again).toEqual({ sessionId: first.sessionId, created: false });
    const status = await getCheckoutStatus(database.db, owner, {
      invoiceId,
      sessionId: first.sessionId,
    });
    expect(status).toMatchObject({ state: 'opening', display: 'preparing', checkoutUrl: null });
  });

  it('refuses to mark a checkout or its payment paid without the provider, and to fail it while open', async () => {
    const { owner, service, invoiceId } = await openInvoice();
    const { sessionId } = await startCheckout(
      database.db,
      owner,
      { invoiceId, provider: 'paddle', language: 'en' },
      settings,
    );
    const transactionId = `txn_${randomUUID().replaceAll('-', '')}`;
    await recordCheckoutOpened(database.db, service, {
      sessionId,
      transactionId,
      checkoutUrl: `https://pay.example.invalid/checkout?_ptxn=${transactionId}`,
      customerRef: `ctm_${randomUUID().replaceAll('-', '')}`,
    });
    const [row] = await withTenantTx(database.db, service, (tx) =>
      tx.select().from(checkoutSessions).where(eq(checkoutSessions.id, sessionId)),
    );
    // The web tier and the worker share this role; neither can say what the money did by itself.
    await expect(
      withTenantTx(database.db, service, (tx) =>
        tx
          .update(checkoutSessions)
          .set({ state: 'paid', version: row!.version + 1 })
          .where(eq(checkoutSessions.id, sessionId)),
      ),
    ).rejects.toMatchObject({ cause: { code: 'EN860' } });
    await expect(
      withTenantTx(database.db, service, (tx) =>
        tx.update(payments).set({ status: 'succeeded' }).where(eq(payments.id, row!.paymentId)),
      ),
    ).rejects.toMatchObject({ cause: { code: 'EN803' } });
    await expect(
      withTenantTx(database.db, service, (tx) =>
        tx.update(payments).set({ status: 'failed' }).where(eq(payments.id, row!.paymentId)),
      ),
    ).rejects.toMatchObject({ cause: { code: 'EN862' } });
    await expect(
      withTenantTx(database.db, service, (tx) =>
        tx.execute(sql`select billing.apply_checkout_change(${'a'.repeat(64)}, ${sessionId}::uuid,
          'paddle.paid', 'paid', 'txn_0test', null, ${Date.now().toString()}::bigint, null, 0)`),
      ),
    ).rejects.toMatchObject({ cause: { code: 'EN861' } });
    // An open Paddle checkout is Paddle's to end: the customer cannot close it here.
    await expect(closeCheckout(database.db, owner, { invoiceId, sessionId })).rejects.toMatchObject(
      { code: 'INVOICE_NOT_PAYABLE' },
    );
  });

  it('takes a callback’s word only from the billing organization (RC2 finding 7)', async () => {
    const { owner, service, invoiceId } = await openInvoice();
    const { sessionId } = await startCheckout(
      database.db,
      owner,
      { invoiceId, provider: 'paddle', language: 'en' },
      settings,
    );
    const transactionId = `txn_${randomUUID().replaceAll('-', '')}`;
    await recordCheckoutOpened(database.db, service, {
      sessionId,
      transactionId,
      checkoutUrl: `https://pay.example.invalid/checkout?_ptxn=${transactionId}`,
      customerRef: `ctm_${randomUUID().replaceAll('-', '')}`,
    });
    const operator = await paymentTenant(database.db, auth);
    const stranger = await paymentTenant(database.db, auth);
    const su = new pg.Client({ connectionString: urls.superuser() });
    const secrets = openSecretsDatabase(urls.secrets());
    await su.connect();
    const before = (
      await su.query<{ id: string }>(
        'select billing_organization_id as id from billing.checkout_billing_organization',
      )
    ).rows[0]?.id;
    /** A witness as the connector worker's would be, had a company signed its own callback. */
    const attested = async (organizationId: string) => {
      const token = randomBytes(32).toString('hex');
      await su.query(
        `insert into billing.checkout_attestations (organization_id, token_sha256, source, delivery_id, processor,
           action, route_sha256, txn_ref, amount_minor, currency, restore_generation, expires_at)
         select $1, encode(sha256(convert_to($2,'UTF8')),'hex'), 'callback', gen_random_uuid(), 'paddle',
           'paddle.paid', s.txn_route_sha256, s.provider_txn_ref, s.amount_minor, s.currency,
           app.current_auth_restore_generation(), clock_timestamp() + interval '50 seconds'
           from billing.checkout_sessions s where s.id = $3`,
        [organizationId, token, sessionId],
      );
      return token;
    };
    const apply = (token: string) =>
      withTenantTx(database.db, service, async (tx) => {
        const { rows } = await tx.execute<{ state: string }>(sql`
          select billing.apply_checkout_change(${token}, ${sessionId}::uuid, 'paddle.paid', 'paid',
            ${transactionId}, null, ${Date.now().toString()}::bigint, null, 0) as state`);
        return rows[0]?.state;
      });
    try {
      await bindCheckoutBillingOrganization(secrets.db, operator.organizationId);
      await expect(apply(await attested(stranger.organizationId))).rejects.toMatchObject({
        cause: { code: 'EN861' },
      });
      // Not even the paying company's own word counts.
      await expect(apply(await attested(owner.organizationId))).rejects.toMatchObject({
        cause: { code: 'EN861' },
      });
      expect(await apply(await attested(operator.organizationId))).toBe('paid');
      // The web tier and the workers' ordinary login can neither read nor choose it.
      for (const statement of [
        sql`select * from billing.checkout_billing_organization`,
        sql`select billing.bind_checkout_billing_organization(${stranger.organizationId}::uuid)`,
        sql`select billing.is_billing_organization(${stranger.organizationId}::uuid)`,
      ])
        await expect(
          withTenantTx(database.db, service, (tx) => tx.execute(statement)),
        ).rejects.toMatchObject({ cause: { code: '42501' } });
    } finally {
      if (before) await bindCheckoutBillingOrganization(secrets.db, before);
      else await su.query('delete from billing.checkout_billing_organization');
      await secrets.close();
      await su.end();
    }
  });

  it('closes a checkout no provider transaction exists for, and ends its payment unpaid', async () => {
    const { owner, invoiceId } = await openInvoice();
    const { sessionId } = await startCheckout(
      database.db,
      owner,
      { invoiceId, provider: 'paddle', language: 'en' },
      settings,
    );
    await closeCheckout(database.db, owner, { invoiceId, sessionId });
    const status = await getCheckoutStatus(database.db, owner, { invoiceId, sessionId });
    expect(status.display).toBe('not_paid');
    const next = await startCheckout(
      database.db,
      owner,
      { invoiceId, provider: 'paddle', language: 'en' },
      settings,
    );
    expect(next.sessionId).not.toBe(sessionId);
  });

  it('reaches a checkout from another tenant only by the hash of its exact order', async () => {
    const { owner, invoiceId } = await openInvoice();
    const { sessionId } = await startCheckout(
      database.db,
      owner,
      { invoiceId, provider: 'paddle', language: 'en' },
      settings,
    );
    const stranger = createServiceContext(randomUUID());
    const seen = await database.db.transaction(
      { 'app.organization_id': stranger.organizationId, 'app.actor_type': 'service' },
      async (tx) => {
        const none = await tx.select().from(checkoutSessions);
        await tx.execute(
          sql`select set_config('app.checkout_route_sha256', billing.checkout_route('order', 'paddle', ${sessionId}), true)`,
        );
        const one = await tx.select().from(checkoutSessions);
        return { none: none.length, one: one.map((r) => r.id) };
      },
    );
    expect(seen).toEqual({ none: 0, one: [sessionId] });
  });
});
