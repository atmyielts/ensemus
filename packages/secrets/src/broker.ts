// Workers only (lint blocks this from the web tier). The private key lives here and nowhere else.
import {
  constants,
  createDecipheriv,
  createHash,
  createPublicKey,
  privateDecrypt,
  publicEncrypt,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import {
  webhookSubscriptions,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import {
  listLiveSecretsByPurpose,
  listSecretsNotUnder,
  readSealedSecret,
  resealSecret,
  revokeSecret,
  rewrapSecret,
  type openSecretsDatabase,
  type ResealedFields,
} from '@ensemus/database/secrets';
import { and, eq, isNotNull, ne } from 'drizzle-orm';
import { additionalData, encryptBound, keyIdOf } from './format';

export class SecretUnavailable extends Error {
  override name = 'SecretUnavailable';
  constructor() {
    // Never says why: missing, revoked and tampered look the same to a caller.
    super('Secret is not available');
  }
}

/** Where key-encryption keys come from. A KMS or vault adapter implements the same port. */
export interface KeyProvider {
  readonly activeKeyId: string;
  unwrap(keyId: string, wrappedKey: Buffer): Buffer;
  wrapWithActiveKey(dataKey: Buffer): Buffer;
}

/** Keys from mounted PEM files. The first is active; the rest stay readable during rotation. */
export class FileKeyProvider implements KeyProvider {
  readonly activeKeyId: string;
  readonly #keys = new Map<string, string>();
  readonly #activePublicKey: string;

  constructor(privateKeyPems: [string, ...string[]]) {
    for (const pem of privateKeyPems) {
      const publicPem = createPublicKey(pem).export({ type: 'spki', format: 'pem' }).toString();
      this.#keys.set(keyIdOf(publicPem), pem);
    }
    this.#activePublicKey = createPublicKey(privateKeyPems[0])
      .export({ type: 'spki', format: 'pem' })
      .toString();
    this.activeKeyId = keyIdOf(this.#activePublicKey);
  }

  unwrap(keyId: string, wrappedKey: Buffer): Buffer {
    const key = this.#keys.get(keyId);
    if (!key) throw new SecretUnavailable();
    return privateDecrypt(
      { key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
      wrappedKey,
    );
  }

  wrapWithActiveKey(dataKey: Buffer): Buffer {
    return publicEncrypt(
      { key: this.#activePublicKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
      dataKey,
    );
  }
}

type SealedFields = {
  keyId: string;
  wrappedKey: Buffer;
  iv: Buffer;
  ciphertext: Buffer;
  authTag: Buffer;
};

/** Opens a sealed value. Any tampering, or the wrong tenant or purpose, fails the same way. */
export function openSealed(
  provider: KeyProvider,
  sealed: SealedFields,
  binding: { organizationId: string; secretId: string; purpose: string },
): Buffer {
  let dataKey: Buffer | undefined;
  try {
    dataKey = provider.unwrap(sealed.keyId, sealed.wrappedKey);
    const decipher = createDecipheriv('aes-256-gcm', dataKey, sealed.iv);
    decipher.setAAD(additionalData(binding.organizationId, binding.secretId, binding.purpose));
    decipher.setAuthTag(sealed.authTag);
    return Buffer.concat([decipher.update(sealed.ciphertext), decipher.final()]);
  } catch {
    throw new SecretUnavailable();
  } finally {
    dataKey?.fill(0);
  }
}

/**
 * The one purpose whose value may be replaced in place, because providers rotate refresh tokens (0562).
 * The database refuses any other with EN124; this refuses it first, as a read of a missing secret would.
 */
export const RESEALABLE_PURPOSE = 'connector_credential';

/**
 * The new seal for a rotated secret, or null when the value sealed now is not the one the caller started
 * from. The caller names what it read by its SHA-256, so a refresh that lost a race to another refresh
 * never overwrites the newer token with its own. The new seal has a fresh data key under the active key,
 * as `sealSecret` makes, and the same tenant, ID and purpose in its additional data, which is what lets it
 * keep the row's ID. A row that will not open throws, as a read would.
 */
export function resealIfCurrent(
  provider: KeyProvider,
  row: SealedFields & { purpose: string },
  binding: { organizationId: string; secretId: string; purpose: string },
  expectedSha256: string,
  replacement: Buffer,
): ResealedFields | null {
  if (binding.purpose !== RESEALABLE_PURPOSE || row.purpose !== binding.purpose) {
    throw new SecretUnavailable();
  }
  const current = openSealed(provider, row, binding);
  try {
    if (!/^[0-9a-f]{64}$/.test(expectedSha256)) return null;
    const digest = createHash('sha256').update(current).digest();
    if (!timingSafeEqual(digest, Buffer.from(expectedSha256, 'hex'))) return null;
  } finally {
    current.fill(0);
  }
  const dataKey = randomBytes(32);
  try {
    return {
      keyId: provider.activeKeyId,
      wrappedKey: provider.wrapWithActiveKey(dataKey),
      ...encryptBound(dataKey, binding, replacement),
    };
  } finally {
    dataKey.fill(0);
  }
}

/**
 * The same value's data key under the active key, or null when it is there already. The value is opened with
 * the key it has, then opened again as it would be stored, and the two compared, before anything is answered:
 * a caller that only writes what this returns can never replace a seal that opens with one that does not.
 */
export function rewrapForActiveKey(
  provider: KeyProvider,
  sealed: SealedFields,
  binding: { organizationId: string; secretId: string; purpose: string },
): Pick<SealedFields, 'keyId' | 'wrappedKey'> | null {
  if (sealed.keyId === provider.activeKeyId) return null;
  const before = openSealed(provider, sealed, binding);
  let dataKey: Buffer | undefined;
  let after: Buffer | undefined;
  try {
    dataKey = provider.unwrap(sealed.keyId, sealed.wrappedKey);
    const next = {
      keyId: provider.activeKeyId,
      wrappedKey: provider.wrapWithActiveKey(dataKey),
    };
    const { iv, ciphertext, authTag } = sealed;
    after = openSealed(provider, { ...next, iv, ciphertext, authTag }, binding);
    if (after.length !== before.length || !timingSafeEqual(after, before))
      throw new SecretUnavailable();
    return next;
  } catch {
    throw new SecretUnavailable();
  } finally {
    before.fill(0);
    dataKey?.fill(0);
    after?.fill(0);
  }
}

/** How many were put under the active key, and how many would not open and were left as they are. */
export type ResealCounts = { resealed: number; failed: number };

/**
 * The same for a company's webhook signing secrets, which are sealed in their own rows (0919) and belong to
 * the platform worker's login. The database lets that login change these two columns and nothing with them
 * (0931).
 */
export async function rotateWebhookSecrets(
  database: AppDatabase,
  provider: KeyProvider,
  service: TenantContext,
  purpose: string,
): Promise<ResealCounts> {
  const counts = { resealed: 0, failed: 0 };
  const rows = await withTenantTx(database, service, (tx) =>
    tx
      .select({ id: webhookSubscriptions.id })
      .from(webhookSubscriptions)
      .where(
        and(
          isNotNull(webhookSubscriptions.signingKeyId),
          ne(webhookSubscriptions.signingKeyId, provider.activeKeyId),
        ),
      ),
  );
  for (const { id } of rows) {
    try {
      const stored = await withTenantTx(database, service, async (tx) => {
        const [row] = await tx
          .select({
            keyId: webhookSubscriptions.signingKeyId,
            wrappedKey: webhookSubscriptions.signingWrappedKey,
            iv: webhookSubscriptions.signingIv,
            ciphertext: webhookSubscriptions.signingCiphertext,
            authTag: webhookSubscriptions.signingAuthTag,
          })
          .from(webhookSubscriptions)
          .where(eq(webhookSubscriptions.id, id))
          .for('update');
        if (!row) return false;
        const { keyId, wrappedKey, iv, ciphertext, authTag } = row;
        if (!keyId || !wrappedKey || !iv || !ciphertext || !authTag) return false;
        const next = rewrapForActiveKey(
          provider,
          { keyId, wrappedKey, iv, ciphertext, authTag },
          { organizationId: service.organizationId, secretId: id, purpose },
        );
        if (!next) return false;
        await tx
          .update(webhookSubscriptions)
          .set({ signingKeyId: next.keyId, signingWrappedKey: next.wrappedKey })
          .where(eq(webhookSubscriptions.id, id));
        return true;
      });
      if (stored) counts.resealed += 1;
    } catch (error) {
      if (!(error instanceof SecretUnavailable)) throw error;
      counts.failed += 1;
    }
  }
  return counts;
}

type SecretsDb = ReturnType<typeof openSecretsDatabase>['db'];

export class SecretBroker {
  readonly #db: SecretsDb;
  readonly #provider: KeyProvider;

  constructor(db: SecretsDb, provider: KeyProvider) {
    this.#db = db;
    this.#provider = provider;
  }

  /**
   * Lends a secret to `use` and wipes the buffer afterwards. There is deliberately no method that
   * returns a secret, so it cannot end up in a prompt, a trace or a workflow payload by accident.
   */
  async withSecret<T>(
    binding: { organizationId: string; secretId: string; purpose: string },
    use: (secret: Buffer) => Promise<T>,
  ): Promise<T> {
    const row = await readSealedSecret(this.#db, binding.organizationId, binding.secretId);
    if (!row || row.purpose !== binding.purpose) throw new SecretUnavailable();
    const secret = openSealed(this.#provider, row, binding);
    try {
      return await use(secret);
    } finally {
      secret.fill(0);
    }
  }

  /**
   * Replaces a connector credential's value after the provider rotated it (0562). 'stale' when the value
   * sealed now is not the one the caller read, and nothing is written. A secret that is gone, revoked,
   * of another purpose than the binding names, or of any purpose but a connector credential throws, as
   * reading a missing one would. `replacement` stays the caller's to wipe.
   */
  async reseal(
    binding: { organizationId: string; secretId: string; purpose: string },
    expectedSha256: string,
    replacement: Buffer,
  ): Promise<'stored' | 'stale'> {
    if (binding.purpose !== RESEALABLE_PURPOSE) throw new SecretUnavailable();
    const result = await resealSecret(this.#db, binding, (row) =>
      resealIfCurrent(this.#provider, row, binding, expectedSha256, replacement),
    );
    if (result === 'missing') throw new SecretUnavailable();
    return result;
  }

  revoke(organizationId: string, secretId: string) {
    return revokeSecret(this.#db, organizationId, secretId);
  }

  /** The tenant's live sealed values of these purposes, by ID, purpose and age. Never a value. */
  listLive(organizationId: string, purposes: readonly string[]) {
    return listLiveSecretsByPurpose(this.#db, organizationId, purposes);
  }

  /**
   * Puts every live secret of a tenant under the active key. Ciphertext is untouched. Each is its own short
   * transaction, so an interruption leaves some done and the rest as they were, and a second run carries on.
   * One that will not open is counted and left exactly as it is.
   */
  async rotateTenant(organizationId: string): Promise<ResealCounts> {
    const counts = { resealed: 0, failed: 0 };
    const ids = await listSecretsNotUnder(this.#db, organizationId, this.#provider.activeKeyId);
    for (const secretId of ids) {
      try {
        const outcome = await rewrapSecret(this.#db, organizationId, secretId, (row) =>
          rewrapForActiveKey(this.#provider, row, {
            organizationId,
            secretId,
            purpose: row.purpose,
          }),
        );
        if (outcome === 'stored') counts.resealed += 1;
      } catch (error) {
        if (!(error instanceof SecretUnavailable)) throw error;
        counts.failed += 1;
      }
    }
    return counts;
  }
}
