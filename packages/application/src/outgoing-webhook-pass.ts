// Outgoing webhooks (ADR-057), the platform worker's half. Each active subscription reads the company's own
// events after its place, writes one delivery per event it asked for, and moves its place on. Then due
// deliveries are sent, signed, by a sender the worker is given. With no sender configured, deliveries wait:
// sending to the outside is the operator's choice, like every other egress (ADR-038).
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
  nextAttemptAt,
  signDelivery,
  type WebhookEventType,
} from '@ensemus/domain/outgoing-webhooks';
import { and, asc, eq, gt, inArray, lte } from 'drizzle-orm';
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

let sender: WebhookSender | null = null;
/** Called once by the platform worker when its operator turned outgoing webhooks on. */
export function configureWebhookSender(value: WebhookSender | null) {
  sender = value;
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

export async function runOutgoingWebhooks(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
  send: WebhookSender | null = sender,
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const subscriptions = await withTenantTx(database, service, (tx) =>
    tx.select().from(webhookSubscriptions).where(eq(webhookSubscriptions.status, 'active')),
  );
  let done = 0;
  for (const subscription of subscriptions) {
    await withTenantTx(database, service, async (tx) => {
      const events = await tx
        .select()
        .from(domainEvents)
        .where(
          and(
            gt(domainEvents.occurredAt, subscription.eventsAfter),
            lte(domainEvents.occurredAt, now),
            inArray(domainEvents.eventType, subscription.eventTypes),
          ),
        )
        .orderBy(asc(domainEvents.occurredAt))
        .limit(EVENTS_PER_PASS);
      if (events.length === 0) return;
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
        .set({ eventsAfter: events.at(-1)!.occurredAt })
        .where(eq(webhookSubscriptions.id, subscription.id));
      done += events.length;
    });
  }
  if (!send) return done;
  const due = await withTenantTx(database, service, (tx) =>
    tx
      .select({
        delivery: outgoingWebhookDeliveries,
        url: webhookSubscriptions.url,
        secret: webhookSubscriptions.signingSecret,
        subscriptionStatus: webhookSubscriptions.status,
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
  for (const { delivery, url, secret } of due) {
    const outcome = await send({
      url,
      body: delivery.body,
      signature: signDelivery(secret, delivery.body, now),
      deliveryId: delivery.id,
    }).catch((): WebhookSendOutcome => ({ status: 'retry', code: 'SEND_FAILED' }));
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
    await withTenantTx(database, service, (tx) =>
      tx
        .update(webhookSubscriptions)
        .set({ status: 'paused', stopCode: 'KEEPS_FAILING', version: subscription.version + 1 })
        .where(and(eq(webhookSubscriptions.id, id), eq(webhookSubscriptions.status, 'active'))),
    );
  }
  return done;
}
