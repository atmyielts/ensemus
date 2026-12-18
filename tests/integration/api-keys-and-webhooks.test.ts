// ADR-057 and 0905: API keys and outgoing webhooks, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here. A key reads only its own company's work, only as its person, and
// stops at once when revoked; the web tier never reads a signing secret; another company sees nothing.
import { randomUUID } from 'node:crypto';
import { AppError, createWorkUnit } from '@ensemus/application';
import {
  createApiKey,
  createWebhookSubscription,
  listWebhookSubscriptions,
  readWorkWithKey,
  revokeApiKey,
} from '@ensemus/application/api-keys-and-webhooks';
import { runOutgoingWebhooks } from '@ensemus/application/outgoing-webhook-pass';
import {
  openAppDatabase,
  webhookSubscriptions,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { verifyDelivery } from '@ensemus/domain/outgoing-webhooks';
import { FileKeyProvider, openSealed } from '@ensemus/secrets/broker';
import { sealSecret } from '@ensemus/secrets/seal';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { secret, unlocked, urls } from '../helpers/stack';

const seal = (input: Parameters<Parameters<typeof createWebhookSubscription>[3]>[0]) =>
  sealSecret({ ...input, publicKeyPem: secret('sealing_public_key.pem') });

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('API keys and webhooks', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  it('a key reads its own company’s work as its person, and nothing once revoked', async () => {
    await refusedWith(
      'FORBIDDEN',
      createApiKey(web.db, member, { name: 'x', membershipId: member.membershipId }),
    );
    const { id, key } = await createApiKey(web.db, owner, {
      name: 'Orders',
      membershipId: owner.membershipId,
    });
    const work = await createWorkUnit(web.db, owner, { title: `Key ${randomUUID().slice(0, 6)}` });
    expect(
      (await readWorkWithKey(web.db, key, people.a.organizationId, work.id, unlocked))?.title,
    ).toBe(work.title);
    expect(
      await readWorkWithKey(web.db, key, people.b.organizationId, work.id, unlocked),
    ).toBeNull();
    expect(
      await readWorkWithKey(
        web.db,
        `${key.slice(0, -1)}x`,
        people.a.organizationId,
        work.id,
        unlocked,
      ),
    ).toBeNull();
    await refusedWith('NOT_FOUND', revokeApiKey(web.db, stranger, id));
    await revokeApiKey(web.db, owner, id);
    expect(
      await readWorkWithKey(web.db, key, people.a.organizationId, work.id, unlocked),
    ).toBeNull();
  });

  it('a webhook is signed with a secret the web tier never reads back', async () => {
    await refusedWith(
      'INVALID_INPUT',
      createWebhookSubscription(
        web.db,
        owner,
        { name: 'x', url: 'https://10.0.0.1/', eventTypes: ['work.created'] },
        seal,
      ),
    );
    const { signingSecret } = await createWebhookSubscription(
      web.db,
      owner,
      {
        name: 'Orders',
        url: 'https://hooks.example.com/ensemus',
        eventTypes: ['work.created'],
      },
      seal,
    );
    await expect(
      withTenantTx(web.db, owner, (tx) => tx.select().from(webhookSubscriptions)),
    ).rejects.toThrow();
    expect(await listWebhookSubscriptions(web.db, stranger)).toEqual([]);
    await createWorkUnit(web.db, owner, { title: 'Hook me' });
    const sent: Array<{ body: string; signature: string }> = [];
    await runOutgoingWebhooks(
      worker.db,
      createServiceContext(people.a.organizationId),
      new Date(Date.now() + 1000),
      {
        send: async (r) => {
          sent.push(r);
          return { status: 'sent', httpStatus: 200 };
        },
        open: (sealed, binding) =>
          openSealed(new FileKeyProvider([secret('sealing_private_key.pem')]), sealed, binding),
      },
    );
    expect(sent.length).toBeGreaterThan(0);
    expect(verifyDelivery(signingSecret, sent[0]!.body, sent[0]!.signature, new Date())).toBe(true);
    expect(sent[0]!.body).not.toContain('Hook me');
  });
});
