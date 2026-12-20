// ADR-052 and 0900: working from Telegram, as the real roles. Generated data only. Written for CI's database
// run; it has not been run here. The refusals matter most: a chat acts only as its own person, only in the
// company it was turned on for, and nobody else, at the web tier or in another tenant, reaches the queue.
import { createHash, randomUUID } from 'node:crypto';
import {
  AppError,
  createWorkUnit,
  getWorkUnit,
  listWorkComments,
  requestApproval,
} from '@ensemus/application';
import { removeAlertChannel, startTelegramLink } from '@ensemus/application/alert-channels';
import { runTelegramCommands } from '@ensemus/application/telegram-commands';
import {
  getTelegramWork,
  setTelegramCommands,
  setWorkInTelegram,
} from '@ensemus/application/telegram-work';
import {
  alertChannels,
  approvals,
  openAppDatabase,
  telegramCommands,
  telegramOutbox,
  telegramRefs,
  withTenantTx,
  workUnits,
  type TenantContext,
} from '@ensemus/database';
import {
  activateTelegramChannel,
  gatherTelegramReplies,
  openAlertDatabase,
  queueTelegramCommand,
  telegramVoiceAllowed,
} from '@ensemus/database/alerts';
import {
  createDelegatedContext,
  createServiceContext,
  withStandingInstruction,
} from '@ensemus/database/service';
import { and, desc, eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('working from Telegram', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let mailer: ReturnType<typeof openAlertDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;
  let service: TenantContext;
  const chatId = String(Date.now()).slice(-12);
  let channelId = '';

  /** Links a chat for a person the way the bot does: a one-time code, spent from a private chat. */
  const link = async (person: TenantContext, chat: string) => {
    const { channel, code } = await startTelegramLink(web.db, person);
    const sha = createHash('sha256').update(code).digest('hex');
    expect(await activateTelegramChannel(mailer.db, sha, chat)).toBe(true);
    return channel.id;
  };

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    mailer = openAlertDatabase(urls.mailer());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
    service = createServiceContext(people.a.organizationId);
    channelId = await link(owner, chatId);
  });
  afterAll(async () => {
    await mailer?.close();
    await worker?.close();
    await web?.close();
  });

  it('is off until an admin allows it, and only an admin can', async () => {
    expect((await getTelegramWork(web.db, owner)).workInTelegram).toBe(false);
    await refusedWith('FORBIDDEN', setTelegramCommands(web.db, owner, { channelId, on: true }));
    await refusedWith('FORBIDDEN', setWorkInTelegram(web.db, member, true));
    expect(await queueTelegramCommand(mailer.db, chatId, { kind: 'list' }, 60)).toBe('not_enabled');
    await setWorkInTelegram(web.db, owner, true);
    expect((await getTelegramWork(web.db, member)).workInTelegram).toBe(true);
  });

  it('takes commands only from a chat its own person turned on', async () => {
    await refusedWith('NOT_FOUND', setTelegramCommands(web.db, member, { channelId, on: true }));
    // Even with Telegram on in their own company, another company's chat is not there to turn on.
    await setWorkInTelegram(web.db, stranger, true);
    await refusedWith('NOT_FOUND', setTelegramCommands(web.db, stranger, { channelId, on: true }));
    await setTelegramCommands(web.db, owner, { channelId, on: true });
    expect((await getTelegramWork(web.db, owner)).chats).toEqual([
      expect.objectContaining({ channelId, commandsOn: true }),
    ]);
  });

  it('makes work as its person from /new, and answers in the chat', async () => {
    const title = `From the chat ${randomUUID().slice(0, 8)}`;
    expect(await queueTelegramCommand(mailer.db, chatId, { kind: 'new', body: title }, 60)).toBe(
      'queued',
    );
    // Another company's pass never sees this company's queue.
    expect(
      await runTelegramCommands(
        worker.db,
        createServiceContext(people.b.organizationId),
        new Date(),
      ),
    ).toBe(0);
    expect(await runTelegramCommands(worker.db, service, new Date())).toBe(1);
    const [made] = await withTenantTx(web.db, owner, (tx) =>
      tx.select().from(workUnits).where(eq(workUnits.title, title)),
    );
    expect(made?.ownerMembershipId).toBe(owner.membershipId);
    expect(made?.createdByMembershipId).toBe(owner.membershipId);
    const replies = await gatherTelegramReplies(mailer.db, 50);
    expect(replies.some((reply) => reply.chatId === chatId && reply.body.includes('Added'))).toBe(
      true,
    );
  });

  it('lists with codes, and a reply by code comments as its person', async () => {
    await queueTelegramCommand(mailer.db, chatId, { kind: 'list' }, 60);
    await runTelegramCommands(worker.db, service, new Date());
    const [ref] = await withTenantTx(worker.db, service, (tx) =>
      tx
        .select()
        .from(telegramRefs)
        .where(and(eq(telegramRefs.channelId, channelId), eq(telegramRefs.targetKind, 'work'))),
    );
    expect(ref).toBeDefined();
    await queueTelegramCommand(
      mailer.db,
      chatId,
      { kind: 'reply', refCode: ref!.code, body: 'Done on Monday' },
      60,
    );
    await runTelegramCommands(worker.db, service, new Date());
    const work = await getWorkUnit(web.db, owner, ref!.targetId);
    const comments = await listWorkComments(web.db, owner, { workUnitId: work.id });
    expect(JSON.stringify(comments)).toContain('Done on Monday');
  });

  it('approves a simple step by its code, as its approver', async () => {
    const work = await createWorkUnit(web.db, member, { title: `Generated ${randomUUID()}` });
    const step = await requestApproval(web.db, member, {
      workUnitId: work.id,
      action: {
        toolName: 'artifact.draft.create',
        toolVersion: '1',
        targetRef: null,
        payload: { title: 'Generated' },
      },
      approverMembershipId: owner.membershipId,
      expiresAt: new Date(Date.now() + 3_600_000),
    });
    await queueTelegramCommand(mailer.db, chatId, { kind: 'list' }, 60);
    await runTelegramCommands(worker.db, service, new Date());
    const [ref] = await withTenantTx(worker.db, service, (tx) =>
      tx
        .select()
        .from(telegramRefs)
        .where(and(eq(telegramRefs.channelId, channelId), eq(telegramRefs.targetId, step.id))),
    );
    expect(ref).toMatchObject({ targetKind: 'approval', workUnitId: work.id });
    await queueTelegramCommand(mailer.db, chatId, { kind: 'approve', refCode: ref!.code }, 60);
    await runTelegramCommands(worker.db, service, new Date());
    const [decided] = await withTenantTx(web.db, owner, (tx) =>
      tx.select({ status: approvals.status }).from(approvals).where(eq(approvals.id, step.id)),
    );
    expect(decided?.status).toBe('approved');
  });

  it('never sends the title of confidential work to the chat', async () => {
    const title = `Generated secret ${randomUUID()}`;
    await createWorkUnit(web.db, owner, { title, classification: 'confidential' });
    await queueTelegramCommand(mailer.db, chatId, { kind: 'list' }, 60);
    await runTelegramCommands(worker.db, service, new Date());
    const sent = await withTenantTx(worker.db, service, (tx) =>
      tx.select({ body: telegramOutbox.body }).from(telegramOutbox),
    );
    expect(sent.some((reply) => reply.body.includes(title))).toBe(false);
  });

  it('refuses a code nobody was given', async () => {
    await queueTelegramCommand(mailer.db, chatId, { kind: 'approve', refCode: 'ZZZZZ' }, 60);
    await runTelegramCommands(worker.db, service, new Date());
    const [last] = await withTenantTx(worker.db, service, (tx) =>
      tx.select().from(telegramCommands).orderBy(desc(telegramCommands.receivedAt)).limit(1),
    );
    expect(last).toMatchObject({ status: 'refused', resultCode: 'REF_UNKNOWN' });
  });

  it('refuses a command whose chat was unlinked after it was queued', async () => {
    const chat = String(Date.now() + 7).slice(-12);
    const channel = await link(member, chat);
    await setTelegramCommands(web.db, member, { channelId: channel, on: true });
    const work = await createWorkUnit(web.db, member, { title: `Generated ${randomUUID()}` });
    await queueTelegramCommand(mailer.db, chat, { kind: 'list' }, 60);
    await runTelegramCommands(worker.db, service, new Date());
    const [ref] = await withTenantTx(worker.db, service, (tx) =>
      tx
        .select()
        .from(telegramRefs)
        .where(and(eq(telegramRefs.channelId, channel), eq(telegramRefs.targetId, work.id))),
    );
    expect(ref).toBeDefined();
    const body = `Too late ${randomUUID()}`;
    await queueTelegramCommand(mailer.db, chat, { kind: 'reply', refCode: ref!.code, body }, 60);
    const title = `Too late ${randomUUID()}`;
    await queueTelegramCommand(mailer.db, chat, { kind: 'new', body: title }, 60);
    const queued = await withTenantTx(worker.db, service, (tx) =>
      tx
        .select()
        .from(telegramCommands)
        .where(
          and(eq(telegramCommands.channelId, channel), eq(telegramCommands.status, 'pending')),
        ),
    );
    expect(queued).toHaveLength(2);
    const acting = withStandingInstruction(
      await createDelegatedContext(worker.db, people.a.organizationId, member.membershipId),
      { kind: 'telegram', ref: queued.find((command) => command.kind === 'reply')!.id },
    );
    const seen = () =>
      withTenantTx(worker.db, acting, (tx) =>
        tx.select({ id: workUnits.id }).from(workUnits).where(eq(workUnits.id, work.id)),
      );
    expect(await seen()).toHaveLength(1);

    await removeAlertChannel(web.db, member, channel);
    // The worker can no longer read the work as them, even before it has looked at the command.
    expect(await seen()).toEqual([]);
    expect(await runTelegramCommands(worker.db, service, new Date())).toBe(2);
    const settled = await withTenantTx(worker.db, service, (tx) =>
      tx
        .select({ status: telegramCommands.status, code: telegramCommands.resultCode })
        .from(telegramCommands)
        .where(and(eq(telegramCommands.channelId, channel), eq(telegramCommands.kind, 'reply'))),
    );
    expect(settled).toEqual([{ status: 'refused', code: 'NOT_ENABLED' }]);
    const comments = await listWorkComments(web.db, member, { workUnitId: work.id });
    expect(JSON.stringify(comments)).not.toContain(body);
    expect(
      await withTenantTx(web.db, member, (tx) =>
        tx.select({ id: workUnits.id }).from(workUnits).where(eq(workUnits.title, title)),
      ),
    ).toEqual([]);
  });

  it('tells the worker only whether a chat is live, and tells nobody else', async () => {
    const live = (db: typeof worker.db, context: TenantContext, person: TenantContext) =>
      withTenantTx(db, context, async (tx) => {
        const found = await tx.execute<{ live: boolean }>(
          sql`select platform.telegram_chat_live(${channelId}::uuid, ${person.membershipId}::uuid) as live`,
        );
        return found.rows[0]?.live;
      });
    expect(await live(worker.db, service, owner)).toBe(true);
    // Someone else's chat, and the same chat asked about from another company.
    expect(await live(worker.db, service, member)).toBe(false);
    expect(await live(worker.db, createServiceContext(people.b.organizationId), owner)).toBe(false);
    await expect(live(web.db, owner, owner)).rejects.toThrow();
    // The chat itself stays out of the worker's sight.
    expect(await withTenantTx(worker.db, service, (tx) => tx.select().from(alertChannels))).toEqual(
      [],
    );
  });

  it('keeps the queue, the codes and the replies from people at the web tier', async () => {
    for (const person of [owner, stranger]) {
      const seen = await withTenantTx(web.db, person, async (tx) => [
        ...(await tx.select().from(telegramCommands)),
        ...(await tx.select().from(telegramRefs)),
        ...(await tx.select().from(telegramOutbox)),
      ]);
      expect(seen).toEqual([]);
    }
  });

  it('stops taking commands when the company stops allowing them', async () => {
    await setWorkInTelegram(web.db, owner, false);
    expect(await queueTelegramCommand(mailer.db, chatId, { kind: 'list' }, 60)).toBe('not_enabled');
  });

  it('says back what was heard, does it once on /yes, and not without an assistant', async () => {
    const run = async (command: Parameters<typeof queueTelegramCommand>[2]) => {
      expect(await queueTelegramCommand(mailer.db, chatId, command, 60)).toBe('queued');
      await runTelegramCommands(worker.db, service, new Date());
      const [last] = await withTenantTx(worker.db, service, (tx) =>
        tx.select().from(telegramCommands).orderBy(desc(telegramCommands.receivedAt)).limit(1),
      );
      return last?.resultCode;
    };
    await setWorkInTelegram(web.db, owner, true);
    await setTelegramCommands(web.db, owner, { channelId, on: true });
    expect(await run({ kind: 'yes' })).toBe('NOTHING_HEARD');
    expect(await run({ kind: 'heard', body: 'Reply to the supplier.' })).toBe('HEARD');
    // This company has chosen no assistant, so the words are found and nothing is made of them.
    expect(await run({ kind: 'yes' })).toBe('NO_ASSISTANT');
    expect(await run({ kind: 'ask', body: 'Reply to the supplier.' })).toBe('NO_ASSISTANT');
    const made = await withTenantTx(web.db, owner, (tx) =>
      tx.select().from(workUnits).where(eq(workUnits.title, 'Reply to the supplier.')),
    );
    expect(made).toEqual([]);
  });

  it('listens to voice only where the company allows it', async () => {
    expect(await telegramVoiceAllowed(mailer.db, chatId, 1000)).toBe('off');
    expect(await telegramVoiceAllowed(mailer.db, '999999999999', 1000)).toBe('not_enabled');
  });
});
