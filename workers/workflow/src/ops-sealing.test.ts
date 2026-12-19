import { generateKeyPairSync, randomUUID } from 'node:crypto';
import type { AppDatabase } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { WEBHOOK_SIGNING_PURPOSE } from '@ensemus/domain/outgoing-webhooks';
import { FileKeyProvider, openSealed, rotateWebhookSecrets } from '@ensemus/secrets/broker';
import { sealSecret } from '@ensemus/secrets/seal';
import type { SealingKeyUse } from '@ensemus/database/secrets';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runSealing, sealingCommand, type SealingPorts } from './ops-sealing';
import { hasPreviousSealingKey, loadSealingKeys } from './sealing-keys';

const makeKeys = () =>
  generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
const old = makeKeys();
const next = makeKeys();
const a = randomUUID();
const b = randomUUID();
const NEW_KEY = 'n'.repeat(32);
const OLD_KEY = 'o'.repeat(32);

let lines: string[] = [];
const events = () => lines.map((line) => JSON.parse(line) as Record<string, unknown>);
beforeEach(() => {
  lines = [];
  vi.spyOn(process.stdout, 'write').mockImplementation((line) => (lines.push(String(line)), true));
});
afterEach(() => vi.restoreAllMocks());

describe('the keys a worker opens with (ADR-073 D2)', () => {
  const binding = { organizationId: a, secretId: randomUUID(), purpose: 'model.api_key' };
  const sealedWith = (publicKeyPem: string) =>
    sealSecret({ publicKeyPem, plaintext: 'generated-value', ...binding });

  it('opens what the old key sealed, and seals only with the current one', () => {
    const keys = loadSealingKeys({
      SECRET_SEALING_PRIVATE_KEY: next.privateKey,
      SECRET_SEALING_PREVIOUS_PRIVATE_KEY: old.privateKey,
    });
    expect(openSealed(keys, sealedWith(old.publicKey), binding).toString()).toBe('generated-value');
    expect(keys.activeKeyId).toBe(new FileKeyProvider([next.privateKey]).activeKeyId);
  });

  it('reads an empty old key, which is how Compose passes an unset one, as none', () => {
    const env = {
      SECRET_SEALING_PRIVATE_KEY: next.privateKey,
      SECRET_SEALING_PREVIOUS_PRIVATE_KEY_FILE: '',
    };
    expect(hasPreviousSealingKey(env)).toBe(false);
    expect(() => openSealed(loadSealingKeys(env), sealedWith(old.publicKey), binding)).toThrow();
  });

  it('stops when a named old key cannot be read', () => {
    expect(() =>
      loadSealingKeys({
        SECRET_SEALING_PRIVATE_KEY: next.privateKey,
        SECRET_SEALING_PREVIOUS_PRIVATE_KEY_FILE: '/no/such/key.pem',
      }),
    ).toThrow();
  });
});

