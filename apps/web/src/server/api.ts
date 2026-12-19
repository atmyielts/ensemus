import 'server-only';
import { assertInteractivePrivilege } from '@ensemus/application/privileged';
import { withTenantTx } from '@ensemus/database';
import { loadBusinessConnectorRoutes } from '@ensemus/config/business';
import { businessConnectorConfigSchema } from '@ensemus/contracts/business-records';
import {
  BUSINESS_CONNECTOR_MANIFESTS,
  MEETING_NOTES_CONNECTOR_MANIFEST,
} from '@ensemus/connectors/manifest-business';
import { meetingNotesConnectorConfigSchema } from '@ensemus/contracts/business-adapter';
import { mcpConnectionSettingsSchema } from '@ensemus/contracts/knowledge';
import {
  isBusinessConnectorType,
  BUSINESS_STREAMS,
  readScopeFor,
  writeScopeFor,
} from '@ensemus/domain/business-connector';
import { isRestoreAdmissionDenied } from '@ensemus/database';
import { randomBytes, randomUUID } from 'node:crypto';
import {
  AppError,
  auditRefusal,
  auditTenantRefusal,
  createConnection,
  createWebhookEndpoint,
  emailPayloadForRevision,
  emailPayloadFromConnection,
  getConnection,
  HTTP_STATUS,
  idSchema,
  isAuditedRefusal,
  proposeExternalAction,
  refusalCode,
  refusalFromDatabase,
  requestHash,
  reviseExternalAction,
  retryExternalAction,
  RETRYABLE_CODES,
  runIdempotent,
  RESTORE_PENDING_RETRY_AFTER_SECONDS,
  TENANT_BUSY_RETRY_AFTER_SECONDS,
  type ConnectionView,
  type ExternalActionDetail,
  type ExternalActionSummary,
  type IdempotentOutcome,
  type ProposedExternalAction,
} from '@ensemus/application';
import { readSecret } from '@ensemus/config';
import type { ConnectorManifest } from '@ensemus/connectors/manifest';
import type {
  CreateConnectionBody,
  ProposeEmailActionBody,
  ReviseEmailActionBody,
} from '@ensemus/contracts/external-actions';
import { assertTenantSignIn } from '@ensemus/application/sso';
import { assertServing, type AccountSurface } from '@ensemus/application/saas/standing';
import type { components } from '@ensemus/contracts/openapi';
import {
  resolveInteractiveTenantContext,
  TenantAccessDenied,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import {
  SECRET_PURPOSE_CONNECTOR_CREDENTIAL,
  SECRET_PURPOSE_WEBHOOK_SIGNING,
} from '@ensemus/domain/connector';
import {
  EMAIL_CONNECTOR_TYPE,
  EMAIL_SEND_TOOL,
  EMAIL_SEND_VERSION,
} from '@ensemus/domain/external-action';
import { can } from '@ensemus/domain/policy';
import { SIGNATURE_SCHEMES } from '@ensemus/domain/webhook';
import { storeSecret } from '@ensemus/secrets/seal';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { z } from 'zod';
import { readBoundedBody } from '../lib/webhook-limiter';
import { noteClientAddress } from './client-address';
import { getRestoreGate, getRuntime } from './runtime';
import { phrase } from '../lib/text';

// The shared wrapper for /api/v1 (API-10). Every route gets the same order of checks: who is this,
// did the browser send this from our own origin, is the input well formed, and are they in this
// tenant. Services then check permission themselves.
//
// Authentication is the browser session for now. API tokens arrive later, and they will be accepted
// here, with their own scopes and without the origin check, which only matters for cookies.

type ApiErrorBody = components['schemas']['Error'];
type WorkUnitDto = components['schemas']['WorkUnit'];

const MAX_JSON_BYTES = 256 * 1024;
const MAX_REPORTED_FIELDS = 20;
const MAX_POSTGRES_INT = 2_147_483_647;

export const apiLog = createLogger('web-api');

/** A refusal made by the API layer. Messages are fixed text, and never echo input. */
class ApiFailure extends Error {
  override name = 'ApiFailure';
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
  }
}

