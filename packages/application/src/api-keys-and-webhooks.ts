// API keys and outgoing webhooks (ADR-057), the web tier's half. Only an owner or admin makes or revokes a
// key or a subscription. A key reads work as its person and nothing else; its secret is shown once and kept
// as its SHA-256. A subscription's signing secret is shown once and sealed to the workers' key (0919), so the
// web tier can store one and never open it.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import {
  apiKeys,
  memberships,
  outgoingWebhookDeliveries,
  webhookSubscriptions,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import { withApiKeyTx } from '@ensemus/database/api-keys';
import {
  MAX_API_KEYS,
  MAX_SUBSCRIPTIONS,
  WEBHOOK_EVENT_TYPES,
  WEBHOOK_SIGNING_PURPOSE,
  isAllowedWebhookUrl,
  parseApiKey,
} from '@ensemus/domain/outgoing-webhooks';
import { can } from '@ensemus/domain/policy';
import { and, desc, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { canonicalId, idSchema } from './ids';
import type { MailSealer } from './platform-mail';
import { passesRestoreLock, type RestoreLock } from './public-doors';

function assertAdmin(context: TenantContext) {
  if (context.actorType !== 'user' || !can(context.role, 'member.manage'))
    throw new AppError('FORBIDDEN');
}
const name = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine((text) => !/\p{Cc}/u.test(text));
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const keyIdOf = (hex: string) =>
  `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;

export type ApiKeyView = {
  id: string;
  name: string;
  membershipId: string;
  createdAt: Date;
  expiresAt: Date | null;
  revokedAt: Date | null;
};

export async function listApiKeys(
  database: AppDatabase,
  context: TenantContext,
): Promise<ApiKeyView[]> {
  assertAdmin(context);
  return withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        membershipId: apiKeys.membershipId,
        createdAt: apiKeys.createdAt,
        expiresAt: apiKeys.expiresAt,
        revokedAt: apiKeys.revokedAt,
      })
      .from(apiKeys)
      .orderBy(desc(apiKeys.createdAt))
      .limit(50),
  );
}

/** Makes a key that reads work as `membershipId`. The whole key is returned once. */
export async function createApiKey(
  database: AppDatabase,
  context: TenantContext,
  raw: { name: unknown; membershipId: unknown; expiresInDays?: unknown },
): Promise<{ id: string; key: string }> {
  assertAdmin(context);
  const parsed = z
    .object({
      name,
      membershipId: idSchema,
      expiresInDays: z.coerce.number().int().min(1).max(365).optional(),
    })
    .safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  const hex = randomBytes(16).toString('hex');
  const secret = randomBytes(32).toString('base64url');
  const id = keyIdOf(hex);
  return withTenantTx(database, context, async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`api_keys:${context.organizationId}`},0))`,
    );
    const [{ n } = { n: 0 }] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(apiKeys)
      .where(isNull(apiKeys.revokedAt));
    if (n >= MAX_API_KEYS) throw new AppError('TOO_MANY_KEYS');
    const [person] = await tx
      .select({ id: memberships.id })
      .from(memberships)
      .where(and(eq(memberships.id, parsed.data.membershipId), eq(memberships.status, 'active')));
    if (!person) throw new AppError('INVALID_INPUT');
    await tx.insert(apiKeys).values({
      organizationId: context.organizationId,
      id,
      name: parsed.data.name,
      membershipId: person.id,
      secretSha256: sha(secret),
      createdByMembershipId: context.membershipId,
      expiresAt: parsed.data.expiresInDays
        ? new Date(Date.now() + parsed.data.expiresInDays * 86_400_000)
        : null,
    });
    return { id, key: `ens_${hex}_${secret}` };
  });
}

export async function revokeApiKey(database: AppDatabase, context: TenantContext, id: string) {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const done = await tx
      .update(apiKeys)
      .set({ revokedAt: new Date() })
      .where(and(eq(apiKeys.id, canonicalId(id)), isNull(apiKeys.revokedAt)))
      .returning({ id: apiKeys.id });
    if (done.length === 0) throw new AppError('NOT_FOUND');
  });
}

export type KeyWorkView = {
  id: string;
  title: string;
  status: string;
  dueAt: string | null;
  updatedAt: string;
};

/**
 * One piece of work, read with a key as its person: only what they may read now, and only its title,
 * status and dates. Null for a key that is not live, a company that is suspended, or work the person cannot
 * read, alike. `lock` throws while the company is being restored, which only a live key can find out.
 */
export async function readWorkWithKey(
  database: AppDatabase,
  rawKey: string | null,
  organizationId: string,
  workUnitId: string,
  lock: RestoreLock,
): Promise<KeyWorkView | null> {
  const key = parseApiKey(rawKey);
  const work = idSchema.safeParse(workUnitId);
  if (!key || !work.success) return null;
  const bound = { id: keyIdOf(key.id), secretSha256: sha(key.secret) };
  const find = () =>
    withApiKeyTx(database, bound, async (_tx, scope) =>
      scope.organizationId === organizationId.toLowerCase() ? scope.organizationId : null,
    );
  if (!(await passesRestoreLock(find, lock))) return null;
  const result = await withApiKeyTx(database, bound, async (tx, scope) => {
    if (
      scope.organizationId !== organizationId.toLowerCase() ||
      !scope.scopes.includes('work.read')
    )
      return null;
    const [row] = await tx
      .select({
        id: workUnits.id,
        title: workUnits.title,
        status: workUnits.status,
        dueAt: workUnits.dueAt,
        updatedAt: workUnits.updatedAt,
      })
      .from(workUnits)
      .where(
        and(
          eq(workUnits.id, work.data),
          sql`knowledge.can_read_work(${workUnits.id}, ${scope.membershipId}::uuid)`,
        ),
      );
    return row
      ? {
          id: row.id,
          title: row.title,
          status: row.status,
          dueAt: row.dueAt?.toISOString() ?? null,
          updatedAt: row.updatedAt.toISOString(),
        }
      : null;
  });
  return result ?? null;
}

