// API keys and outgoing webhooks (ADR-057), the web tier's half. Only an owner or admin makes or revokes a
// key or a subscription. A key reads work as its person, and if that was chosen when it was made also makes
// work and comments on it, through the services people use (ADR-076). It does nothing else. Its secret is shown
// once and kept as its SHA-256. A subscription's signing secret is shown once and sealed to the workers' key (0919), so the
// web tier can store one and never open it.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import {
  appendAudit,
  apiKeys,
  memberships,
  outgoingWebhookDeliveries,
  webhookSubscriptions,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { withApiKeyTx, type ApiKeyScope } from '@ensemus/database/api-keys';
import type { DoorUse } from '@ensemus/database/public-doors';
import {
  MAX_API_KEYS,
  MAX_SUBSCRIPTIONS,
  WEBHOOK_EVENT_TYPES,
  WEBHOOK_SIGNING_PURPOSE,
  isAllowedWebhookUrl,
  parseApiKey,
} from '@ensemus/domain/outgoing-webhooks';
import { can } from '@ensemus/domain/policy';
import type { WorkState } from '@ensemus/domain/work-unit';
import { and, desc, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from './errors';
import { requestHash, runIdempotent, type IdempotentOutcome } from './idempotency';
import { canonicalId, idSchema } from './ids';
import type { MailSealer } from './platform-mail';
import { passesRestoreLock, type RestoreLock } from './public-doors';
import { createWorkUnit, listWorkUnits, type createWorkInput } from './work';
import { addWorkComment } from './work-comments';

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
  /** Whether it also makes work and comments. Chosen when it was made, and never changed. */
  canWrite: boolean;
  createdAt: Date;
  expiresAt: Date | null;
  revokedAt: Date | null;
  /** Its person, or whoever made it, is no longer active here, so it is refused until they are back. */
  personLeft: boolean;
};

export async function listApiKeys(
  database: AppDatabase,
  context: TenantContext,
): Promise<ApiKeyView[]> {
  assertAdmin(context);
  const rows = await withTenantTx(database, context, (tx) =>
    tx
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        membershipId: apiKeys.membershipId,
        scopes: apiKeys.scopes,
        createdAt: apiKeys.createdAt,
        expiresAt: apiKeys.expiresAt,
        revokedAt: apiKeys.revokedAt,
        // Named in full: drizzle drops the table from a column here, and inside this they would mean `m`.
        personLeft: sql<boolean>`exists (select 1 from org.memberships m
          where m.organization_id = work.api_keys.organization_id and m.status <> 'active'
            and m.id in (work.api_keys.membership_id, work.api_keys.created_by_membership_id))`,
      })
      .from(apiKeys)
      .orderBy(desc(apiKeys.createdAt))
      .limit(50),
  );
  return rows.map(({ scopes, ...row }) => ({ ...row, canWrite: scopes.includes('work.write') }));
}

/**
 * Makes a key that reads work as `membershipId`. Only when `canWrite` is exactly true it also makes work and
 * comments, and then only as the person making it: a key is never a way to act as someone else (ADR-076). One
 * for someone else shows only work that both can open. The whole key is returned once.
 */
export async function createApiKey(
  database: AppDatabase,
  context: TenantContext,
  raw: { name: unknown; membershipId: unknown; expiresInDays?: unknown; canWrite?: unknown },
): Promise<{ id: string; key: string }> {
  assertAdmin(context);
  const parsed = z
    .object({
      name,
      membershipId: idSchema,
      expiresInDays: z.coerce.number().int().min(1).max(365).optional(),
      canWrite: z.boolean().default(false),
    })
    .safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  if (parsed.data.canWrite && parsed.data.membershipId !== context.membershipId)
    throw new AppError('FORBIDDEN');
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
      scopes: parsed.data.canWrite ? ['work.read', 'work.write'] : ['work.read'],
      secretSha256: sha(secret),
      createdByMembershipId: context.membershipId,
      expiresAt: parsed.data.expiresInDays
        ? new Date(Date.now() + parsed.data.expiresInDays * 86_400_000)
        : null,
    });
    await appendAudit(tx, {
      organizationId: context.organizationId,
      actorType: 'user',
      actorId: context.membershipId,
      action: 'api_key.created',
      targetRef: `api_key:${id}`,
      decision: 'allow',
      safeReason: parsed.data.canWrite ? 'READS_AND_WRITES' : 'READS_ONLY',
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
    if (!done[0]) throw new AppError('NOT_FOUND');
    await appendAudit(tx, {
      organizationId: context.organizationId,
      actorType: 'user',
      actorId: context.membershipId,
      action: 'api_key.revoked',
      targetRef: `api_key:${done[0].id}`,
      decision: 'allow',
    });
  });
}

export type KeyWorkView = {
  id: string;
  title: string;
  status: string;
  dueAt: string | null;
  updatedAt: string;
};

const keyWorkView = (
  row: Pick<typeof workUnits.$inferSelect, 'id' | 'title' | 'status' | 'dueAt' | 'updatedAt'>,
): KeyWorkView => ({
  id: row.id,
  title: row.title,
  status: row.status,
  dueAt: row.dueAt?.toISOString() ?? null,
  updatedAt: row.updatedAt.toISOString(),
});

/** What a request with a key brings. `lock` throws while the company is being restored. */
export type KeyRequest = { rawKey: string | null; organizationId: string; lock: RestoreLock };

/**
 * Does one thing with a key, as its person. Null for a key that is not live or was not given this use, another
 * company, and a company that does not serve it now, alike; only a live key hears the restore lock. `read` gets
 * what was sent, after all of that and outside the transaction, so a stranger's bytes are never read and a slow
 * sender never holds a connection. Then `act` runs in the transaction that checks the key again.
 */
