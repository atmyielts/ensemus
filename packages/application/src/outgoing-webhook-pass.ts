// Outgoing webhooks (ADR-057), the platform worker's half. Each active subscription reads the company's own
// events after its place, writes one delivery per event it asked for, and moves its place on. Then due
// deliveries are sent, signed, by the outlet the worker is given, which also opens each sealed signing secret.
// With no outlet configured, deliveries wait: sending to the outside is the operator's choice, like every other
// egress (ADR-038).
import {
  domainEvents,
  outgoingWebhookDeliveries,
  webhookSubscriptions,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import {
  deliveryBody,
  WEBHOOK_SIGNING_PURPOSE,
  nextAttemptAt,
  signDelivery,
  type WebhookEventType,
} from '@ensemus/domain/outgoing-webhooks';
import { and, asc, eq, gt, inArray, lte, or, sql } from 'drizzle-orm';
import { AppError } from './errors';

export type WebhookSendOutcome =
  | { status: 'sent'; httpStatus: number }
  | { status: 'retry'; code: string; httpStatus?: number }
  | { status: 'failed'; code: string; httpStatus?: number };

/** Sends one signed body. It must refuse any address that resolves somewhere private. */
export type WebhookSender = (request: {
  url: string;
  body: string;
  signature: string;
  deliveryId: string;
}) => Promise<WebhookSendOutcome>;

export type SealedSigningSecret = {
  keyId: string;
  wrappedKey: Buffer;
  iv: Buffer;
  ciphertext: Buffer;
  authTag: Buffer;
};

/** The platform worker's way out: how to open a signing secret, and how to send. */
export type WebhookOutlet = {
  send: WebhookSender;
  /** Throws when the secret was sealed to another key, or is not the one this subscription was given. */
  open: (
    sealed: SealedSigningSecret,
    binding: { organizationId: string; secretId: string; purpose: string },
  ) => Buffer;
};

let configured: WebhookOutlet | null = null;
/** Called once by the platform worker when its operator turned outgoing webhooks on. */
export function configureWebhookOutlet(value: WebhookOutlet | null) {
  configured = value;
}

const EVENTS_PER_PASS = 200;
const SENDS_PER_PASS = 50;
/** A subscription whose deliveries fail this many times in a row is paused, and says why. */
const FAILURES_BEFORE_PAUSE = 20;

const dataOf = (type: string, payload: unknown): Record<string, string> => {
  const p = (payload ?? {}) as Record<string, unknown>;
  if (type === 'work.transitioned' && typeof p.to === 'string' && typeof p.from === 'string')
    return { from: p.from, to: p.to };
  if (type === 'approval.resolved' && typeof p.outcome === 'string') return { outcome: p.outcome };
  return {};
};

type Subscription = typeof webhookSubscriptions.$inferSelect;

/** The delivery's signature, or null when this worker cannot open the subscription's secret. */
function signWith(outlet: WebhookOutlet, row: Subscription, body: string, now: Date) {
  const { signingKeyId, signingWrappedKey, signingIv, signingCiphertext, signingAuthTag } = row;
  if (!signingKeyId || !signingWrappedKey || !signingIv || !signingCiphertext || !signingAuthTag)
    return null;
  let secret: Buffer;
  try {
    secret = outlet.open(
      {
        keyId: signingKeyId,
        wrappedKey: signingWrappedKey,
        iv: signingIv,
        ciphertext: signingCiphertext,
        authTag: signingAuthTag,
      },
      { organizationId: row.organizationId, secretId: row.id, purpose: WEBHOOK_SIGNING_PURPOSE },
    );
  } catch {
    return null;
  }
  try {
    return signDelivery(secret, body, now);
  } finally {
    secret.fill(0);
  }
}

const pause = (
  database: AppDatabase,
  service: TenantContext,
  subscription: Subscription,
  stopCode: string,
) =>
  withTenantTx(database, service, (tx) =>
    tx
      .update(webhookSubscriptions)
      .set({ status: 'paused', stopCode, version: subscription.version + 1 })
      .where(
        and(
          eq(webhookSubscriptions.id, subscription.id),
          eq(webhookSubscriptions.status, 'active'),
        ),
      ),
  );

export async function runOutgoingWebhooks(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
  outlet: WebhookOutlet | null = configured,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const subscriptions = await withTenantTx(database, service, (tx) =>
    tx.select().from(webhookSubscriptions).where(eq(webhookSubscriptions.status, 'active')),
  );
  let done = 0;
  for (const subscription of subscriptions) {
    await withTenantTx(database, service, async (tx) => {
      // Everything one transaction wrote has one time, so a place is a time and an event's ID. It is compared
      // and kept in SQL: a Date drops the microseconds, and then the same page would come back for ever.
      const place = and(
        eq(webhookSubscriptions.organizationId, domainEvents.organizationId),
        eq(webhookSubscriptions.id, subscription.id),
      );
      const rows = await tx
        .select({ event: domainEvents, at: sql<string>`${domainEvents.occurredAt}::text` })
        .from(domainEvents)
        .innerJoin(webhookSubscriptions, place)
        .where(
          and(
            or(
              gt(domainEvents.occurredAt, webhookSubscriptions.eventsAfter),
              and(
                eq(domainEvents.occurredAt, webhookSubscriptions.eventsAfter),
                gt(domainEvents.id, webhookSubscriptions.eventsAfterId),
              ),
            ),
            lte(domainEvents.occurredAt, now),
            inArray(domainEvents.eventType, subscription.eventTypes),
          ),
        )
        .orderBy(asc(domainEvents.occurredAt), asc(domainEvents.id))
        .limit(EVENTS_PER_PASS);
      const last = rows.at(-1);
      if (!last) return;
      const events = rows.map((row) => row.event);
      await tx
        .insert(outgoingWebhookDeliveries)
        .values(
          events.map((event) => ({
            organizationId: service.organizationId,
            subscriptionId: subscription.id,
            eventId: event.id,
            eventType: event.eventType,
            body: deliveryBody({
              id: event.id,
              type: event.eventType as WebhookEventType,
              organizationId: service.organizationId,
              aggregateId: event.aggregateId,
              occurredAt: event.occurredAt,
              data: dataOf(event.eventType, event.payload),
            }),
          })),
        )
        .onConflictDoNothing();
      await tx
        .update(webhookSubscriptions)
        .set({ eventsAfter: sql`${last.at}::timestamptz`, eventsAfterId: last.event.id })
        .where(eq(webhookSubscriptions.id, subscription.id));
      done += events.length;
    });
  }
  if (!outlet) return done;
  const due = await withTenantTx(database, service, (tx) =>
    tx
      .select({
        delivery: outgoingWebhookDeliveries,
        subscription: webhookSubscriptions,
      })
      .from(outgoingWebhookDeliveries)
      .innerJoin(
        webhookSubscriptions,
        and(
          eq(webhookSubscriptions.organizationId, outgoingWebhookDeliveries.organizationId),
          eq(webhookSubscriptions.id, outgoingWebhookDeliveries.subscriptionId),
        ),
      )
      .where(
        and(
          eq(outgoingWebhookDeliveries.status, 'pending'),
          lte(outgoingWebhookDeliveries.nextAttemptAt, now),
          eq(webhookSubscriptions.status, 'active'),
        ),
      )
      .orderBy(asc(outgoingWebhookDeliveries.createdAt))
      .limit(SENDS_PER_PASS),
  );
  const failuresBySubscription = new Map<string, number>();
  const unreadable = new Set<string>();
  for (const { delivery, subscription } of due) {
    if (unreadable.has(subscription.id)) continue;
    const signature = signWith(outlet, subscription, delivery.body, now);
    if (signature === null) {
      // Not the delivery's fault, so it waits. Sending it unsigned, or trying each minute, would help nobody.
      unreadable.add(subscription.id);
      await pause(database, service, subscription, 'SECRET_UNREADABLE');
      continue;
    }
    const outcome = await outlet
      .send({
        url: subscription.url,
        body: delivery.body,
        signature,
        deliveryId: delivery.id,
      })
      .catch((): WebhookSendOutcome => ({ status: 'retry', code: 'SEND_FAILED' }));
    const attempts = delivery.attempts + 1;
    const retryAt = outcome.status === 'retry' ? nextAttemptAt(now, attempts) : null;
    const status = outcome.status === 'sent' ? 'sent' : retryAt ? 'pending' : 'failed';
    await withTenantTx(database, service, (tx) =>
      tx
        .update(outgoingWebhookDeliveries)
        .set({
          status,
          attempts,
          nextAttemptAt: retryAt ?? delivery.nextAttemptAt,
          lastStatus: outcome.httpStatus ?? null,
          lastCode: outcome.status === 'sent' ? null : outcome.code,
          settledAt: status === 'pending' ? null : now,
        })
        .where(
          and(
            eq(outgoingWebhookDeliveries.id, delivery.id),
            eq(outgoingWebhookDeliveries.status, 'pending'),
          ),
        ),
    );
    if (status === 'failed')
      failuresBySubscription.set(
        delivery.subscriptionId,
        (failuresBySubscription.get(delivery.subscriptionId) ?? 0) + 1,
      );
    done += 1;
  }
  for (const [id, failures] of failuresBySubscription) {
    if (failures < FAILURES_BEFORE_PAUSE) continue;
    const subscription = subscriptions.find((s) => s.id === id);
    if (!subscription) continue;
    await pause(database, service, subscription, 'KEEPS_FAILING');
  }
  return done;
}