export type SubscriptionView = {
  id: string;
  name: string;
  url: string;
  eventTypes: string[];
  status: string;
  stopCode: string | null;
  version: number;
  /** Made before secrets were sealed (0919). It has none, so it can only be removed and added again. */
  needsNewSecret: boolean;
  recent: Array<{
    eventType: string;
    status: string;
    attempts: number;
    lastCode: string | null;
    createdAt: Date;
  }>;
};

export async function listWebhookSubscriptions(
  database: AppDatabase,
  context: TenantContext,
): Promise<SubscriptionView[]> {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const rows = await tx
      .select({
        id: webhookSubscriptions.id,
        name: webhookSubscriptions.name,
        url: webhookSubscriptions.url,
        eventTypes: webhookSubscriptions.eventTypes,
        status: webhookSubscriptions.status,
        stopCode: webhookSubscriptions.stopCode,
        version: webhookSubscriptions.version,
        signingKeyId: webhookSubscriptions.signingKeyId,
      })
      .from(webhookSubscriptions)
      .orderBy(webhookSubscriptions.name);
    const views: SubscriptionView[] = [];
    for (const { signingKeyId, ...row } of rows) {
      const recent = await tx
        .select({
          eventType: outgoingWebhookDeliveries.eventType,
          status: outgoingWebhookDeliveries.status,
          attempts: outgoingWebhookDeliveries.attempts,
          lastCode: outgoingWebhookDeliveries.lastCode,
          createdAt: outgoingWebhookDeliveries.createdAt,
        })
        .from(outgoingWebhookDeliveries)
        .where(eq(outgoingWebhookDeliveries.subscriptionId, row.id))
        .orderBy(desc(outgoingWebhookDeliveries.createdAt))
        .limit(5);
      views.push({ ...row, needsNewSecret: signingKeyId === null, recent });
    }
    return views;
  });
}

/** Subscribes an address to some events. The signing secret is returned once, and kept only as `seal` makes it. */
export async function createWebhookSubscription(
  database: AppDatabase,
  context: TenantContext,
  raw: { name: unknown; url: unknown; eventTypes: unknown },
  seal: MailSealer,
): Promise<{ id: string; signingSecret: string }> {
  assertAdmin(context);
  const parsed = z
    .object({
      name,
      url: z.string().trim().max(500),
      eventTypes: z.array(z.enum(WEBHOOK_EVENT_TYPES)).min(1).max(4),
    })
    .safeParse(raw);
  if (!parsed.success || !isAllowedWebhookUrl(parsed.data.url)) throw new AppError('INVALID_INPUT');
  const url = new URL(parsed.data.url);
  url.hostname = url.hostname.toLowerCase();
  const signingSecret = randomBytes(32).toString('base64url');
  const id = randomUUID();
  const sealed = seal({
    organizationId: context.organizationId,
    secretId: id,
    purpose: WEBHOOK_SIGNING_PURPOSE,
    plaintext: signingSecret,
  });
  return withTenantTx(database, context, async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`webhooks:${context.organizationId}`},0))`,
    );
    const [{ n } = { n: 0 }] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(webhookSubscriptions);
    if (n >= MAX_SUBSCRIPTIONS) throw new AppError('TOO_MANY_WEBHOOKS');
    await tx.insert(webhookSubscriptions).values({
      organizationId: context.organizationId,
      id,
      name: parsed.data.name,
      url: url.toString(),
      eventTypes: [...new Set(parsed.data.eventTypes)],
      signingKeyId: sealed.keyId,
      signingWrappedKey: sealed.wrappedKey,
      signingIv: sealed.iv,
      signingCiphertext: sealed.ciphertext,
      signingAuthTag: sealed.authTag,
      createdByMembershipId: context.membershipId,
    });
    return { id, signingSecret };
  });
}

export async function setWebhookSubscriptionActive(
  database: AppDatabase,
  context: TenantContext,
  input: { id: string; version: number; active: boolean },
) {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const done = await tx
      .update(webhookSubscriptions)
      .set({
        status: input.active ? 'active' : 'paused',
        stopCode: null,
        version: input.version + 1,
        // Starting again begins from now, so a pause never turns into a burst of old news.
        ...(input.active ? { eventsAfter: new Date() } : {}),
      })
      .where(
        and(
          eq(webhookSubscriptions.id, canonicalId(input.id)),
          eq(webhookSubscriptions.version, input.version),
          // The database refuses to start one with no secret; this says so before it has to.
          ...(input.active ? [isNotNull(webhookSubscriptions.signingKeyId)] : []),
        ),
      )
      .returning({ id: webhookSubscriptions.id });
    if (done.length === 0) throw new AppError('VERSION_CONFLICT');
  });
}

export async function removeWebhookSubscription(
  database: AppDatabase,
  context: TenantContext,
  id: string,
) {
  assertAdmin(context);
  return withTenantTx(database, context, async (tx) => {
    const done = await tx
      .delete(webhookSubscriptions)
      .where(eq(webhookSubscriptions.id, canonicalId(id)))
      .returning({ id: webhookSubscriptions.id });
    if (done.length === 0) throw new AppError('NOT_FOUND');
  });
}
