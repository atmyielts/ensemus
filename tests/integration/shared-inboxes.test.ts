// ADR-054 and 0902: shared inboxes, as the real roles. Generated data only. Written for CI's database run;
// it has not been run here. Only an admin sets one up; its person and approver see it, nobody else does;
// its forwarding address reaches its own inbox only; and filed mail is work made as the inbox's person.
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import {
  createSharedInbox,
  listSharedInboxes,
  receiveSharedInboxMessage,
  removeSharedInbox,
} from '@ensemus/application/shared-inboxes';
import { runSharedInboxTriage } from '@ensemus/application/shared-inbox-triage';
import {
  automationEvents,
  connections,
  externalActions,
  openAppDatabase,
  sharedInboxMessages,
  withTenantTx,
  workUnits,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { EMAIL_CONNECTOR_TYPE } from '@ensemus/domain/external-action';
import { eq, like } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { unlocked, urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('shared inboxes', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;
  let token = '';
  let inboxId = '';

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

  it('is set up only by an admin, and only with its own company’s people', async () => {
    await refusedWith(
      'FORBIDDEN',
      createSharedInbox(web.db, member, {
        name: 'Support',
        addressLabel: 'support@example.test',
        ownerMembershipId: member.membershipId,
      }),
    );
    await refusedWith(
      'INVALID_INPUT',
      createSharedInbox(web.db, owner, {
        name: 'Support',
        addressLabel: 'support@example.test',
        ownerMembershipId: stranger.membershipId,
      }),
    );
    const made = await createSharedInbox(web.db, owner, {
      name: 'Support',
      addressLabel: 'support@example.test',
      ownerMembershipId: member.membershipId,
    });
    token = made.intakeToken;
    inboxId = made.id;
    expect((await listSharedInboxes(web.db, member)).map((i) => i.id)).toEqual([inboxId]);
    expect(await listSharedInboxes(web.db, stranger)).toEqual([]);
  });

  it('keeps forwarded mail once, at its own address only', async () => {
    const subject = `Заказ ${randomUUID().slice(0, 6)}`;
    const mail = {
      from: 'client@example.test',
      subject,
      text: 'Хочу заказать',
      message_id: '<1@x>',
    };
    expect(await receiveSharedInboxMessage(web.db, token, mail, unlocked)).toBe(true);
    expect(await receiveSharedInboxMessage(web.db, token, mail, unlocked)).toBe(true);
    expect(await receiveSharedInboxMessage(web.db, 'y'.repeat(43), mail, unlocked)).toBe(false);
    const kept = await withTenantTx(web.db, owner, (tx) =>
      tx.select().from(sharedInboxMessages).where(eq(sharedInboxMessages.inboxId, inboxId)),
    );
    expect(kept).toHaveLength(1);
    expect(
      await withTenantTx(web.db, stranger, (tx) => tx.select().from(sharedInboxMessages)),
    ).toEqual([]);
  });

  it('files mail as work made by the inbox’s person, and tells the rules', async () => {
    const service = createServiceContext(people.a.organizationId);
    expect(
      await runSharedInboxTriage(
        worker.db,
        createServiceContext(people.b.organizationId),
        new Date(),
      ),
    ).toBe(0);
    expect(await runSharedInboxTriage(worker.db, service, new Date())).toBe(1);
    const [work] = await withTenantTx(web.db, member, (tx) =>
      tx.select().from(workUnits).where(like(workUnits.title, 'Заказ: %')),
    );
    expect(work?.createdByMembershipId).toBe(member.membershipId);
    const [filed] = await withTenantTx(web.db, member, (tx) =>
      tx.select().from(sharedInboxMessages).where(eq(sharedInboxMessages.inboxId, inboxId)),
    );
    expect(filed).toMatchObject({ status: 'filed', category: 'order', language: 'ru' });
    const events = await withTenantTx(worker.db, service, (tx) =>
      tx.select().from(automationEvents).where(eq(automationEvents.kind, 'email_received')),
    );
    expect(events.length).toBeGreaterThan(0);
  });

  it('drafts a reply on the filed work, waiting for its approver', async () => {
    const service = createServiceContext(people.a.organizationId);
    const connectionId = randomUUID();
    await withTenantTx(web.db, owner, (tx) =>
      tx.insert(connections).values({
        organizationId: people.a.organizationId,
        id: connectionId,
        connectorType: EMAIL_CONNECTOR_TYPE,
        displayName: 'Generated email',
        config: { fromAddress: 'sender@example.invalid' },
      }),
    );
    const inbox = await createSharedInbox(web.db, owner, {
      name: 'Orders',
      addressLabel: 'orders@example.test',
      ownerMembershipId: member.membershipId,
      approverMembershipId: owner.membershipId,
      replyConnectionId: connectionId,
    });
    expect(
      await receiveSharedInboxMessage(
        web.db,
        inbox.intakeToken,
        {
          from: 'client@example.test',
          subject: `Order ${randomUUID().slice(0, 6)}`,
          text: 'I want to order',
          message_id: '<reply@x>',
        },
        unlocked,
      ),
    ).toBe(true);
    expect(await runSharedInboxTriage(worker.db, service, new Date())).toBe(1);
    const [filed] = await withTenantTx(web.db, owner, (tx) =>
      tx.select().from(sharedInboxMessages).where(eq(sharedInboxMessages.inboxId, inbox.id)),
    );
    expect(filed).toMatchObject({ status: 'filed', resultCode: 'FILED_WITH_REPLY' });
    const [reply] = await withTenantTx(web.db, owner, (tx) =>
      tx.select().from(externalActions).where(eq(externalActions.id, filed!.replyActionId!)),
    );
    expect(reply).toMatchObject({
      workUnitId: filed!.workUnitId,
      status: 'awaiting_approval',
      createdByMembershipId: member.membershipId,
    });
  });

  it('is removed only by an admin of its company', async () => {
    await refusedWith('FORBIDDEN', removeSharedInbox(web.db, member, inboxId));
    await refusedWith('NOT_FOUND', removeSharedInbox(web.db, stranger, inboxId));
    await removeSharedInbox(web.db, owner, inboxId);
    expect(await receiveSharedInboxMessage(web.db, token, { from: 'a@b.test' }, unlocked)).toBe(
      false,
    );
  });
});