describe('ops sealing', () => {
  /** A deployment in memory: how many of each company's secrets the old key still seals. */
  const deployment = (
    under: Record<string, { secrets: number; webhooks: number; stuck?: number }>,
  ) => {
    const mail: SealingKeyUse[] = [];
    const calls: string[] = [];
    const ports: SealingPorts = {
      activeKeyId: NEW_KEY,
      hasPreviousKey: true,
      now: () => 0,
      use: async () => [
        { organizationId: a, place: 'secrets', keyId: NEW_KEY, count: 4, neededUntil: null },
        ...Object.entries(under).flatMap(([organizationId, left]) =>
          (['secrets', 'webhooks'] as const).flatMap((place) =>
            left[place] > 0
              ? [{ organizationId, place, keyId: OLD_KEY, count: left[place], neededUntil: null }]
              : [],
          ),
        ),
        ...mail,
      ],
      recordStart: async (id) => void calls.push(`audit ${id}`),
      resealSecrets: async (id) => {
        calls.push(`secrets ${id}`);
        const left = under[id]!;
        const failed = left.stuck ?? 0;
        const resealed = left.secrets - failed;
        left.secrets = failed;
        return { resealed, failed };
      },
      resealWebhooks: async (id) => {
        calls.push(`webhooks ${id}`);
        const resealed = under[id]!.webhooks;
        under[id]!.webhooks = 0;
        return { resealed, failed: 0 };
      },
    };
    return { ports, calls, mail };
  };

  it('reseals company by company, records each first, and says when the old key is done with', async () => {
    const { ports, calls } = deployment({
      [a]: { secrets: 2, webhooks: 1 },
      [b]: { secrets: 1, webhooks: 0 },
    });
    expect(await runSealing('status', ports)).toBe(1);
    expect(calls).toEqual([]);
    expect(await runSealing('reseal', ports)).toBe(0);
    expect(calls).toEqual(
      [a, b].sort().flatMap((id) => [`audit ${id}`, `secrets ${id}`, `webhooks ${id}`]),
    );
    expect(events()).toContainEqual(
      expect.objectContaining({ event: 'sealing.company_done', organizationId: a, count: 3 }),
    );
    expect(events().at(-1)).toMatchObject({ event: 'sealing.old_key_not_needed' });
    // Again: nothing to do, nothing recorded.
    calls.length = 0;
    expect(await runSealing('reseal', ports)).toBe(0);
    expect(calls).toEqual([]);
  });

  it('carries on after a company that fails, and finishes it on the next run', async () => {
    const { ports } = deployment({
      [a]: { secrets: 1, webhooks: 0 },
      [b]: { secrets: 1, webhooks: 0 },
    });
    const reseal = ports.resealSecrets;
    ports.resealSecrets = async (id) => {
      if (id === a) throw Object.assign(new Error('x'), { code: 'ECONNRESET' });
      return reseal(id);
    };
    expect(await runSealing('reseal', ports)).toBe(1);
    expect(events()).toContainEqual(
      expect.objectContaining({
        event: 'sealing.company_failed',
        organizationId: a,
        errorCode: 'ECONNRESET',
      }),
    );
    expect(events()).toContainEqual(
      expect.objectContaining({ event: 'sealing.company_done', organizationId: b }),
    );
    ports.resealSecrets = reseal;
    expect(await runSealing('reseal', ports)).toBe(0);
  });

  it('never says the old key is done with while a secret would not open', async () => {
    const { ports } = deployment({ [a]: { secrets: 3, webhooks: 0, stuck: 1 } });
    expect(await runSealing('reseal', ports)).toBe(1);
    expect(events()).toContainEqual(
      expect.objectContaining({ event: 'sealing.company_done', count: 2, failed: 1 }),
    );
    expect(events().at(-1)).toMatchObject({ event: 'sealing.old_key_still_needed', count: 1 });
  });

  it('waits for mail already queued, and says for how long', async () => {
    const { ports, mail, calls } = deployment({});
    mail.push({
      organizationId: null,
      place: 'mail',
      keyId: OLD_KEY,
      count: 2,
      neededUntil: new Date(90_000),
    });
    expect(await runSealing('reseal', ports)).toBe(1);
    expect(calls).toEqual([]);
    expect(events()).toContainEqual(
      expect.objectContaining({ event: 'sealing.mail_under_old_key', count: 2, waitSeconds: 90 }),
    );
  });

  it('refuses to start without the old key, and changes nothing', async () => {
    const { ports, calls } = deployment({ [a]: { secrets: 1, webhooks: 0 } });
    ports.hasPreviousKey = false;
    expect(await runSealing('reseal', ports)).toBe(2);
    expect(calls).toEqual([]);
  });

  it('takes one of two commands and nothing else', async () => {
    expect(await sealingCommand([])).toBe(2);
    expect(await sealingCommand(['rotate'])).toBe(2);
    expect(await sealingCommand(['reseal', '--force'])).toBe(2);
  });
});

describe('a webhook’s signing secret', () => {
  const keys = new FileKeyProvider([next.privateKey, old.privateKey]);
  const SECRET = 'g'.repeat(43);
  const row = (id: string, publicKeyPem = old.publicKey) =>
    sealSecret({
      publicKeyPem,
      organizationId: a,
      secretId: id,
      purpose: WEBHOOK_SIGNING_PURPOSE,
      plaintext: SECRET,
    });

  /** Answers the list, then each locked read in turn, and keeps what was written. */
  const databaseWith = (rows: { id: string; sealed: ReturnType<typeof row> }[]) => {
    const written: { signingKeyId: string; signingWrappedKey: Buffer }[] = [];
    let reads = 0;
    const tx = {
      select: () => ({
        from: () => ({
          where: () =>
            Object.assign(Promise.resolve(rows.map(({ id }) => ({ id }))), {
              for: async () => [rows[reads++]!.sealed],
            }),
        }),
      }),
      update: () => ({
        set: (value: (typeof written)[number]) => ({
          where: async () => void written.push(value),
        }),
      }),
      execute: async () => ({ rows: [] }),
    };
    const database = {
      transaction: (_settings: unknown, fn: (value: unknown) => unknown) => fn(tx),
    } as unknown as AppDatabase;
    return { database, written };
  };

  it('opens under the new key alone once resealed, and one that will not open is left as it is', async () => {
    const good = randomUUID();
    const bad = randomUUID();
    const sealed = row(good);
    const broken = row(bad);
    broken.authTag[0]! ^= 0xff;
    const { database, written } = databaseWith([
      { id: bad, sealed: broken },
      { id: good, sealed },
    ]);
    expect(
      await rotateWebhookSecrets(database, keys, createServiceContext(a), WEBHOOK_SIGNING_PURPOSE),
    ).toEqual({ resealed: 1, failed: 1 });
    expect(written).toHaveLength(1);
    const { iv, ciphertext, authTag } = sealed;
    const opened = openSealed(
      new FileKeyProvider([next.privateKey]),
      {
        keyId: written[0]!.signingKeyId,
        wrappedKey: written[0]!.signingWrappedKey,
        iv,
        ciphertext,
        authTag,
      },
      { organizationId: a, secretId: good, purpose: WEBHOOK_SIGNING_PURPOSE },
    );
    expect(opened.toString()).toBe(SECRET);
    expect(lines.join('')).not.toContain(SECRET);
  });
});
