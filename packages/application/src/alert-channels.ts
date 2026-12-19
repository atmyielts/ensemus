// A person's own alert channels (ADR-044). Only they may add, rename, narrow or remove one, at the web
// tier, and the database holds that too (0862). Nothing here sends: the alert worker does. Where a channel
// goes (its chat or its phone's subscription) is never read back out.
import { createHash, randomBytes } from 'node:crypto';
import {
  alertChannels,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import {
  DEFAULT_ALERT_TOPICS,
  MAX_ALERT_CHANNELS,
  cleanAlertTopics,
  isAllowedPushEndpoint,
  type AlertChannelKind,
} from '@ensemus/domain/alerts';
import type { NotificationTopic } from '@ensemus/domain/mail';
import { and, desc, eq, gt, isNull, lt, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId, idSchema } from './ids';

export type AlertChannelView = {
  id: string;
  kind: AlertChannelKind;
  status: 'pending' | 'active' | 'revoked';
  label: string;
  topics: NotificationTopic[];
  createdAt: Date;
  activatedAt: Date | null;
  revokedAt: Date | null;
  revokeCode: string | null;
  /** For a Telegram channel still waiting for its code. */
  linkExpiresAt: Date | null;
};

const view = {
  id: alertChannels.id,
  kind: alertChannels.kind,
  status: alertChannels.status,
  label: alertChannels.label,
  topics: alertChannels.topics,
  createdAt: alertChannels.createdAt,
  activatedAt: alertChannels.activatedAt,
  revokedAt: alertChannels.revokedAt,
  revokeCode: alertChannels.revokeCode,
  linkExpiresAt: alertChannels.linkExpiresAt,
};

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

const label = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .refine((text) => !/\p{Cc}/u.test(text));

function inOwnTx<T>(database: AppDatabase, context: TenantContext, fn: (tx: Tx) => Promise<T>) {
  assertPerson(context);
  return withTenantTx(database, context, async (tx) => {
    // One person's additions queue here, so the limit cannot be passed by sending several at once.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`alert_channels:${context.organizationId}:${context.membershipId}`},0))`,
    );
    return fn(tx);
  });
}

async function assertRoom(tx: Tx, context: TenantContext) {
  const [live] = await tx
    .select({ count: sql<number>`count(*)::int` })
    .from(alertChannels)
    .where(
      and(
        eq(alertChannels.membershipId, context.membershipId),
        or(
          eq(alertChannels.status, 'active'),
          and(eq(alertChannels.status, 'pending'), gt(alertChannels.linkExpiresAt, sql`now()`)),
        ),
      ),
    );
  if ((live?.count ?? 0) >= MAX_ALERT_CHANNELS) throw new AppError('TOO_MANY_ALERT_CHANNELS');
}

/** Their own, newest first, removed ones included so they can see why one stopped. */
export async function listMyAlertChannels(
  database: AppDatabase,
  context: TenantContext,
): Promise<AlertChannelView[]> {
  assertPerson(context);
  const rows = await withTenantTx(database, context, (tx) =>
    tx
      .select(view)
      .from(alertChannels)
      .where(eq(alertChannels.membershipId, context.membershipId))
      .orderBy(desc(alertChannels.createdAt))
      .limit(50),
  );
  return rows as AlertChannelView[];
}

/**
 * Starts linking a Telegram chat. The code is returned once, here, for the person's own link to the bot,
 * and only its SHA-256 is kept. It works for 15 minutes and once.
 */
export async function startTelegramLink(
  database: AppDatabase,
  context: TenantContext,
  raw: { label?: string | undefined } = {},
): Promise<{ channel: AlertChannelView; code: string }> {
  const name = label.safeParse(raw.label || 'Telegram');
  if (!name.success) throw new AppError('INVALID_INPUT');
  const code = randomBytes(32).toString('base64url');
  return inOwnTx(database, context, async (tx) => {
    // Their own links that ran out are tidied away first, so they never count against the limit.
    await tx
      .update(alertChannels)
      .set({ status: 'revoked', revokedAt: sql`now()`, updatedAt: sql`now()` })
      .where(
        and(
          eq(alertChannels.membershipId, context.membershipId),
          eq(alertChannels.status, 'pending'),
          lt(alertChannels.linkExpiresAt, sql`now()`),
        ),
      );
    await assertRoom(tx, context);
    const [channel] = await tx
      .insert(alertChannels)
      .values({
        organizationId: context.organizationId,
        membershipId: context.membershipId,
        kind: 'telegram',
        status: 'pending',
        label: name.data,
        linkCodeSha256: createHash('sha256').update(code).digest('hex'),
        linkExpiresAt: sql`now() + interval '15 minutes'`,
      })
      .returning(view);
    return { channel: channel as AlertChannelView, code };
  });
}