const unauthenticated = () => new ApiFailure(401, 'UNAUTHENTICATED', 'Sign in to continue.');
const originRefused = () =>
  new ApiFailure(403, 'ORIGIN_NOT_ALLOWED', 'This request did not come from an allowed origin.');
const tooLarge = () => new ApiFailure(413, 'PAYLOAD_TOO_LARGE', 'The request body is too large.');
const wrongMediaType = () =>
  new ApiFailure(415, 'UNSUPPORTED_MEDIA_TYPE', 'Send the request body as application/json.');

/** Authenticated binary routes count bytes before handing a body to an application service. */
export async function readSkillBundleBody(
  request: Request,
  contentType: string,
  maxBytes: number,
): Promise<Buffer> {
  if (request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase() !== contentType)
    throw new ApiFailure(415, 'UNSUPPORTED_MEDIA_TYPE', `Send the bundle as ${contentType}.`);
  const body = await readBoundedBody(request, { maxBytes, deadlineMs: 15_000 });
  if (body.kind === 'too_large') throw new AppError('SKILL_BUNDLE_TOO_LARGE');
  if (body.kind === 'too_slow') throw invalidInput();
  return Buffer.from(body.bytes.buffer, body.bytes.byteOffset, body.bytes.byteLength);
}
const versionRequired = () =>
  new ApiFailure(
    428,
    'PRECONDITION_REQUIRED',
    'Send the version you last read in the If-Match header.',
  );

/** The caller reused an Idempotency-Key for a different request. */
export const idempotencyKeyReused = () =>
  new ApiFailure(
    409,
    'IDEMPOTENCY_KEY_REUSED',
    'This Idempotency-Key was already used with a different request.',
  );

function invalidInput(issues: readonly { path: readonly PropertyKey[] }[] = []) {
  // Field names come from our own schemas. Values are never included.
  const fields = [...new Set(issues.map((issue) => issue.path.map(String).join('.')))]
    .filter(Boolean)
    .slice(0, MAX_REPORTED_FIELDS);
  return new ApiFailure(
    HTTP_STATUS.INVALID_INPUT,
    'INVALID_INPUT',
    new AppError('INVALID_INPUT').message,
    fields.length > 0 ? { fields } : undefined,
  );
}

const RETRY_AFTER_SECONDS: Readonly<Record<string, number>> = {
  TENANT_BUSY: TENANT_BUSY_RETRY_AFTER_SECONDS,
  RESTORE_PENDING: RESTORE_PENDING_RETRY_AFTER_SECONDS,
};

function errorResponse(
  status: number,
  requestId: string,
  code: string,
  message: string,
  details?: Record<string, unknown>,
) {
  const body: ApiErrorBody = {
    code,
    message,
    request_id: requestId,
    // A restore, and a purge holding a row this request needed (TENANT_BUSY), end without the caller
    // doing anything, and the request did nothing. Every other refusal needs the caller to change
    // something first, and after an unknown failure we cannot promise that repeating it is safe.
    retryable: RETRYABLE_CODES.has(code),
    ...(details ? { details } : {}),
  };
  // A busy tenant and a restore end by themselves, so the caller is told when to send the same request again.
  const wait = RETRY_AFTER_SECONDS[code];
  const headers: Record<string, string> = wait ? { 'Retry-After': String(wait) } : {};
  return Response.json(body, { status, headers });
}

