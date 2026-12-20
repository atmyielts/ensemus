// ADR-044 and 0862: Telegram and phone alerts, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here.
import { createHash, randomUUID } from 'node:crypto';
import { AppError, notify } from '@ensemus/application';
import {
  addPushChannel,
  listMyAlertChannels,
  removeAlertChannel,
  startTelegramLink,
} from '@ensemus/application/alert-channels';
import {
  alertChannels,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import {
  activateTelegramChannel,
  claimAlert,
  gatherDueAlerts,
  openAlertDatabase,
  recordAlertOutcome,
} from '@ensemus/database/alerts';
import { MAX_ALERT_CHANNELS } from '@ensemus/domain/alerts';
import { eq, sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const sha = (code: string) => createHash('sha256').update(code).digest('hex');
const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );
const pushKeys = { p256dh: `B${'a'.repeat(86)}`, auth: 'b'.repeat(22) };

describe('alert channels', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let mailer: ReturnType<typeof openAlertDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    mailer = openAlertDatabase(urls.mailer());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await mailer?.close();
    await web?.close();
  });

  /** Runs as the superuser with triggers off: time travel, which no role can do. */
  const travel = async (statement: string, values: unknown[]) => {
    const client = new pg.Client({ connectionString: urls.superuser() });
    await client.connect();
    try {
      await client.query('begin');
      await client.query("set local session_replication_role = 'replica'");
      await client.query(statement, values);
      await client.query('commit');
    } finally {
      await client.end();
    }
  };
  const linked = async (context: TenantContext) => {
    const { channel, code } = await startTelegramLink(web.db, context);
    expect(await activateTelegramChannel(mailer.db, sha(code), String(Date.now()))).toBe(true);
    return channel.id;
  };

  it('links a Telegram chat once, with a code that works once and only in time', async () => {
    const { channel, code } = await startTelegramLink(web.db, member);
    expect(channel).toMatchObject({ kind: 'telegram', status: 'pending' });
    expect(await activateTelegramChannel(mailer.db, sha('x'.repeat(43)), '42')).toBe(false);
    expect(await activateTelegramChannel(mailer.db, sha(code), '42')).toBe(true);
    expect(await activateTelegramChannel(mailer.db, sha(code), '43')).toBe(false);
    const [listed] = (await listMyAlertChannels(web.db, member)).filter((c) => c.id === channel.id);
    expect(listed).toMatchObject({ status: 'active' });
    expect(listed).not.toHaveProperty('telegramChatId');

    const late = await startTelegramLink(web.db, member);
    await travel(
      "update platform.alert_channels set link_expires_at = now() - interval '1 minute' where id = $1",
      [late.channel.id],
    );
    expect(await activateTelegramChannel(mailer.db, sha(late.code), '44')).toBe(false);
  });

  it('shows each person only their own, in their own company', async () => {
    const id = await linked(member);
    expect((await listMyAlertChannels(web.db, owner)).map((c) => c.id)).not.toContain(id);
    expect((await listMyAlertChannels(web.db, stranger)).map((c) => c.id)).not.toContain(id);
    await refusedWith('NOT_FOUND', removeAlertChannel(web.db, owner, id));
  });

  it('accepts a phone only from the known push services', async () => {
    const phone = await addPushChannel(web.db, member, {
      endpoint: `https://fcm.googleapis.com/fcm/send/${randomUUID()}`,
      keys: pushKeys,
    });
    expect(phone).toMatchObject({ kind: 'web_push', status: 'active' });
    await refusedWith(
      'INVALID_INPUT',
      addPushChannel(web.db, member, { endpoint: 'https://169.254.169.254/x', keys: pushKeys }),
    );
    // The database holds the same line even for a write that skipped the service.
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx.insert(alertChannels).values({
          organizationId: member.organizationId,
          membershipId: member.membershipId,
          kind: 'web_push',
          status: 'active',
          label: 'Generated',
          pushEndpoint: 'https://internal.example.test/x',
          pushP256dh: pushKeys.p256dh,
          pushAuth: pushKeys.auth,
          activatedAt: sql`now()`,
        }),
      ),
    ).rejects.toThrow();
    // Nor can anyone add one in another person's name.
    await expect(
      withTenantTx(web.db, owner, (tx) =>
        tx.insert(alertChannels).values({
          organizationId: owner.organizationId,
          membershipId: member.membershipId,
          kind: 'web_push',
          status: 'active',
          label: 'Generated',
          pushEndpoint: `https://fcm.googleapis.com/fcm/send/${randomUUID()}`,
          pushP256dh: pushKeys.p256dh,
          pushAuth: pushKeys.auth,
          activatedAt: sql`now()`,
        }),
      ),
    ).rejects.toThrow();
  });

  it('never lets the person change where a channel goes', async () => {
    const id = await linked(member);
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx
          .update(alertChannels)
          .set({ status: 'active', label: 'x' })
          .where(eq(alertChannels.id, id)),
      ),
    ).resolves.toBeDefined();
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx.execute(sql`update platform.alert_channels set telegram_chat_id = '1' where id = ${id}`),
      ),
    ).rejects.toThrow();
    await removeAlertChannel(web.db, member, id);
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx.update(alertChannels).set({ status: 'active' }).where(eq(alertChannels.id, id)),
      ),
    ).rejects.toThrow();
  });

  it('sends each new notification to each live channel once, and nothing from before it was added', async () => {
    const id = await linked(member);
    const ref = `work:${randomUUID()}`;
    await withTenantTx(web.db, owner, (tx) =>
      notify(tx, owner, [member.membershipId], 'approval.requested', ref),
    );
    const options = { windowMs: 30 * 60_000, settleMs: 0, limit: 500 };
    const due = (await gatherDueAlerts(mailer.db, options)).filter((item) => item.channelId === id);
    expect(due).toHaveLength(1);
    expect(due[0]).toMatchObject({ notificationKind: 'approval.requested', recipientActive: true });
    expect(due[0]).not.toHaveProperty('targetRef');
    expect(await claimAlert(mailer.db, due[0]!)).toBe(true);
    expect(await claimAlert(mailer.db, due[0]!)).toBe(false);
    await recordAlertOutcome(mailer.db, due[0]!, { status: 'sent' });
    expect(
      (await gatherDueAlerts(mailer.db, options)).filter((item) => item.channelId === id),
    ).toEqual([]);
  });

  it('removes a channel the far end refused, and says why', async () => {
    const id = await linked(member);
    await withTenantTx(web.db, owner, (tx) =>
      notify(tx, owner, [member.membershipId], 'approval.requested', `work:${randomUUID()}`),
    );
    const [item] = (
      await gatherDueAlerts(mailer.db, { windowMs: 30 * 60_000, settleMs: 0, limit: 500 })
    ).filter((entry) => entry.channelId === id);
    expect(await claimAlert(mailer.db, item!)).toBe(true);
    await recordAlertOutcome(mailer.db, item!, { status: 'revoke', code: 'BOT_BLOCKED' });
    const [after] = (await listMyAlertChannels(web.db, member)).filter((c) => c.id === id);
    expect(after).toMatchObject({ status: 'revoked', revokeCode: 'BOT_BLOCKED' });
  });

  it('stops at the limit of live channels for one person', async () => {
    const person = people.a.admin.context;
    for (let i = 0; i < MAX_ALERT_CHANNELS; i += 1) await startTelegramLink(web.db, person);
    await refusedWith('TOO_MANY_ALERT_CHANNELS', startTelegramLink(web.db, person));
  });
});
