// ADR-073 D2, D3 and 0931: changing the workers' sealing key, as the real roles. Generated keys and data only.
// Written for CI's database run; it has not been run here. Each company's secrets and webhook signing secrets
// go under the new key, one company at a time; the old key's use can be counted across companies and nothing
// else can be read that way; and no one but the platform worker may change which key wraps a webhook's secret.
import { generateKeyPairSync } from 'node:crypto';
import { createWebhookSubscription } from '@ensemus/application/api-keys-and-webhooks';
import { openAppDatabase, withTenantTx, type TenantContext } from '@ensemus/database';
import { openSecretsDatabase, rewrapSecret, sealingKeyUse } from '@ensemus/database/secrets';
import { createServiceContext } from '@ensemus/database/service';
import { WEBHOOK_SIGNING_PURPOSE } from '@ensemus/domain/outgoing-webhooks';
import {
  FileKeyProvider,
  openSealed,
  rewrapForActiveKey,
  rotateWebhookSecrets,
  SecretBroker,
} from '@ensemus/secrets/broker';
import { sealSecret, storeSecret } from '@ensemus/secrets/seal';
import { sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { inFixtureTenant } from '../helpers/fixture-tenant';
import { makeTwoTenants } from '../helpers/product';
import { secret, urls } from '../helpers/stack';

describe('changing the sealing key', () => {
  const next = generateKeyPairSync('rsa', {
    modulusLength: 3072,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const publicKeyPem = secret('sealing_public_key.pem');
  const both = new FileKeyProvider([next.privateKey, secret('sealing_private_key.pem')]);
  const onlyNew = new FileKeyProvider([next.privateKey]);
  const onlyOld = new FileKeyProvider([secret('sealing_private_key.pem')]);
  const su = new pg.Client({ connectionString: urls.superuser() });
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let secretsDb: ReturnType<typeof openSecretsDatabase>;
  let owners: { a: TenantContext; b: TenantContext };
  let hook: { id: string; signingSecret: string };

  const webhook = (owner: TenantContext) =>
    createWebhookSubscription(
      web.db,
      owner,
      { name: 'Orders', url: 'https://hooks.example.com/x', eventTypes: ['work.created'] },
      (input) => sealSecret({ ...input, publicKeyPem }),
    );
  const usedBy = async (organizationId: string, keyId: string) =>
    (await sealingKeyUse(secretsDb.db))
      .filter((row) => row.organizationId === organizationId && row.keyId === keyId)
      .map(({ place, count }) => `${place} ${count}`)
      .sort();

  beforeAll(async () => {
    await su.connect();
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    secretsDb = openSecretsDatabase(urls.secrets());
    const people = await makeTwoTenants(web.db);
    owners = { a: people.a.owner.context, b: people.b.owner.context };
    hook = await webhook(owners.a);
    await webhook(owners.b);
  });
  afterAll(async () => {
    await su.end();
    await secretsDb?.close();
    await worker?.close();
    await web?.close();
  });

  it('moves one company and leaves the other, and the new key alone then opens it', async () => {
    const value = { publicKeyPem, purpose: 'model.api_key', plaintext: 'generated-value' };
    const { secretRef } = await storeSecret(web.db, owners.a, value);
    await storeSecret(web.db, owners.b, value);
    const a = owners.a.organizationId;
    const b = owners.b.organizationId;
    expect(await usedBy(a, onlyOld.activeKeyId)).toEqual(['secrets 1', 'webhooks 1']);

    const broker = new SecretBroker(secretsDb.db, both);
    expect(await broker.rotateTenant(a)).toEqual({ resealed: 1, failed: 0 });
    const service = createServiceContext(a);
    const rotate = () => rotateWebhookSecrets(worker.db, both, service, WEBHOOK_SIGNING_PURPOSE);
    expect(await rotate()).toEqual({ resealed: 1, failed: 0 });
    expect(await rotate()).toEqual({ resealed: 0, failed: 0 });

    expect(await usedBy(a, onlyOld.activeKeyId)).toEqual([]);
    expect(await usedBy(a, onlyNew.activeKeyId)).toEqual(['secrets 1', 'webhooks 1']);
    expect(await usedBy(b, onlyOld.activeKeyId)).toEqual(['secrets 1', 'webhooks 1']);
    await new SecretBroker(secretsDb.db, onlyNew).withSecret(
      { organizationId: a, secretId: secretRef, purpose: value.purpose },
      async (opened) => expect(opened.toString()).toBe(value.plaintext),
    );
    const { rows } = await su.query('select * from work.webhook_subscriptions where id=$1', [
      hook.id,
    ]);
    const row = rows[0];
    const opened = openSealed(
      onlyNew,
      {
        keyId: row.signing_key_id,
        wrappedKey: row.signing_wrapped_key,
        iv: row.signing_iv,
        ciphertext: row.signing_ciphertext,
        authTag: row.signing_auth_tag,
      },
      { organizationId: a, secretId: hook.id, purpose: WEBHOOK_SIGNING_PURPOSE },
    );
    expect(opened.toString()).toBe(hook.signingSecret);
  });

  it('leaves the old seal in place when the new one was never written', async () => {
    const { secretRef } = await storeSecret(web.db, owners.b, {
      publicKeyPem,
      purpose: 'model.api_key',
      plaintext: 'still-here',
    });
    const b = owners.b.organizationId;
    await expect(
      rewrapSecret(secretsDb.db, b, secretRef, (row) => {
        rewrapForActiveKey(both, row, {
          organizationId: b,
          secretId: secretRef,
          purpose: row.purpose,
        });
        throw new Error('STOPPED_HALF_WAY');
      }),
    ).rejects.toThrow();
    await new SecretBroker(secretsDb.db, onlyOld).withSecret(
      { organizationId: b, secretId: secretRef, purpose: 'model.api_key' },
      async (opened) => expect(opened.toString()).toBe('still-here'),
    );
  });

  it('lets nobody else change which key wraps a webhook’s secret, or the worker change more', async () => {
    const change = sql`update work.webhook_subscriptions set signing_key_id=${'f'.repeat(32)},
      signing_wrapped_key=${Buffer.alloc(384, 1)} where id=${hook.id}`;
    const refused = (work: Promise<unknown>) =>
      expect(work).rejects.toSatisfy(
        (error: { code?: string; cause?: { code?: string } }) =>
          (error.cause?.code ?? error.code) === '42501',
      );
    await refused(withTenantTx(web.db, owners.a, (tx) => tx.execute(change)));
    const service = createServiceContext(owners.a.organizationId);
    await refused(
      withTenantTx(worker.db, service, (tx) =>
        tx.execute(sql`update work.webhook_subscriptions set signing_iv=${Buffer.alloc(12, 1)}
          where id=${hook.id}`),
      ),
    );
    // One without the other, or together with something else the worker may change.
    for (const set of [
      sql`signing_key_id=${'f'.repeat(32)}`,
      sql`signing_wrapped_key=${Buffer.alloc(384, 1)}`,
      sql`signing_key_id=${'f'.repeat(32)}, signing_wrapped_key=${Buffer.alloc(384, 1)}, status='paused'`,
    ])
      await refused(
        withTenantTx(worker.db, service, (tx) =>
          tx.execute(sql`update work.webhook_subscriptions set ${set} where id=${hook.id}`),
        ),
      );
    // Even a superuser's change is refused, because it is not the worker's.
    await expect(
      inFixtureTenant(su, owners.a.organizationId, () =>
        su.query(
          `update work.webhook_subscriptions set signing_key_id=$1,signing_wrapped_key=$2 where id=$3`,
          ['f'.repeat(32), Buffer.alloc(384, 1), hook.id],
        ),
      ),
    ).rejects.toMatchObject({ code: '42501' });
  });

  it('answers the count to the broker’s login only, with nothing sealed in it', async () => {
    const { rows } = await su.query<{ role: string }>(
      `select rolname as role from pg_roles where rolname like 'ensemus\\_%'
        and has_function_privilege(rolname,'secrets.sealing_key_use()','EXECUTE') order by 1`,
    );
    expect(rows.map((row) => row.role)).toEqual(['ensemus_migrator', 'ensemus_secrets']);
    const answer = await secretsDb.db.execute(sql`select * from secrets.sealing_key_use()`);
    expect(Object.keys(answer.rows[0]!).sort()).toEqual([
      'held',
      'key_id',
      'needed_until',
      'organization_id',
      'place',
    ]);
    // The policies that let the function read open nothing to the login that calls it.
    const direct = await secretsDb.db.execute(
      sql`select count(*)::int as n from secrets.sealed_secrets`,
    );
    expect(direct.rows[0]).toEqual({ n: 0 });
  });
});