async function withKey<I, T>(
  database: AppDatabase,
  request: KeyRequest,
  use: DoorUse,
  read: () => I | Promise<I>,
  act: (tx: Tx, scope: ApiKeyScope, input: I) => Promise<T | null>,
): Promise<T | null> {
  const key = parseApiKey(request.rawKey);
  if (!key) return null;
  const bound = { id: keyIdOf(key.id), secretSha256: sha(key.secret) };
  const organizationId = request.organizationId.toLowerCase();
  const find = () =>
    withApiKeyTx(database, bound, use, async (_tx, scope) =>
      scope.organizationId === organizationId ? scope.organizationId : null,
    );
  if (!(await passesRestoreLock(find, request.lock))) return null;
  const input = await read();
  return withApiKeyTx(database, bound, use, async (tx, scope) =>
    scope.organizationId === organizationId ? act(tx, scope, input) : null,
  );
}

/**
 * One piece of work, read with a key as its person: only what they, and whoever made the key, may read now, and
 * only its title, status and dates. Null also for work either cannot read.
 */
export async function readWorkWithKey(
  database: AppDatabase,
  rawKey: string | null,
  organizationId: string,
  workUnitId: string,
  lock: RestoreLock,
): Promise<KeyWorkView | null> {
  const work = idSchema.safeParse(workUnitId);
  if (!work.success) return null;
  return withKey(
    database,
    { rawKey, organizationId, lock },
    'read',
    () => work.data,
    async (tx, scope, id) => {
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
            eq(workUnits.id, id),
            sql`knowledge.can_read_work(${workUnits.id}, ${scope.membershipId}::uuid)`,
            scope.alsoReadableBy
              ? sql`knowledge.can_read_work(${workUnits.id}, ${scope.alsoReadableBy}::uuid)`
              : undefined,
          ),
        );
      return row ? keyWorkView(row) : null;
    },
  );
}

/**
 * A page of the work the key's person may read now, newest first. The same list they get signed in, less what
 * whoever made the key cannot read.
 */
export function listWorkWithKey(
  database: AppDatabase,
  request: KeyRequest,
  read: () => { status?: WorkState; cursor?: string },
): Promise<{ items: KeyWorkView[]; nextCursor: string | null } | null> {
  return withKey(database, request, 'read', read, async (_tx, scope, options) => {
    const page = await listWorkUnits(scope.database, scope.context, {
      ...options,
      ...(scope.alsoReadableBy ? { alsoReadableBy: scope.alsoReadableBy } : {}),
    });
    return { items: page.items.map(keyWorkView), nextCursor: page.nextCursor };
  });
}

const idempotencyKey = z.string().min(8).max(128);
/** Each API key has its own, so a repeat is never answered with what its person, or another key, did. */
const idempotencyKeyOf = (scope: ApiKeyScope, raw: string) => {
  const parsed = idempotencyKey.safeParse(raw);
  if (!parsed.success) throw new AppError('INVALID_INPUT');
  return sha(`api_key:${scope.keyId}:${parsed.data}`);
};

/** What a key may say about new work. Its person owns it, and it is internal, as when the signed-in API makes it. */
export type KeyWorkInput = {
  title: string;
  objective: string;
  projectId?: string;
  dueAt?: Date;
  completionCriteria: NonNullable<z.input<typeof createWorkInput>['completionCriteria']>;
};

/** Makes one piece of work as the key's person. A stored answer's body is a KeyWorkView. */
export function createWorkWithKey(
  database: AppDatabase,
  request: KeyRequest,
  read: () => Promise<{ idempotencyKey: string; work: KeyWorkInput }>,
): Promise<IdempotentOutcome | null> {
  return withKey(database, request, 'write', read, async (_tx, scope, input) => {
    const { title, objective, projectId, dueAt, completionCriteria } = input.work;
    const work = {
      title,
      objective,
      completionCriteria,
      ...(projectId ? { projectId } : {}),
      ...(dueAt ? { dueAt } : {}),
    };
    return runIdempotent(
      scope.database,
      scope.context,
      {
        key: idempotencyKeyOf(scope, input.idempotencyKey),
        requestHash: requestHash(['POST', 'key/work-units', JSON.stringify(work)]),
      },
      (joined) => createWorkUnit(joined, scope.context, work),
      (row) => ({ status: 201, body: keyWorkView(row) }),
    );
  });
}

/**
 * Comments on work as the key's person, who has to be able to read it now. Someone named with @ is told, as they
 * are when a person writes it. A stored answer's body is `{ id }`.
 */
export async function commentOnWorkWithKey(
  database: AppDatabase,
  request: KeyRequest,
  workUnitId: string,
  read: () => Promise<{ idempotencyKey: string; body: string }>,
): Promise<IdempotentOutcome | null> {
  const work = idSchema.safeParse(workUnitId);
  if (!work.success) return null;
  return withKey(database, request, 'write', read, async (_tx, scope, input) =>
    runIdempotent(
      scope.database,
      scope.context,
      {
        key: idempotencyKeyOf(scope, input.idempotencyKey),
        requestHash: requestHash(['POST', 'key/comments', work.data, input.body]),
      },
      (joined) =>
        addWorkComment(joined, scope.context, { workUnitId: work.data, body: input.body }),
      (comment) => ({ status: 201, body: { id: comment.id } }),
    ),
  );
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
      eventTypes: z.array(z.enum(WEBHOOK_EVENT_TYPES)).min(1).max(WEBHOOK_EVENT_TYPES.length),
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
        ...(input.active ? { eventsAfter: new Date(), eventsAfterId: null } : {}),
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
