import 'server-only';
import { createRestoreGate, withInvitationRegistration } from '@ensemus/application';
import { withRawKnowledgeObjects } from '@ensemus/application/knowledge/raw-objects';
import {
  authorizeSsoIdentity,
  completeSsoSignIn,
  isSsoPrimaryCurrent,
} from '@ensemus/application/sso';
import { createAuth } from '@ensemus/auth';
import { loadSignInProvider, loadWebConfig, readSecret } from '@ensemus/config';
import { openAppDatabase } from '@ensemus/database';
import { sealSecret } from '@ensemus/secrets/seal';
import { S3ObjectStore } from '@ensemus/storage';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { nextCookies } from 'better-auth/next-js';

/**
 * Seals a link in an email to the mail worker's key (0571). Only where the mail worker runs: without it,
 * nothing queues mail, so nothing is promised that no worker will send.
 */
function loadMailSealer(enabled: boolean) {
  if (!enabled) return null;
  const publicKeyPem = readSecret('SECRET_SEALING_PUBLIC_KEY');
  return (input: {
    organizationId: string;
    secretId: string;
    purpose: string;
    plaintext: string;
  }) => sealSecret({ ...input, publicKeyPem });
}

/** Seals a webhook's signing secret to the workers' key (0919). Read when one is made, as for a connection. */
export const sealSigningSecret = (input: {
  organizationId: string;
  secretId: string;
  purpose: string;
  plaintext: string;
}) => sealSecret({ ...input, publicKeyPem: readSecret('SECRET_SEALING_PUBLIC_KEY') });

function build() {
  const config = loadWebConfig();
  const provider = loadSignInProvider();
  const app = openAppDatabase(readSecret('DATABASE_URL_APP')).db;
  const sealMailLink = loadMailSealer(config.mailEnabled);
  const {
    auth,
    mfa,
    sso,
    redeemSetupToken,
    registerInvitedAccount,
    submitCredentials,
    readInteractiveSession,
    endSessions,
    language,
    account,
  } = createAuth({
    databaseUrl: readSecret('DATABASE_URL_AUTH'),
    secret: readSecret('AUTH_SECRET'),
    baseURL: config.publicUrl,
    allowSignup: config.allowSignup,
    withInvitationRegistration: (input, create) => withInvitationRegistration(app, input, create),
    ...(provider ? { oidc: provider.oidc } : {}),
    sso: {
      authorizeIdentity: (input) => authorizeSsoIdentity(app, input),
      completeIdentity: async (input) => (await completeSsoSignIn(app, input)).outcome,
      currentPrimary: (input) => isSsoPrimaryCurrent(app, input),
    },
    plugins: [nextCookies()],
    ...(sealMailLink ? { mail: { seal: sealMailLink } } : {}),
  });
  return {
    config,
    auth,
    mfa,
    sso,
    redeemSetupToken,
    registerInvitedAccount,
    submitCredentials,
    readInteractiveSession,
    endSessions,
    /** The language a person chose, kept with them for their emails and their next browser (ADR-075). */
    language,
    /** The one provider set up for the whole deployment, for its button on the sign-in page. */
    signInProvider: provider ? { id: provider.oidc.providerId, name: provider.name } : null,
    /** Password reset, email verification and change, through Better Auth's router (0571). */
    account,
    /** For an invitation's email. Null where the mail worker does not run. */
    invitationMail: sealMailLink ? { seal: sealMailLink, publicUrl: config.publicUrl } : null,
    app,
    log: createLogger('web'),
  };
}

let runtime: ReturnType<typeof build> | undefined;

function buildStore() {
  const native = new S3ObjectStore({
    endpoint: process.env.OBJECT_STORAGE_ENDPOINT ?? 'http://objects:8333',
    bucket: process.env.OBJECT_STORAGE_BUCKET ?? 'ensemus',
    accessKey: readSecret('OBJECT_STORAGE_ACCESS_KEY'),
    secretKey: readSecret('OBJECT_STORAGE_SECRET_KEY'),
  });
  return withRawKnowledgeObjects({ database: getRuntime().app, store: native });
}
let store: ReturnType<typeof buildStore> | undefined;

/** Object storage for artifacts. Bytes only ever pass through permission-checked services. */
export function getStore() {
  store ??= buildStore();
  return store;
}

/**
 * One request to the store during a check. A check can take several, but nobody waits for all of them:
 * the gate has its own limit on how long a request waits for a check, and answers from the last result
 * once one has failed.
 */
const GATE_REQUEST_MS = 2_000;
let restoreGate: ReturnType<typeof createRestoreGate> | undefined;

/** Refuses a tenant while its database is behind the tombstone ledger (ADR-026). */
export function getRestoreGate() {
  if (!restoreGate) {
    const { app, log } = getRuntime();
    restoreGate = createRestoreGate({
      database: app,
      store: new S3ObjectStore({
        endpoint: process.env.OBJECT_STORAGE_ENDPOINT ?? 'http://objects:8333',
        bucket: process.env.OBJECT_STORAGE_BUCKET ?? 'ensemus',
        accessKey: readSecret('OBJECT_STORAGE_ACCESS_KEY'),
        secretKey: readSecret('OBJECT_STORAGE_SECRET_KEY'),
        requestTimeoutMs: GATE_REQUEST_MS,
        maxAttempts: 1,
      }),
      onCheckFailed: (error) =>
        log.warn('restore_gate.check_failed', { errorCode: errorCode(error) }),
      onClosed: (organizationId, count) =>
        log.error('restore_gate.closed', { organizationId, count }),
    });
  }
  return restoreGate;
}

/** Built on first use, so building the image needs no secrets and contains none. */
export function getRuntime() {
  runtime ??= build();
  return runtime;
}