export const pushSubscriptionInput = z.strictObject({
  endpoint: z.string().max(1024).refine(isAllowedPushEndpoint),
  keys: z.strictObject({
    p256dh: z.string().regex(/^[A-Za-z0-9_-]{86,88}$/),
    auth: z.string().regex(/^[A-Za-z0-9_-]{22,24}$/),
  }),
  label: label.optional(),
});

/** Adds this browser's push subscription. The same subscription added twice is the same channel. */
export async function addPushChannel(
  database: AppDatabase,
  context: TenantContext,
  raw: unknown,
): Promise<AlertChannelView> {
  const parsed = pushSubscriptionInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const { endpoint, keys } = parsed.data;
  // Browsers pad base64url differently; the database takes it without padding.
  const p256dh = keys.p256dh.replace(/=+$/, '');
  const auth = keys.auth.replace(/=+$/, '');
  return inOwnTx(database, context, async (tx) => {
    const [existing] = await tx
      .select(view)
      .from(alertChannels)
      .where(
        and(
          eq(alertChannels.membershipId, context.membershipId),
          eq(alertChannels.status, 'active'),
          eq(alertChannels.pushEndpoint, endpoint),
        ),
      );
    if (existing) return existing as AlertChannelView;
    await assertRoom(tx, context);
    const [channel] = await tx
      .insert(alertChannels)
      .values({
        organizationId: context.organizationId,
        membershipId: context.membershipId,
        kind: 'web_push',
        status: 'active',
        label: parsed.data.label ?? 'This phone',
        pushEndpoint: endpoint,
        pushP256dh: p256dh,
        pushAuth: auth,
        activatedAt: sql`now()`,
      })
      .returning(view);
    return channel as AlertChannelView;
  });
}

const changeInput = z.strictObject({
  id: idSchema,
  label: label.optional(),
  topics: z.array(z.string()).max(10).optional(),
});

/** Renames one, or changes which topics it is for. Where it goes never changes. */
export async function changeAlertChannel(
  database: AppDatabase,
  context: TenantContext,
  raw: z.input<typeof changeInput>,
): Promise<AlertChannelView> {
  const parsed = changeInput.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const topics = parsed.data.topics ? cleanAlertTopics(parsed.data.topics) : undefined;
  if (topics === null) throw new AppError('INVALID_INPUT');
  return inOwnTx(database, context, async (tx) => {
    const [channel] = await tx
      .update(alertChannels)
      .set({
        ...(parsed.data.label ? { label: parsed.data.label } : {}),
        ...(topics ? { topics } : {}),
        updatedAt: sql`now()`,
      })
      .where(
        and(
          eq(alertChannels.id, canonicalId(parsed.data.id)),
          eq(alertChannels.membershipId, context.membershipId),
          or(eq(alertChannels.status, 'active'), eq(alertChannels.status, 'pending')),
        ),
      )
      .returning(view);
    if (!channel) throw new AppError('NOT_FOUND');
    return channel as AlertChannelView;
  });
}

/** Removes one. Nothing more is sent to it, and it cannot be brought back: add it again instead. */
export async function removeAlertChannel(
  database: AppDatabase,
  context: TenantContext,
  id: string,
): Promise<void> {
  if (!idSchema.safeParse(id).success) throw new AppError('NOT_FOUND');
  await inOwnTx(database, context, async (tx) => {
    const removed = await tx
      .update(alertChannels)
      .set({ status: 'revoked', revokedAt: sql`now()`, updatedAt: sql`now()` })
      .where(
        and(
          eq(alertChannels.id, canonicalId(id)),
          eq(alertChannels.membershipId, context.membershipId),
          isNull(alertChannels.revokedAt),
        ),
      );
    if (removed.rowCount !== 1) throw new AppError('NOT_FOUND');
  });
}

export { DEFAULT_ALERT_TOPICS };
