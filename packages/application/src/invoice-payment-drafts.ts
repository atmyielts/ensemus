// Payme and Click payment links for a company's own invoices, drafted inside work (ADR-069). The company's
// owner or admin enters its own Payme merchant ID and Click service and merchant IDs, which appear on any
// checkout page and are not secrets. A person who may change a piece of work drafts a link for an amount; it
// is built with the same checkout builders the platform's own billing uses, kept with the work, and sent to
// the client by a person. Nothing here calls Payme or Click, and nothing confirms a payment.
import {
  invoicePaymentDrafts,
  paymentLinkSettings,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { clickCheckoutUrl, paymeCheckoutUrl } from '@ensemus/saas/checkout';
import { randomUUID } from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId } from './ids';
import { loadChangeable, loadReadable } from './work';

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

/** So'm as typed ("1 250 000" or "1250000.50") to tiyin, exactly, with no rounding. */
export function somToTiyin(raw: string): bigint | null {
  const text = raw.replace(/[\s\u00a0]/g, '').replace(',', '.');
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return null;
  const tiyin = BigInt(match[1]!) * 100n + BigInt((match[2] ?? '').padEnd(2, '0') || '0');
  return tiyin >= 100n ? tiyin : null;
}

export const formatSom = (tiyin: bigint) =>
  `${(tiyin / 100n).toLocaleString('en').replace(/,/g, ' ')}${tiyin % 100n ? `.${String(tiyin % 100n).padStart(2, '0')}` : ''} so'm`;

export async function getPaymentLinkSettings(database: AppDatabase, context: TenantContext) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const [row] = await tx.select().from(paymentLinkSettings);
    return row ?? null;
  });
}

const settingsInput = z.strictObject({
  paymeMerchantId: z
    .string()
    .regex(/^[A-Za-z0-9]{1,64}$/)
    .optional(),
  clickServiceId: z
    .string()
    .regex(/^[0-9]{1,20}$/)
    .optional(),
  clickMerchantId: z
    .string()
    .regex(/^[0-9]{1,20}$/)
    .optional(),
  returnUrl: z.string().regex(/^https:\/\/[^\s;]{1,500}$/),
});

export async function setPaymentLinkSettings(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof settingsInput>,
) {
  assertPerson(context);
  if (!can(context.role, 'billing.manage')) throw new AppError('FORBIDDEN');
  const parsed = settingsInput.safeParse(raw);
  if (
    !parsed.success ||
    Boolean(parsed.data.clickServiceId) !== Boolean(parsed.data.clickMerchantId)
  )
    throw new AppError('INVALID_INPUT');
  const values = {
    paymeMerchantId: parsed.data.paymeMerchantId ?? null,
    clickServiceId: parsed.data.clickServiceId ?? null,
    clickMerchantId: parsed.data.clickMerchantId ?? null,
    returnUrl: parsed.data.returnUrl,
    updatedByMembershipId: context.membershipId,
    updatedAt: new Date(),
  };
  return withTenantTx(database, context, (tx) =>
    tx
      .insert(paymentLinkSettings)
      .values({ organizationId: context.organizationId, ...values })
      .onConflictDoUpdate({ target: paymentLinkSettings.organizationId, set: values }),
  );
}

/** Drafts a payment link on a piece of work, for an amount in so'm. Returns the link to send. */
export async function draftPaymentLink(
  database: AppDatabase,
  context: TenantContext,
  input: { workUnitId: string; provider: string; amountSom: string; description: string },
): Promise<{ id: string; link: string }> {
  assertPerson(context);
  const amount = somToTiyin(input.amountSom);
  const description = input.description.replace(/\p{Cc}/gu, ' ').trim();
  if (!amount || !description || description.length > 200) throw new AppError('INVALID_INPUT');
  if (input.provider !== 'payme' && input.provider !== 'click') throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const work = await loadChangeable(tx, context, canonicalId(input.workUnitId));
    const [settings] = await tx.select().from(paymentLinkSettings);
    const id = randomUUID();
    let link: string;
    if (input.provider === 'payme') {
      if (!settings?.paymeMerchantId) throw new AppError('INVALID_STATE');
      link = paymeCheckoutUrl({
        environment: 'live',
        merchantId: settings.paymeMerchantId,
        orderRef: id,
        amountTiyin: amount,
        returnUrl: settings.returnUrl,
        language: 'uz',
      });
    } else {
      if (!settings?.clickServiceId || !settings.clickMerchantId)
        throw new AppError('INVALID_STATE');
      link = clickCheckoutUrl({
        serviceId: settings.clickServiceId,
        merchantId: settings.clickMerchantId,
        orderRef: id,
        amountTiyin: amount,
        returnUrl: settings.returnUrl,
      });
    }
    await tx.insert(invoicePaymentDrafts).values({
      organizationId: context.organizationId,
      id,
      workUnitId: work.id,
      provider: input.provider,
      amountTiyin: amount,
      description,
      link,
      createdByMembershipId: context.membershipId,
    });
    return { id, link };
  });
}

export async function cancelPaymentLink(database: AppDatabase, context: TenantContext, id: string) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    const [draft] = await tx
      .select()
      .from(invoicePaymentDrafts)
      .where(
        and(eq(invoicePaymentDrafts.id, canonicalId(id)), eq(invoicePaymentDrafts.status, 'draft')),
      );
    if (!draft) throw new AppError('NOT_FOUND');
    await loadChangeable(tx, context, draft.workUnitId);
    await tx
      .update(invoicePaymentDrafts)
      .set({ status: 'cancelled', cancelledAt: new Date() })
      .where(eq(invoicePaymentDrafts.id, draft.id));
  });
}

/** Payment links the reader can see: on one piece of work, or their company's latest. */
export async function listPaymentLinks(
  database: AppDatabase,
  context: TenantContext,
  workUnitId?: string,
) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    if (workUnitId) await loadReadable(tx, context, canonicalId(workUnitId));
    return tx
      .select()
      .from(invoicePaymentDrafts)
      .where(workUnitId ? eq(invoicePaymentDrafts.workUnitId, canonicalId(workUnitId)) : undefined)
      .orderBy(desc(invoicePaymentDrafts.createdAt))
      .limit(50);
  });
}