/** Any failure as the documented error answer. Exported for its unit test only. */
export function toErrorResponse(error: unknown, requestId: string) {
  if (isRestoreAdmissionDenied(error)) {
    const pending = new AppError('RESTORE_PENDING');
    return errorResponse(HTTP_STATUS.RESTORE_PENDING, requestId, pending.code, pending.message);
  }
  if (error instanceof ApiFailure) {
    return errorResponse(error.status, requestId, error.code, error.message, error.details);
  }
  if (error instanceof AppError) {
    return errorResponse(HTTP_STATUS[error.code], requestId, error.code, error.message);
  }
  if (error instanceof TenantAccessDenied) {
    // The same answer as any other missing thing, so organization IDs cannot be probed.
    const missing = new AppError('NOT_FOUND');
    return errorResponse(HTTP_STATUS.NOT_FOUND, requestId, missing.code, missing.message);
  }
  const refused = refusalFromDatabase(error);
  if (refused)
    return errorResponse(HTTP_STATUS[refused.code], requestId, refused.code, refused.message);
  apiLog.error('api.failed', { requestId, errorCode: errorCode(error) });
  return errorResponse(500, requestId, 'INTERNAL_ERROR', 'Something went wrong on our side.');
}

/**
 * Cookies are SameSite=Lax, which already stops cross-site POSTs, but a write should not rest on
 * one browser default. Browsers always send Origin on writes, so a missing one is refused too.
 */
function assertOwnOrigin(request: Request, publicUrl: string) {
  if (request.headers.get('origin') !== new URL(publicUrl).origin) throw originRefused();
}

export type ApiScope<P> = {
  request: Request;
  requestId: string;
  userId: string;
  /** From the verified cookie, for recent-MFA checks. Never from the request. */
  sessionId: string;
  context: TenantContext;
  database: AppDatabase;
  params: P;
};

const READ_METHODS = new Set(['GET', 'HEAD']);

/** Writes the audit record of a refusal. Failing to write it never changes what the caller hears. */
async function recordRefusal(
  error: unknown,
  who: { database: AppDatabase; userId?: string; organizationId?: string; context?: TenantContext },
) {
  try {
    if (error instanceof TenantAccessDenied && who.userId && who.organizationId) {
      await auditTenantRefusal(who.database, {
        userId: who.userId,
        organizationId: who.organizationId,
        surface: 'api',
      });
    } else if (isAuditedRefusal(error) && who.context) {
      await auditRefusal(who.database, who.context, {
        code: refusalCode(error),
        surface: 'api',
      });
    }
  } catch (failure) {
    apiLog.error('audit.refusal_failed', { errorCode: errorCode(failure) });
  }
}

/** Wraps a Route Handler. Anything it throws becomes a safe error in the documented shape. */
export function apiRoute<S extends z.ZodType<{ organizationId: string }>>(
  paramsSchema: S,
  handler: (scope: ApiScope<z.output<S>>) => Promise<Response>,
  surface: AccountSurface = 'core',
) {
  return async (request: Request, route: { params: Promise<Record<string, string>> }) => {
    const requestId = randomUUID();
    let response: Response;
    let who: Parameters<typeof recordRefusal>[1] | undefined;
    try {
      const { app, readInteractiveSession, config } = getRuntime();
      const session = await readInteractiveSession(request.headers);
      if (!session) throw unauthenticated();
      noteClientAddress(request.headers.get('x-forwarded-for'), session.user.id);
      if (!READ_METHODS.has(request.method)) assertOwnOrigin(request, config.publicUrl);

      const params = paramsSchema.safeParse(await route.params);
      if (!params.success) throw invalidInput(params.error.issues);
      who = { database: app, userId: session.user.id, organizationId: params.data.organizationId };
      const context = await resolveInteractiveTenantContext(
        app,
        session.identity,
        params.data.organizationId,
      );
      who = { ...who, context };
      // After the membership check, so nobody outside the tenant can learn it is being restored.
      await getRestoreGate().assertServing(context);
      await assertTenantSignIn(app, context, { sessionId: session.session.id });
      assertServing(context, surface);
      response = await handler({
        request,
        requestId,
        userId: session.user.id,
        sessionId: session.session.id,
        context,
        database: app,
        params: params.data,
      });
    } catch (error) {
      if (who) await recordRefusal(error, who);
      response = toErrorResponse(error, requestId);
    }
    response.headers.set('X-Request-Id', requestId);
    // Tenant data never belongs in a shared cache.
    if (!response.headers.has('Cache-Control')) response.headers.set('Cache-Control', 'no-store');
    return response;
  };
}

