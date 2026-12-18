// Personal digests (ADR-063). A person chooses a daily or weekly digest at an hour in their own time zone,
// by email or to one of their own linked Telegram chats. The platform worker counts, as them, what waits,
// what is overdue, what is due soon and what is unread, and sends only those counts: by email through the
// ordinary notification and mail path, or to Telegram through the alert sender's outbox (ADR-052).
import {
  alertChannels,
  approvals,
  digestSubscriptions,
  notifications,
  telegramOutbox,
  TenantAccessDenied,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { createDelegatedContext } from '@ensemus/database/service';
import {
  DIGEST_CHANNELS,
  DIGEST_FREQUENCIES,
  digestText,
  isTimeZone,
  nextDigestAt,
  type DigestCounts,
} from '@ensemus/domain/digests';
import { TERMINAL_STATES } from '@ensemus/domain/work-unit';
import { and, asc, eq, gt, isNull, lte, notInArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { idSchema } from './ids';
import { notify, visibleTo } from './work';

export const NOTIFY_DIGEST_READY = 'digest.ready';

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

export async function listMyDigests(database: AppDatabase, context: TenantContext) {
  assertPerson(context);
  return withTenantTx(database, context, (tx) =>
    tx
      .select()
      .from(digestSubscriptions)
      .where(eq(digestSubscriptions.membershipId, context.membershipId)),
  );
}

const digestInput = z.strictObject({
  channel: z.enum(DIGEST_CHANNELS),
  alertChannelId: idSchema.optional(),
  frequency: z.enum(DIGEST_FREQUENCIES),
  hour: z.coerce.number().int().min(0).max(23),
  weekday: z.coerce.number().int().min(1).max(7).optional(),
  timeZone: z.string().refine(isTimeZone),
});

/** Saves the reader's digest for one channel, replacing what was there. */
export async function saveMyDigest(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof digestInput>,
): Promise<void> {
  assertPerson(context);
  const parsed = digestInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const input = parsed.data;
  if ((input.channel === 'telegram') !== Boolean(input.alertChannelId))
    throw new AppError('INVALID_INPUT');
  const weekday = input.frequency === 'weekly' ? (input.weekday ?? 1) : null;
  const next = nextDigestAt(new Date(), {
    frequency: input.frequency,
    hour: input.hour,
    weekday,
    timeZone: input.timeZone,
  });
  await withTenantTx(database, context, async (tx) => {
    if (input.alertChannelId) {
      const [channel] = await tx
        .select({ id: alertChannels.id })
        .from(alertChannels)
        .where(
          and(
            eq(alertChannels.id, input.alertChannelId),
            eq(alertChannels.membershipId, context.membershipId),
            eq(alertChannels.kind, 'telegram'),
            eq(alertChannels.status, 'active'),
          ),
        );
      if (!channel) throw new AppError('NOT_FOUND');
    }
    const values = {
      alertChannelId: input.alertChannelId ?? null,
      frequency: input.frequency,
      localHour: input.hour,
      weekday,
      timeZone: input.timeZone,
      nextDueAt: next,
    };
    await tx
      .insert(digestSubscriptions)
      .values({
        organizationId: context.organizationId,
        membershipId: context.membershipId,
        channel: input.channel,
        ...values,
      })
      .onConflictDoUpdate({
        target: [
          digestSubscriptions.organizationId,
          digestSubscriptions.membershipId,
          digestSubscriptions.channel,
        ],
        set: values,
      });
  });
}

export async function removeMyDigest(
  database: AppDatabase,
  context: TenantContext,
  channel: string,
) {
  assertPerson(context);
  if (!(DIGEST_CHANNELS as readonly string[]).includes(channel))
    throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, (tx) =>
    tx
      .delete(digestSubscriptions)
      .where(
        and(
          eq(digestSubscriptions.membershipId, context.membershipId),
          eq(digestSubscriptions.channel, channel),
        ),
      ),
  );
}

/** What waits for one person now: the worker counts only what that person can read, and returns no more. */
async function countsFor(
  database: AppDatabase,
  service: TenantContext,
  person: TenantContext,
  now: Date,
  windowMs: number,
): Promise<DigestCounts> {
  return withTenantTx(database, service, async (tx) => {
    const count = sql<number>`count(*)::int`;
    const [waiting] = await tx
      .select({ n: count })
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .where(
        and(
          eq(approvals.approverMembershipId, person.membershipId),
          eq(approvals.status, 'pending'),
          gt(approvals.expiresAt, now),
          visibleTo(person),
        ),
      );
    const mine = and(
      eq(workUnits.ownerMembershipId, person.membershipId),
      notInArray(workUnits.status, [...TERMINAL_STATES]),
      visibleTo(person),
    );
    const [overdue] = await tx
      .select({ n: count })
      .from(workUnits)
      .where(and(mine, lte(workUnits.dueAt, now)));
    const [dueSoon] = await tx
      .select({ n: count })
      .from(workUnits)
      .where(
        and(
          mine,
          gt(workUnits.dueAt, now),
          lte(workUnits.dueAt, new Date(now.getTime() + windowMs)),
        ),
      );
    const [unread] = await tx
      .select({ n: count })
      .from(notifications)
      .where(
        and(
          eq(notifications.recipientMembershipId, person.membershipId),
          isNull(notifications.readAt),
        ),
      );
    return {
      waitingDecisions: waiting?.n ?? 0,
      overdue: overdue?.n ?? 0,
      dueSoon: dueSoon?.n ?? 0,
      unread: unread?.n ?? 0,
    };
  });
}

/**
 * The platform worker's half: every digest of one company that is due. Its next time moves on first, so a
 * failure later in the pass never sends the same digest twice.
 */
export async function runDigests(
  database: AppDatabase,
  service: TenantContext,
  now: Date,
  publicUrl = process.env.ENSEMUS_PUBLIC_URL ?? '',
): Promise<number> {
  if (service.actorType !== 'service') throw new AppError('FORBIDDEN');
  const due = await withTenantTx(database, service, (tx) =>
    tx
      .select()
      .from(digestSubscriptions)
      .where(lte(digestSubscriptions.nextDueAt, now))
      .orderBy(asc(digestSubscriptions.nextDueAt))
      .limit(200),
  );
  let sent = 0;
  for (const digest of due) {
    const next = nextDigestAt(now, {
      frequency: digest.frequency as 'daily' | 'weekly',
      hour: digest.localHour,
      weekday: digest.weekday,
      timeZone: digest.timeZone,
    });
    const moved = await withTenantTx(database, service, (tx) =>
      tx
        .update(digestSubscriptions)
        .set({ nextDueAt: next, lastSentAt: now })
        .where(
          and(
            eq(digestSubscriptions.membershipId, digest.membershipId),
            eq(digestSubscriptions.channel, digest.channel),
            eq(digestSubscriptions.nextDueAt, digest.nextDueAt),
          ),
        )
        .returning({ id: digestSubscriptions.membershipId }),
    );
    if (moved.length === 0) continue;
    let person: TenantContext;
    try {
      person = await createDelegatedContext(database, service.organizationId, digest.membershipId);
    } catch (error) {
      if (error instanceof TenantAccessDenied) continue;
      throw error;
    }
    if (digest.channel === 'email') {
      // The email says a digest is ready and links to the inbox, which shows what waits as it is then.
      await withTenantTx(database, service, (tx) =>
        notify(
          tx,
          service,
          [digest.membershipId],
          NOTIFY_DIGEST_READY,
          `digest:${now.toISOString().slice(0, 10)}`,
        ),
      );
    } else if (digest.alertChannelId) {
      const windowMs = digest.frequency === 'daily' ? 86_400_000 : 7 * 86_400_000;
      const counts = await countsFor(database, service, person, now, windowMs);
      const link = publicUrl
        ? new URL(`/o/${service.organizationId}/inbox`, publicUrl).toString()
        : `/o/${service.organizationId}/inbox`;
      await withTenantTx(database, service, (tx) =>
        tx.insert(telegramOutbox).values({
          organizationId: service.organizationId,
          channelId: digest.alertChannelId!,
          body: digestText(digest.frequency as 'daily' | 'weekly', counts, link),
        }),
      );
    }
    sent += 1;
  }
  return sent;
}
