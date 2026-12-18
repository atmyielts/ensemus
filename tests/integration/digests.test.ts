// ADR-063 and 0909: personal digests, as the real roles. Generated data only. Written for CI's database run;
// it has not been run here. A person changes only their own; a chat must be their own; another company's
// pass sends nothing.
import { createHash, randomUUID } from 'node:crypto';
import { AppError, createWorkUnit } from '@ensemus/application';
import { removeAlertChannel, startTelegramLink } from '@ensemus/application/alert-channels';
import { listMyDigests, runDigests, saveMyDigest } from '@ensemus/application/digests';
import {
  digestSubscriptions,
  openAppDatabase,
  telegramOutbox,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import {
  activateTelegramChannel,
  gatherTelegramReplies,
  openAlertDatabase,
} from '@ensemus/database/alerts';
import { createServiceContext } from '@ensemus/database/service';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('digests', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  it('is each person’s own', async () => {
    await saveMyDigest(web.db, member, {
      channel: 'email',
      frequency: 'daily',
      hour: 8,
      timeZone: 'Asia/Tashkent',
    });
    expect(await listMyDigests(web.db, owner)).toEqual([]);
    expect(
      await withTenantTx(web.db, people.b.owner.context, (tx) =>
        tx.select().from(digestSubscriptions),
      ),
    ).toEqual([]);
    await expect(
      saveMyDigest(web.db, member, {
        channel: 'telegram',
        alertChannelId: randomUUID(),
        frequency: 'daily',
        hour: 8,
        timeZone: 'Asia/Tashkent',
      }),
    ).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND',
    );
  });

  it('is sent once when due, and never by another company’s pass', async () => {
    const later = new Date(Date.now() + 2 * 86_400_000);
    expect(await runDigests(worker.db, createServiceContext(people.b.organizationId), later)).toBe(
      0,
    );
    expect(await runDigests(worker.db, createServiceContext(people.a.organizationId), later)).toBe(
      1,
    );
    expect(await runDigests(worker.db, createServiceContext(people.a.organizationId), later)).toBe(
      0,
    );
  });

  it('counts what waits for its own person', async () => {
    const mailer = openAlertDatabase(urls.mailer());
    try {
      const { channel, code } = await startTelegramLink(web.db, owner);
      const sha = createHash('sha256').update(code).digest('hex');
      expect(await activateTelegramChannel(mailer.db, sha, String(Date.now() + 1).slice(-12))).toBe(
        true,
      );
      const dueAt = new Date(Date.now() - 86_400_000);
      await createWorkUnit(web.db, owner, { title: 'Generated overdue', dueAt });
      await createWorkUnit(web.db, member, { title: 'Generated, someone else’s', dueAt });
      await saveMyDigest(web.db, owner, {
        channel: 'telegram',
        alertChannelId: channel.id,
        frequency: 'daily',
        hour: 8,
        timeZone: 'Asia/Tashkent',
      });
      const service = createServiceContext(people.a.organizationId);
      await runDigests(worker.db, service, new Date(Date.now() + 2 * 86_400_000));
      const sent = await withTenantTx(worker.db, service, (tx) => tx.select().from(telegramOutbox));
      expect(sent).toHaveLength(1);
      expect(sent[0]?.channelId).toBe(channel.id);
      expect(sent[0]?.body).toContain('1 piece of your work overdue');
      // A chat unlinked before it goes gets nothing: the sender is given no address for it.
      await removeAlertChannel(web.db, owner, channel.id);
      const waiting = (await gatherTelegramReplies(mailer.db, 1000)).filter(
        (reply) => reply.id === sent[0]!.id,
      );
      expect(waiting).toEqual([expect.objectContaining({ chatId: null })]);
    } finally {
      await mailer.close();
    }
  });
});