async function readLimited(request: Request, maxBytes = MAX_JSON_BYTES): Promise<Uint8Array> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > 4 * 1024 * 1024)
    throw new RangeError('Invalid JSON byte bound');
  // The declared length is only a quick refusal. It can be absent or wrong, so the bytes are counted.
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) throw tooLarge();
  const reader = request.body?.getReader();
  if (!reader) throw invalidInput();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks);
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(value);
  }
}

/** Reads a JSON body: right type, bounded size, valid UTF-8 and JSON, and matching the schema. */
export async function readJson<S extends z.ZodType>(
  request: Request,
  schema: S,
  maxBytes = MAX_JSON_BYTES,
): Promise<z.output<S>> {
  const mediaType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
  if (mediaType !== 'application/json') throw wrongMediaType();
  return parseJsonBytes(await readLimited(request, maxBytes), schema);
}

/** An empty stream is also an absent optional body in Next's production request adapter. */
export async function readOptionalJson<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<z.output<S> | undefined> {
  if (request.body === null) return undefined;
  const bytes = await readLimited(request);
  if (bytes.byteLength === 0) return undefined;
  const mediaType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
  if (mediaType !== 'application/json') throw wrongMediaType();
  return parseJsonBytes(bytes, schema);
}

function parseJsonBytes<S extends z.ZodType>(bytes: Uint8Array, schema: S): z.output<S> {
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw invalidInput();
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw invalidInput(parsed.error.issues);
  return parsed.data;
}

/** Reads query values against a schema. Anything malformed is refused the same way as a body. */
export function readQuery<S extends z.ZodType>(request: Request, schema: S): z.output<S> {
  const parsed = schema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) throw invalidInput(parsed.error.issues);
  return parsed.data;
}

/**
 * Reads the version from If-Match, as `"3"` or `3`. Weak tags, `*` and lists are refused: this check
 * only means something against one exact version.
 */
export function readIfMatch(request: Request): number {
  const header = request.headers.get('if-match');
  if (header === null) throw versionRequired();
  const version = Number(/^("?)([1-9]\d{0,9})\1$/.exec(header.trim())?.[2]);
  if (!Number.isInteger(version) || version > MAX_POSTGRES_INT) throw invalidInput();
  return version;
}

/** The version as an entity tag, which a client can send straight back in If-Match. */
export const etag = (version: number) => `"${version}"`;

const uuid = idSchema;
export const organizationParams = z.object({ organizationId: uuid });
export const workUnitParams = z.object({ organizationId: uuid, workUnitId: uuid });
export const approvalParams = z.object({ organizationId: uuid, approvalId: uuid });

/** The public shape of a Work Unit. Listed fields only: internal columns never leave this way. */
export function workUnitDto(row: {
  id: string;
  organizationId: string;
  title: string;
  objective: string | null;
  status: string;
  version: number;
  dueAt: Date | null;
}): WorkUnitDto {
  return {
    id: row.id,
    organization_id: row.organizationId,
    title: row.title,
    ...(row.objective !== null ? { objective: row.objective } : {}),
    status: row.status as WorkUnitDto['status'],
    version: row.version,
    due_at: row.dueAt?.toISOString() ?? null,
  };
}

// --- Connections and external actions (ADR-027). The routes and the forms both go through these, so a
// rule holds whichever way someone arrives.

export const externalActionParams = z.object({ organizationId: uuid, externalActionId: uuid });
export const connectionParams = z.object({ organizationId: uuid, connectionId: uuid });

type ExternalActionSummaryDto = components['schemas']['ExternalActionSummary'];
type ExternalActionDto = components['schemas']['ExternalAction'];
type ConnectionDto = components['schemas']['Connection'];
type ProposedDto = components['schemas']['ProposedExternalAction'];
type CreatedEndpointDto = components['schemas']['CreatedWebhookEndpoint'];

const noLineBreaks = (value: string) => !/[\r\n\0]/.test(value);

/**
 * Plain data about the connectors this deployment knows, plus each one's settings. A settings schema is
 * strict, so a `host` or a `port` is refused rather than ignored: a tenant can never say where a connector
 * connects (ADR-027 D3). The connector itself checks these again when it runs.
 */
const BASIC_CONNECTOR_CATALOG: ReadonlyArray<{
  manifest: ConnectorManifest;
  settings: z.ZodType<Record<string, unknown>>;
}> = [
  {
    manifest: {
      type: EMAIL_CONNECTOR_TYPE,
      version: '1',
      displayName: phrase('Email through your mail server'),
      capabilities: {
        actions: [EMAIL_SEND_TOOL],
        reconcile: 'none',
        nativeIdempotency: false,
        sync: null,
        aclMapping: false,
        webhooks: null,
        network: 'egress_gateway',
      },
      credential: { required: true, purpose: SECRET_PURPOSE_CONNECTOR_CREDENTIAL },
    },
    settings: z.strictObject({
      fromAddress: z.email().max(254).refine(noLineBreaks),
      fromName: z.string().trim().min(1).max(120).refine(noLineBreaks).optional(),
      tlsServerName: z
        .string()
        .max(253)
        .regex(
          /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/,
        )
        .optional(),
    }),
  },
  {
    manifest: {
      type: 'inbound_webhook',
      version: '1',
      displayName: phrase('A signed callback from your own systems'),
      capabilities: {
        actions: [],
        reconcile: 'none',
        nativeIdempotency: false,
        sync: null,
        aclMapping: false,
        webhooks: { scheme: 'ensemus_hmac_sha256_v1' },
        network: 'none',
      },
      credential: { required: false, purpose: SECRET_PURPOSE_CONNECTOR_CREDENTIAL },
    },
    settings: z.strictObject({}),
  },
];

const BUSINESS_CATALOG = BUSINESS_CONNECTOR_MANIFESTS.filter((manifest) =>
  isBusinessConnectorType(manifest.type),
).map((manifest) => ({
  manifest,
  settings: businessConnectorConfigSchema.refine((config) => {
    const type = manifest.type;
    if (!isBusinessConnectorType(type)) return false;
    return (
      config.streams.every((stream) => Object.hasOwn(BUSINESS_STREAMS[type], stream)) &&
      config.scopes.every((scope) => [readScopeFor(type), writeScopeFor(type)].includes(scope))
    );
  }),
}));
const MEETING_NOTES_CATALOG = {
  manifest: MEETING_NOTES_CONNECTOR_MANIFEST,
  settings: meetingNotesConnectorConfigSchema,
};
/** Offered only where an operator gave a tool server its gateway. Its tools then wait for a review each. */
const TOOL_SERVER_CATALOG = {
  manifest: {
    type: 'mcp_server',
    version: '1',
    displayName: phrase('Tools from another system (MCP)'),
    capabilities: {
      actions: [],
      reconcile: 'none',
      nativeIdempotency: false,
      sync: null,
      aclMapping: false,
      webhooks: null,
      network: 'egress_gateway',
    },
    credential: { required: false, purpose: SECRET_PURPOSE_CONNECTOR_CREDENTIAL },
  } satisfies ConnectorManifest,
  settings: mcpConnectionSettingsSchema,
};
export function connectorCatalog() {
  const routes = loadBusinessConnectorRoutes();
  return [
    ...BASIC_CONNECTOR_CATALOG,
    ...BUSINESS_CATALOG.filter(({ manifest }) => Object.hasOwn(routes, manifest.type)),
    ...(routes.meeting_notes_http ? [MEETING_NOTES_CATALOG] : []),
    ...(routes.mcp_server ? [TOOL_SERVER_CATALOG] : []),
  ];
}
export const manifestOf = (type: string) =>
  [
    ...BASIC_CONNECTOR_CATALOG,
    ...BUSINESS_CATALOG,
    MEETING_NOTES_CATALOG,
    TOOL_SERVER_CATALOG,
  ].find((entry) => entry.manifest.type === type)?.manifest;

/** So no row can wait for a worker that is not coming, and nothing pretends to be connected. */
export function assertConnectorsEnabled() {
  if (!getRuntime().config.connectorsEnabled) throw new AppError('CONNECTOR_NOT_AVAILABLE');
}

/** Before anything is sealed, so someone refused leaves nothing behind. */
export function assertManagesConnections(context: TenantContext) {
  if (!can(context.role, 'connection.manage')) throw new AppError('FORBIDDEN');
}

const sealingKey = () => readSecret('SECRET_SEALING_PUBLIC_KEY');

/**
 * Adds a connection. The credential is sealed here, and from this point nothing in the web tier can read
 * it back. It is left out of the request hash: that is stored, and the rest of the request is easy to
 * guess, so a hash covering it could be used to test guesses at the credential.
 */
export async function addConnection(
  database: AppDatabase,
  context: TenantContext,
  body: CreateConnectionBody,
  key: string,
): Promise<IdempotentOutcome> {
  assertManagesConnections(context);
  assertConnectorsEnabled();
  const entry = connectorCatalog().find(({ manifest }) => manifest.type === body.connector_type);
  if (!entry) throw new AppError('INVALID_INPUT');
  const config = entry.settings.safeParse(body.config);
  if (!config.success) throw new AppError('INVALID_INPUT');
  const { credential: secret, ...rest } = body;
  if (entry.manifest.credential.required !== Boolean(secret)) {
    throw new AppError('INVALID_INPUT');
  }
  await withTenantTx(database, context, (tx) =>
    assertInteractivePrivilege(tx, context, 'connection.manage'),
  );
  return runIdempotent(
    database,
    context,
    {
      key,
      requestHash: requestHash(['POST', 'connections', JSON.stringify(rest), String(!!secret)]),
    },
    async (joined) => {
      // Its own transaction, on the plain handle, and only once this key is known to be new, so a
      // repeated request does not seal a second copy.
      const sealed = secret
        ? await storeSecret(database, context, {
            publicKeyPem: sealingKey(),
            purpose: entry.manifest.credential.purpose,
            plaintext: secret,
          })
        : null;
      return createConnection(joined, context, {
        connectorType: entry.manifest.type,
        displayName: body.display_name,
        config: config.data,
        credentialSecretId: sealed?.secretRef ?? null,
      });
    },
    (row) => ({ status: 201, body: connectionDto(row) }),
  );
}

/**
 * Makes a callback address. The token and the signing secret are generated here, shown to this caller,
 * and kept only as a hash and a sealed value. The secret's UTF-8 bytes are the key the sender signs with.
 */
export async function addWebhookEndpoint(
  database: AppDatabase,
  context: TenantContext,
  connectionId: string,
): Promise<CreatedEndpointDto> {
  assertManagesConnections(context);
  assertConnectorsEnabled();
  const connection = await getConnection(database, context, connectionId);
  if (connection.state !== 'active') throw new AppError('CONNECTION_NOT_ACTIVE');
  const declared = manifestOf(connection.connectorType)?.capabilities.webhooks?.scheme;
  // A tenant's endpoint uses the tenant scheme only. Checkout schemes belong to the deployment's own
  // billing addresses, which an operator command creates (ADR-032 D4a).
  const scheme = SIGNATURE_SCHEMES.find((value) => value === declared);
  if (!scheme) throw new AppError('INVALID_INPUT');
  const signingSecret = randomBytes(32).toString('base64url');
  const { secretRef } = await storeSecret(database, context, {
    publicKeyPem: sealingKey(),
    purpose: SECRET_PURPOSE_WEBHOOK_SIGNING,
    plaintext: signingSecret,
  });
  const { endpointId, token } = await createWebhookEndpoint(database, context, {
    connectionId,
    signingSecretId: secretRef,
    signatureScheme: scheme,
  });
  return {
    id: endpointId,
    url: `${getRuntime().config.publicUrl}/api/webhooks/${encodeURIComponent(token)}`,
    signing_secret: signingSecret,
    signature_scheme: scheme,
  };
}

/** Proposes an email. The sender comes from the connection, here on the server, and is frozen. */
export function proposeEmail(
  database: AppDatabase,
  context: TenantContext,
  workUnitId: string,
  body: ProposeEmailActionBody,
  key: string,
): Promise<IdempotentOutcome> {
  assertConnectorsEnabled();
  return runIdempotent(
    database,
    context,
    {
      key,
      requestHash: requestHash(['POST', 'external-actions', workUnitId, JSON.stringify(body)]),
    },
    async (joined) =>
      proposeExternalAction(joined, context, {
        workUnitId,
        connectionId: body.connection_id,
        toolName: EMAIL_SEND_TOOL,
        toolVersion: EMAIL_SEND_VERSION,
        payload: await emailPayloadFromConnection(
          database,
          context,
          body.connection_id,
          body.email,
        ),
        approverMembershipId: body.approver_membership_id,
      }),
    (row) => ({ status: 201, body: proposedDto(row) }),
  );
}

export async function reviseEmail(
  database: AppDatabase,
  context: TenantContext,
  externalActionId: string,
  expectedVersion: number,
  body: ReviseEmailActionBody,
) {
  assertConnectorsEnabled();
  return reviseExternalAction(database, context, {
    externalActionId,
    expectedVersion,
    payload: await emailPayloadForRevision(database, context, externalActionId, body.email),
    approverMembershipId: body.approver_membership_id,
  });
}

export function askAgain(
  database: AppDatabase,
  context: TenantContext,
  externalActionId: string,
  approverMembershipId: string,
) {
  assertConnectorsEnabled();
  return retryExternalAction(database, context, { externalActionId, approverMembershipId });
}

export const proposedDto = (row: ProposedExternalAction): ProposedDto => ({
  id: row.externalActionId,
  approval_id: row.approvalId,
  request_hash: row.requestHash,
  // Every email needs an approval, so a new one is always waiting for it.
  status: 'awaiting_approval',
});

export function connectionDto(row: ConnectionView): ConnectionDto {
  return {
    id: row.id,
    connector_type: row.connectorType,
    display_name: row.displayName,
    state: row.state,
    has_credential: row.hasCredential,
    last_error_code: row.lastErrorCode,
    version: row.version,
    created_at: row.createdAt.toISOString(),
  };
}

export function externalActionSummaryDto(row: ExternalActionSummary): ExternalActionSummaryDto {
  return {
    id: row.id,
    work_unit_id: row.workUnitId,
    work_title: row.workTitle,
    tool_name: row.toolName,
    status: row.status,
    status_reason: row.statusReason,
    version: row.version,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

export function externalActionDto(row: ExternalActionDetail): ExternalActionDto {
  return {
    ...externalActionSummaryDto(row),
    connection_name: row.connectionName,
    payload: row.payload as ExternalActionDto['payload'],
    request_hash: row.requestHash,
    approval_id: row.approvalId,
    external_id: row.externalId,
    supersedes_id: row.supersedesId,
    retry_of_id: row.retryOfId,
    attempt_count: row.attemptCount,
    receipts: row.receipts.map((receipt) => ({
      outcome: receipt.outcome,
      basis: receipt.basis,
      code: receipt.code,
      provider_status: receipt.providerStatus,
      external_id: receipt.externalId,
      actor_name: receipt.actorName,
      recorded_at: receipt.recordedAt.toISOString(),
    })),
    resolution: row.resolution,
    resolution_reason: row.resolutionReason,
    resolved_by_name: row.resolvedByName,
    can_resolve: row.canResolve,
    can_retry: row.canRetry,
  };
}
